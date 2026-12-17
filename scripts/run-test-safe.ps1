<#
.SYNOPSIS
    Hardware-safe sequential test runner wrapper for RoGym (Windows / pwsh).

.DESCRIPTION
    1. Blocks concurrent heavy test/build runners (exit code 2) unless -Force is passed.
    2. Optionally warns when target dev ports (e.g., 5173, 3000) are already listening (-CheckPort),
       without terminating pre-existing user servers.
    3. Runs the requested command in a tracked child process with inherited stdio (zero
       pipe deadlock) and enforces -TimeoutSeconds (exit code 124 on timeout).
    4. Deterministically terminates ONLY the child PID tree spawned by this invocation
       in a finally block via Win32 JobObject + PID-tree sweep (never uses global node.exe/chrome.exe kills).
#>

[CmdletBinding()]
param(
    [Parameter(Mandatory = $false)]
    [string]$WorkingDirectory = '.',

    [Parameter(Mandatory = $true)]
    [ValidateNotNullOrEmpty()]
    [string]$Command,

    [Parameter(Mandatory = $false)]
    [ValidateRange(1, 7200)]
    [int]$TimeoutSeconds = 480,

    [Parameter(Mandatory = $false)]
    [int[]]$CheckPort = @(),

    [Parameter(Mandatory = $false)]
    [switch]$Force
)

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

if (-not ('RoGym.Win32JobObject' -as [type])) {
    Add-Type -TypeDefinition @'
using System;
using System.Runtime.InteropServices;

namespace RoGym {
    public sealed class Win32JobObject : IDisposable {
        private const int JobObjectExtendedLimitInformation = 9;
        private const uint JOB_OBJECT_LIMIT_KILL_ON_JOB_CLOSE = 0x00002000;

        [StructLayout(LayoutKind.Sequential)]
        private struct IO_COUNTERS {
            public ulong ReadOperationCount;
            public ulong WriteOperationCount;
            public ulong OtherOperationCount;
            public ulong ReadTransferCount;
            public ulong WriteTransferCount;
            public ulong OtherTransferCount;
        }

        [StructLayout(LayoutKind.Sequential)]
        private struct JOBOBJECT_BASIC_LIMIT_INFORMATION {
            public long PerProcessUserTimeLimit;
            public long PerJobUserTimeLimit;
            public uint LimitFlags;
            public UIntPtr MinimumWorkingSetSize;
            public UIntPtr MaximumWorkingSetSize;
            public uint ActiveProcessLimit;
            public UIntPtr Affinity;
            public uint PriorityClass;
            public uint SchedulingClass;
        }

        [StructLayout(LayoutKind.Sequential)]
        private struct JOBOBJECT_EXTENDED_LIMIT_INFORMATION {
            public JOBOBJECT_BASIC_LIMIT_INFORMATION BasicLimitInformation;
            public IO_COUNTERS IoInfo;
            public UIntPtr ProcessMemoryLimit;
            public UIntPtr JobMemoryLimit;
            public UIntPtr PeakProcessMemoryUsed;
            public UIntPtr PeakJobMemoryUsed;
        }

        [DllImport("kernel32.dll", CharSet = CharSet.Unicode, SetLastError = true)]
        private static extern IntPtr CreateJobObject(IntPtr lpJobAttributes, string lpName);

        [DllImport("kernel32.dll", SetLastError = true)]
        private static extern bool SetInformationJobObject(
            IntPtr hJob,
            int infoType,
            IntPtr lpJobObjectInfo,
            uint cbJobObjectInfoLength);

        [DllImport("kernel32.dll", SetLastError = true)]
        private static extern bool AssignProcessToJobObject(IntPtr hJob, IntPtr hProcess);

        [DllImport("kernel32.dll", SetLastError = true)]
        private static extern bool TerminateJobObject(IntPtr hJob, uint uExitCode);

        [DllImport("kernel32.dll", SetLastError = true)]
        private static extern bool CloseHandle(IntPtr hObject);

        private IntPtr _handle = IntPtr.Zero;

        public bool IsValid {
            get { return _handle != IntPtr.Zero; }
        }

        public Win32JobObject() {
            IntPtr hJob = CreateJobObject(IntPtr.Zero, null);
            if (hJob == IntPtr.Zero) {
                return;
            }

            var info = new JOBOBJECT_EXTENDED_LIMIT_INFORMATION();
            info.BasicLimitInformation.LimitFlags = JOB_OBJECT_LIMIT_KILL_ON_JOB_CLOSE;
            int length = Marshal.SizeOf(typeof(JOBOBJECT_EXTENDED_LIMIT_INFORMATION));
            IntPtr ptr = Marshal.AllocHGlobal(length);
            try {
                Marshal.StructureToPtr(info, ptr, false);
                if (!SetInformationJobObject(hJob, JobObjectExtendedLimitInformation, ptr, (uint)length)) {
                    CloseHandle(hJob);
                    return;
                }
            }
            finally {
                Marshal.FreeHGlobal(ptr);
            }

            _handle = hJob;
        }

        public bool AssignProcess(IntPtr processHandle) {
            if (_handle == IntPtr.Zero || processHandle == IntPtr.Zero) {
                return false;
            }
            return AssignProcessToJobObject(_handle, processHandle);
        }

        public void TerminateAll() {
            if (_handle != IntPtr.Zero) {
                TerminateJobObject(_handle, 1);
            }
        }

        public void Dispose() {
            if (_handle != IntPtr.Zero) {
                CloseHandle(_handle);
                _handle = IntPtr.Zero;
            }
        }
    }
}
'@
}

function Resolve-TargetDirectory {
    param([string]$PathValue)

    if ([System.IO.Path]::IsPathRooted($PathValue)) {
        $candidate = $PathValue
    }
    else {
        $fromCwd = Join-Path -Path (Get-Location).Path -ChildPath $PathValue
        if (Test-Path -LiteralPath $fromCwd -PathType Container) {
            $candidate = $fromCwd
        }
        else {
            $repoRoot = Split-Path -Parent $PSScriptRoot
            $candidate = Join-Path -Path $repoRoot -ChildPath $PathValue
        }
    }

    if (-not (Test-Path -LiteralPath $candidate -PathType Container)) {
        throw "WorkingDirectory not found: '$PathValue' (resolved: '$candidate')"
    }

    return (Resolve-Path -LiteralPath $candidate).Path
}

function Get-AncestorPids {
    param(
        [int]$StartPid,
        [hashtable]$ProcessMap
    )

    $ancestors = [System.Collections.Generic.HashSet[int]]::new()
    $current = $StartPid

    while ($current -gt 0 -and $ancestors.Add($current)) {
        if (-not $ProcessMap.ContainsKey($current)) {
            break
        }
        $parentId = [int]$ProcessMap[$current].ParentProcessId
        if ($parentId -le 0 -or $parentId -eq $current) {
            break
        }
        $current = $parentId
    }

    return $ancestors
}

function Find-ActiveHeavyRunners {
    param(
        [object[]]$AllProcesses,
        [System.Collections.Generic.HashSet[int]]$ExcludedPids
    )

    $heavyPattern = '(?i)(\bvitest\b|\bjest\b|\bvite\s+build\b|\bnest\s+build\b|\btsc\b.*--noEmit|run-test-safe\.ps1)'
    $ignoredNames = [System.Collections.Generic.HashSet[string]]::new([System.StringComparer]::OrdinalIgnoreCase)
    foreach ($n in @('Code.exe', 'Antigravity.exe', 'explorer.exe', 'language_server_windows_x64.exe')) {
        [void]$ignoredNames.Add($n)
    }

    $detected = [System.Collections.Generic.List[object]]::new()
    foreach ($p in $AllProcesses) {
        $pidInt = [int]$p.ProcessId
        if ($ExcludedPids.Contains($pidInt)) {
            continue
        }
        if ($p.Name -and $ignoredNames.Contains([string]$p.Name)) {
            continue
        }
        $cmd = [string]$p.CommandLine
        if ([string]::IsNullOrWhiteSpace($cmd)) {
            continue
        }
        if ($cmd -match $heavyPattern) {
            $truncated = if ($cmd.Length -gt 140) { $cmd.Substring(0, 140) + '...' } else { $cmd }
            $detected.Add([PSCustomObject]@{
                ProcessId   = $pidInt
                Name        = [string]$p.Name
                CommandLine = $truncated
            })
        }
    }

    return $detected.ToArray()
}

function Test-BusyPorts {
    param([int[]]$Ports)

    foreach ($port in $Ports) {
        $listeners = @(Get-NetTCPConnection -LocalPort $port -State Listen -ErrorAction SilentlyContinue)
        if ($listeners.Count -eq 0) {
            continue
        }

        $ownerPids = $listeners | Select-Object -ExpandProperty OwningProcess -Unique
        foreach ($ownerPid in $ownerPids) {
            $proc = Get-Process -Id $ownerPid -ErrorAction SilentlyContinue
            $procName = if ($proc) { $proc.ProcessName } else { 'unknown' }
            Write-Host "[WARN] Port $port is already listening (PID $ownerPid, $procName). Reusing existing server; run-test-safe.ps1 will NOT terminate it."
        }
    }
}

function Get-DescendantPids {
    param(
        [int]$RootPid,
        [datetime]$MinCreationTime
    )

    $all = @(Get-CimInstance Win32_Process -ErrorAction SilentlyContinue)
    $childrenByParent = @{}
    foreach ($p in $all) {
        $parentId = [int]$p.ParentProcessId
        if (-not $childrenByParent.ContainsKey($parentId)) {
            $childrenByParent[$parentId] = [System.Collections.Generic.List[object]]::new()
        }
        $childrenByParent[$parentId].Add($p)
    }

    $ordered = [System.Collections.Generic.List[int]]::new()
    $visited = [System.Collections.Generic.HashSet[int]]::new()
    [void]$visited.Add($RootPid)

    $queue = [System.Collections.Generic.Queue[int]]::new()
    $queue.Enqueue($RootPid)

    while ($queue.Count -gt 0) {
        $curr = $queue.Dequeue()
        if (-not $childrenByParent.ContainsKey($curr)) {
            continue
        }
        foreach ($child in $childrenByParent[$curr]) {
            $childPid = [int]$child.ProcessId
            if (-not $visited.Add($childPid)) {
                continue
            }
            if ($child.CreationDate -and ([datetime]$child.CreationDate -lt $MinCreationTime)) {
                continue
            }
            $ordered.Add($childPid)
            $queue.Enqueue($childPid)
        }
    }

    # Reverse so grandchildren are killed before their parents
    $ordered.Reverse()
    return $ordered.ToArray()
}

function Stop-ProcessTreeSafe {
    param(
        [int]$RootPid,
        [datetime]$StartTime
    )

    $minCreation = $StartTime.AddSeconds(-2)
    $descendantsBefore = @(Get-DescendantPids -RootPid $RootPid -MinCreationTime $minCreation)

    $rootAlive = $null -ne (Get-Process -Id $RootPid -ErrorAction SilentlyContinue)
    if ($rootAlive) {
        & taskkill.exe /PID $RootPid /T /F 2>$null | Out-Null
    }

    # Sweep any orphan descendants that outlived an already-exited root or survived taskkill
    $descendantsAfter = @(Get-DescendantPids -RootPid $RootPid -MinCreationTime $minCreation)
    $toKill = [System.Collections.Generic.HashSet[int]]::new()
    foreach ($d in $descendantsBefore) { [void]$toKill.Add($d) }
    foreach ($d in $descendantsAfter) { [void]$toKill.Add($d) }

    foreach ($dPid in $toKill) {
        if ($null -ne (Get-Process -Id $dPid -ErrorAction SilentlyContinue)) {
            & taskkill.exe /PID $dPid /T /F 2>$null | Out-Null
            if ($null -ne (Get-Process -Id $dPid -ErrorAction SilentlyContinue)) {
                Stop-Process -Id $dPid -Force -ErrorAction SilentlyContinue
            }
        }
    }
}

# --- Main Execution ---

$resolvedDir = Resolve-TargetDirectory -PathValue $WorkingDirectory

if (-not $Force) {
    $allProcs = @(Get-CimInstance Win32_Process -ErrorAction SilentlyContinue)
    $procMap = @{}
    foreach ($p in $allProcs) {
        $procMap[[int]$p.ProcessId] = $p
    }
    $excluded = Get-AncestorPids -StartPid $PID -ProcessMap $procMap
    $active = @(Find-ActiveHeavyRunners -AllProcesses $allProcs -ExcludedPids $excluded)

    if ($active.Count -gt 0) {
        Write-Host '[BLOCKED] Active heavy test/build runner(s) detected. Refusing parallel execution on constrained local hardware:'
        foreach ($item in $active) {
            Write-Host "  - PID $($item.ProcessId) ($($item.Name)): $($item.CommandLine)"
        }
        Write-Host 'Wait for the active runner to finish (or terminate its exact PID), or pass -Force only when explicitly intended.'
        exit 2
    }
}

if ($CheckPort.Count -gt 0) {
    Test-BusyPorts -Ports $CheckPort
}

$psi = [System.Diagnostics.ProcessStartInfo]::new()
$psi.FileName = 'cmd.exe'
$psi.Arguments = "/d /s /c `"$Command`""
$psi.WorkingDirectory = $resolvedDir
$psi.UseShellExecute = $false
$psi.RedirectStandardOutput = $false
$psi.RedirectStandardError = $false

$proc = [System.Diagnostics.Process]::new()
$proc.StartInfo = $psi

$job = [RoGym.Win32JobObject]::new()
$jobAssigned = $false
$startTime = Get-Date
$exitCode = 1
$started = $false

try {
    $started = $proc.Start()
    if (-not $started) {
        throw "Failed to start child process for command: $Command"
    }

    if ($job.IsValid) {
        try {
            $jobAssigned = $job.AssignProcess($proc.Handle)
        }
        catch {
            $jobAssigned = $false
        }
    }

    $deadline = $startTime.AddSeconds($TimeoutSeconds)
    $timedOut = $false

    while (-not $proc.WaitForExit(250)) {
        if ((Get-Date) -ge $deadline) {
            $timedOut = $true
            break
        }
    }

    if ($timedOut) {
        Write-Host "[TIMEOUT] Command exceeded ${TimeoutSeconds}s in '$resolvedDir'. Terminating child process tree (PID $($proc.Id))..."
        $exitCode = 124
    }
    else {
        # Ensure exit code is finalized
        $proc.WaitForExit()
        $exitCode = $proc.ExitCode
    }
}
finally {
    if ($jobAssigned) {
        $job.TerminateAll()
    }
    $job.Dispose()

    if ($started -and $proc.Id -gt 0) {
        Stop-ProcessTreeSafe -RootPid $proc.Id -StartTime $startTime
    }
    $proc.Dispose()
}

exit $exitCode

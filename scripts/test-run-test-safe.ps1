<#
.SYNOPSIS
    Standalone self-test suite for scripts/run-test-safe.ps1.
    Kept outside Vitest/Jest so sibling test workers never trigger false exit-2 locks.
#>

[CmdletBinding()]
param()

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

$repoRoot = Split-Path -Parent $PSScriptRoot
$wrapperPath = Join-Path -Path $PSScriptRoot -ChildPath 'run-test-safe.ps1'

if (-not (Test-Path -LiteralPath $wrapperPath -PathType Leaf)) {
    Write-Error "Wrapper script not found: $wrapperPath"
    exit 1
}

$passed = 0
$failed = 0

function Invoke-Case {
    param(
        [string]$Name,
        [scriptblock]$Body
    )
    try {
        & $Body
        Write-Host "[PASS] $Name"
        $script:passed++
    }
    catch {
        Write-Host "[FAIL] $Name :: $($_.Exception.Message)"
        $script:failed++
    }
}

# TC1: Success pass-through (exit 0)
Invoke-Case -Name 'TC1: passes through exit code 0 on successful command' -Body {
    & pwsh -NoProfile -File $wrapperPath -WorkingDirectory $repoRoot -Command 'node -e "process.exit(0)"' | Out-Null
    $code = $LASTEXITCODE
    if ($code -ne 0) {
        throw "Expected exit code 0, got $code"
    }
}

# TC2: Child non-zero exit code pass-through (exit 7)
Invoke-Case -Name 'TC2: passes through non-zero child exit code (7)' -Body {
    & pwsh -NoProfile -File $wrapperPath -WorkingDirectory $repoRoot -Command 'node -e "process.exit(7)"' | Out-Null
    $code = $LASTEXITCODE
    if ($code -ne 7) {
        throw "Expected exit code 7, got $code"
    }
}

# TC3: Timeout enforcement (exit 124) and deterministic child PID-tree cleanup
Invoke-Case -Name 'TC3: enforces -TimeoutSeconds (exit 124) and terminates child PID tree' -Body {
    $pidFile = Join-Path -Path ([System.IO.Path]::GetTempPath()) -ChildPath ("rogym-safe-test-" + [guid]::NewGuid().ToString('N') + '.pid')
    $escapedPidFile = $pidFile.Replace('\', '\\')
    try {
        $cmd = "node -e ""require('fs').writeFileSync('$escapedPidFile', String(process.pid)); setTimeout(() => {}, 20000);"""
        & pwsh -NoProfile -File $wrapperPath -WorkingDirectory $repoRoot -TimeoutSeconds 2 -Command $cmd | Out-Null
        $code = $LASTEXITCODE
        if ($code -ne 124) {
            throw "Expected exit code 124 on timeout, got $code"
        }
        if (-not (Test-Path -LiteralPath $pidFile)) {
            throw "Child process did not write PID file before timeout"
        }
        $childPid = [int](Get-Content -LiteralPath $pidFile -Raw).Trim()
        Start-Sleep -Milliseconds 300
        $alive = Get-Process -Id $childPid -ErrorAction SilentlyContinue
        if ($null -ne $alive) {
            Stop-Process -Id $childPid -Force -ErrorAction SilentlyContinue
            throw "Child PID $childPid was still alive after timeout cleanup"
        }
    }
    finally {
        if (Test-Path -LiteralPath $pidFile) {
            Remove-Item -LiteralPath $pidFile -Force -ErrorAction SilentlyContinue
        }
    }
}

# TC4: Concurrent heavy runner detection (exit 2) and -Force bypass (exit 0)
Invoke-Case -Name 'TC4: blocks concurrent heavy runner (exit 2) and allows explicit -Force bypass (exit 0)' -Body {
    $dummy = Start-Process -FilePath 'node' -ArgumentList @('-e', 'setTimeout(()=>{},20000)', '--', 'vitest', 'lock-probe') -PassThru -WindowStyle Hidden
    try {
        Start-Sleep -Milliseconds 400
        if ($dummy.HasExited) {
            throw "Dummy heavy runner probe exited prematurely with code $($dummy.ExitCode)"
        }
        & pwsh -NoProfile -File $wrapperPath -WorkingDirectory $repoRoot -Command 'node -e "process.exit(0)"' | Out-Null
        $blockedCode = $LASTEXITCODE
        if ($blockedCode -ne 2) {
            throw "Expected exit code 2 when concurrent heavy runner exists, got $blockedCode"
        }

        & pwsh -NoProfile -File $wrapperPath -WorkingDirectory $repoRoot -Force -Command 'node -e "process.exit(0)"' | Out-Null
        $forceCode = $LASTEXITCODE
        if ($forceCode -ne 0) {
            throw "Expected exit code 0 with -Force, got $forceCode"
        }
    }
    finally {
        if ($null -ne $dummy -and -not $dummy.HasExited) {
            & taskkill.exe /PID $dummy.Id /T /F 2>$null | Out-Null
        }
    }
}

# TC5: -CheckPort warns without terminating pre-existing listener
Invoke-Case -Name 'TC5: warns on busy -CheckPort without terminating existing listener' -Body {
    $listener = [System.Net.Sockets.TcpListener]::new([System.Net.IPAddress]::Loopback, 0)
    $listener.Start()
    try {
        $port = ([System.Net.IPEndPoint]$listener.LocalEndpoint).Port
        $output = & pwsh -NoProfile -File $wrapperPath -WorkingDirectory $repoRoot -CheckPort $port -Command 'node -e "process.exit(0)"' 2>&1 | Out-String
        $code = $LASTEXITCODE
        if ($code -ne 0) {
            throw "Expected exit code 0 with -CheckPort, got $code"
        }
        if ($output -notmatch "\[WARN\] Port $port is already listening") {
            throw "Expected [WARN] message for busy port $port, got: $output"
        }
        if (-not $listener.Server.IsBound) {
            throw "Listener on port $port was unexpectedly closed"
        }
    }
    finally {
        $listener.Stop()
    }
}

Write-Host "Summary: $passed passed, $failed failed."
if ($failed -gt 0) {
    exit 1
}
exit 0

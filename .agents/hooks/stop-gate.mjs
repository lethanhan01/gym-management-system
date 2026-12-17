import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function respond(obj) {
  process.stdout.write(`${JSON.stringify(obj)}\n`);
}

function readPayload() {
  try {
    const raw = fs.readFileSync(0, 'utf8').trim();
    return raw ? JSON.parse(raw) : {};
  } catch {
    return null;
  }
}

function getChangedFiles(repoRoot) {
  const res = spawnSync('git', ['status', '--porcelain'], {
    cwd: repoRoot,
    encoding: 'utf8',
    timeout: 5000,
  });
  if (res.status !== 0 || !res.stdout) return [];
  const files = [];
  for (const line of res.stdout.split(/\r?\n/)) {
    if (!line.trim()) continue;
    // Porcelain format: XY <path> or XY <old> -> <new>
    let filePart = line.slice(3).trim();
    if (filePart.includes(' -> ')) {
      filePart = filePart.split(' -> ').pop().trim();
    }
    filePart = filePart.replace(/^"|"$/g, '').replace(/\\/g, '/');
    if (filePart) files.push(filePart);
  }
  return files;
}

function runNodeGate(label, scriptRelPath, scriptArgs, cwd) {
  const scriptAbs = path.join(cwd, scriptRelPath);
  if (!fs.existsSync(scriptAbs)) return null;
  const res = spawnSync(process.execPath, [scriptAbs, ...scriptArgs], {
    cwd,
    encoding: 'utf8',
    timeout: 18000,
    env: { ...process.env, NO_COLOR: '1', FORCE_COLOR: '0' },
  });
  if (res.status === 0) return null;
  const combined = `${res.stdout || ''}\n${res.stderr || ''}`.trim();
  const tailLines = combined.split(/\r?\n/).slice(-15).join('\n');
  return `[${label} FAILED]\n${tailLines || `exit code ${res.status}`}`;
}

const payload = readPayload();
if (!payload) {
  respond({});
  process.exit(0);
}

// Anti-loop guard: never force a second continuation, never interrupt while background tasks are still running, and never block non-normal stops.
if (payload.continuationActive === true || payload.fullyIdle === false) {
  respond({});
  process.exit(0);
}
if (payload.terminationReason && payload.terminationReason !== 'NO_TOOL_CALL') {
  respond({});
  process.exit(0);
}

const repoRoot = payload.cwd || (Array.isArray(payload.workspacePaths) && payload.workspacePaths[0]) || path.resolve(__dirname, '..', '..');
const changedFiles = getChangedFiles(repoRoot);
if (changedFiles.length === 0) {
  respond({});
  process.exit(0);
}

const hasClientCode = changedFiles.some((f) => /^client\/(?:src\/|scripts\/audit\/)/.test(f) && !/\.md$/i.test(f));
const hasDocsOrAgentMd = changedFiles.some((f) =>
  /\.md$/i.test(f) &&
  /^(?:AGENTS\.md|client\/AGENTS\.md|server\/AGENTS\.md|client\/FRONTEND_CONVENTIONS\.md|client\/docs\/|client\/src\/.*\.md|\.agents\/(?:rules|skills\/(?:rogym-frontend-conventions|supabase))\/)/.test(f)
);
const hasServerDbFiles = changedFiles.some((f) => /^server\/(?:prisma\/|package\.json$|scripts\/)/.test(f));
const hasServerSpecFiles = changedFiles.some((f) =>
  /^server\/(?:src|test)\/.*\.spec\.ts$|^server\/scripts\/verify-test-hygiene\.mjs$/.test(f)
);

const failures = [];
const clientDir = path.join(repoRoot, 'client');
const serverDir = path.join(repoRoot, 'server');

if (hasDocsOrAgentMd) {
  const err = runNodeGate('verify:docs', 'scripts/verify-docs-integrity.mjs', [], clientDir);
  if (err) failures.push(err);
}

if (hasClientCode) {
  const err = runNodeGate('audit:strict', 'scripts/audit-conventions.mjs', ['--strict'], clientDir);
  if (err) failures.push(err);
}

if (hasServerDbFiles) {
  const err = runNodeGate('db:safety:check', 'scripts/verify-no-destructive-db-commands.mjs', [], serverDir);
  if (err) failures.push(err);
}

if (hasServerSpecFiles) {
  const err = runNodeGate('test:hygiene', 'scripts/verify-test-hygiene.mjs', [], serverDir);
  if (err) failures.push(err);
}

if (failures.length > 0) {
  const summary = failures.join('\n\n').slice(0, 1500);
  respond({
    decision: 'continue',
    reason: `RoGym Stop Quality Gate caught violations in modified files. Fix them before completing:\n\n${summary}`,
  });
  process.exit(0);
}

respond({});

import fs from 'node:fs';
import path from 'node:path';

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

function isRepoMarkdown(filePath, workspacePaths) {
  if (!filePath || !/\.md$/i.test(filePath)) return false;
  const normalized = filePath.replace(/\\/g, '/');
  if (normalized.includes('/.gemini/') || normalized.includes('/node_modules/') || normalized.includes('/.git/')) {
    return false;
  }
  if (!Array.isArray(workspacePaths) || workspacePaths.length === 0) return true;
  const resolved = path.resolve(filePath).toLowerCase();
  return workspacePaths.some((ws) => resolved.startsWith(path.resolve(ws).toLowerCase()));
}

function findForbiddenAbsolutePath(content) {
  if (typeof content !== 'string' || !content) return null;
  const lines = content.split('\n');
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    // Strip inline code spans so documentation examples like `file:///` do not false-positive.
    const stripped = line.replace(/`[^`\n]*`/g, '');
    if (/(?:file:\/\/\/|file:\/\/[a-zA-Z]:)/i.test(stripped)) {
      return `Line ${i + 1}: forbidden file:// URI`;
    }
    const linkMatches = stripped.matchAll(/\[[^\]]*\]\(([^()]+)\)/g);
    for (const match of linkMatches) {
      const href = match[1].trim();
      if (/^(?:file:|[a-zA-Z]:[/\\]|\/Users\/|\/home\/)/i.test(href)) {
        return `Line ${i + 1}: forbidden absolute Markdown link "${href}"`;
      }
    }
  }
  return null;
}

const DESTRUCTIVE_DB_PATTERNS = [
  { pattern: /\bprisma\s+migrate\s+(?:deploy|reset|dev)\b/i, label: 'prisma migrate' },
  { pattern: /\bprisma\s+db\s+seed\b/i, label: 'prisma db seed' },
  { pattern: /\bprisma:reset\b/i, label: 'prisma:reset' },
  { pattern: /--force-reset\b/i, label: '--force-reset' },
  { pattern: /--accept-data-loss\b/i, label: '--accept-data-loss' },
];

function checkCommand(commandLine) {
  if (typeof commandLine !== 'string' || !commandLine) return null;
  const trimmed = commandLine.trim();
  // Allow read-only search commands mentioning banned keywords.
  if (/^(?:git\s+grep|rg|grep|Select-String)\b/i.test(trimmed)) return null;
  for (const { pattern, label } of DESTRUCTIVE_DB_PATTERNS) {
    if (pattern.test(trimmed)) {
      return label;
    }
  }
  return null;
}

const payload = readPayload();
if (!payload || !payload.toolCall) {
  respond({ decision: 'allow' });
  process.exit(0);
}

const toolName = String(payload.toolCall.name || '').toLowerCase();
const args = payload.toolCall.args || {};

if (toolName === 'write_file' || toolName === 'edit_file') {
  const targetPath = args.Path || args.TargetFile || '';
  if (isRepoMarkdown(targetPath, payload.workspacePaths)) {
    const textToCheck = toolName === 'write_file' ? args.Content : args.Replacement;
    const violation = findForbiddenAbsolutePath(textToCheck);
    if (violation) {
      respond({
        decision: 'deny',
        reason: `RoGym Markdown policy violation (${violation}). Use relative paths from the current Markdown file (see .agents/rules/markdown-standards.md).`,
      });
      process.exit(0);
    }
  }
}

if (toolName === 'run_command') {
  const blocked = checkCommand(args.CommandLine);
  if (blocked) {
    respond({
      decision: 'deny',
      reason: `Blocked destructive/unsupported Prisma command ("${blocked}"). Per server/AGENTS.md, sync schema via "npm --prefix server run prisma:push" + "prisma:generate".`,
    });
    process.exit(0);
  }
}

respond({ decision: 'allow' });

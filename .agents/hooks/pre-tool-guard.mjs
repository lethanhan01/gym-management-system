import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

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

export function isRepoMarkdown(filePath, workspacePaths) {
  if (!filePath || !/\.md$/i.test(filePath)) return false;
  const normalized = filePath.replace(/\\/g, '/');
  if (normalized.includes('/.gemini/') || normalized.includes('/node_modules/') || normalized.includes('/.git/')) {
    return false;
  }
  if (!Array.isArray(workspacePaths) || workspacePaths.length === 0) return true;
  const resolved = path.resolve(filePath).toLowerCase();
  return workspacePaths.some((ws) => resolved.startsWith(path.resolve(ws).toLowerCase()));
}

export function findForbiddenAbsolutePath(content) {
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

const READ_ONLY_SEARCH_PREFIX = /^(?:git\s+grep|rg|grep|Select-String)\b/i;

const DESTRUCTIVE_DB_PATTERNS = [
  { pattern: /\bprisma\s+migrate\s+(?:deploy|reset|dev)\b/i, label: 'prisma migrate' },
  { pattern: /\bprisma\s+db\s+seed\b/i, label: 'prisma db seed' },
  { pattern: /\bprisma:reset\b/i, label: 'prisma:reset' },
  { pattern: /--force-reset\b/i, label: '--force-reset' },
  { pattern: /--accept-data-loss\b/i, label: '--accept-data-loss' },
];

const WATCH_MODE_PATTERNS = [
  { pattern: /\bnpm\b[^\n;&|]*\brun\s+test:watch\b/i, label: 'npm run test:watch' },
  { pattern: /\bjest\b[^\n;&|]*\s--watch(?:All)?\b/i, label: 'jest --watch' },
  {
    pattern: /\b(?:npx|node_modules[\\/]\.bin[\\/])\s*vitest\b(?![^\n;&|]*\s(?:run|--run|--version|-v|--help|-h)(?=\s|$))/i,
    label: 'vitest watch mode (missing run)',
  },
];

const GLOBAL_PROCESS_KILL_PATTERNS = [
  {
    pattern: /\btaskkill(?:\.exe)?\b[^\n;&|]*\/IM\s+["']?(?:node|chrome|msedge|chromium)(?:\.exe)?["']?/i,
    label: 'global taskkill /IM',
  },
  {
    pattern: /\bStop-Process\b[^\n;&|]*-Name\s+["']?(?:node|chrome|msedge|chromium)["']?/i,
    label: 'global Stop-Process -Name',
  },
  {
    pattern: /\b(?:pkill|killall)\b[^\n;&|]*\b(?:node|chrome|chromium)\b/i,
    label: 'global pkill/killall',
  },
];

export function checkCommand(commandLine) {
  if (typeof commandLine !== 'string' || !commandLine) return null;
  const trimmed = commandLine.trim();
  // Allow read-only search commands mentioning banned keywords.
  if (READ_ONLY_SEARCH_PREFIX.test(trimmed)) return null;

  for (const { pattern, label } of DESTRUCTIVE_DB_PATTERNS) {
    if (pattern.test(trimmed)) {
      return {
        category: 'destructive-db',
        label,
        reason: `Blocked destructive/unsupported Prisma command ("${label}"). Per server/AGENTS.md, sync schema via "npm --prefix server run prisma:push" + "prisma:generate".`,
      };
    }
  }

  for (const { pattern, label } of WATCH_MODE_PATTERNS) {
    if (pattern.test(trimmed)) {
      return {
        category: 'watch-mode',
        label,
        reason: `Blocked interactive test watch mode ("${label}"). Per .agents/rules/testing-standards.md (TEST-HW-04), run non-watch commands (e.g. "npm --prefix client test", "npx vitest run <file>", or "scripts/run-test-safe.ps1").`,
      };
    }
  }

  for (const { pattern, label } of GLOBAL_PROCESS_KILL_PATTERNS) {
    if (pattern.test(trimmed)) {
      return {
        category: 'global-kill',
        label,
        reason: `Blocked global process kill ("${label}"). Per .agents/rules/testing-standards.md (TEST-HW-06), terminate only the exact child PID tree ("taskkill /PID <pid> /T /F") or let scripts/run-test-safe.ps1 clean up.`,
      };
    }
  }

  return null;
}

export function evaluateToolPayload(payload) {
  if (!payload || !payload.toolCall) {
    return { decision: 'allow' };
  }

  const toolName = String(payload.toolCall.name || '').toLowerCase();
  const args = payload.toolCall.args || {};

  if (toolName === 'write_file' || toolName === 'edit_file') {
    const targetPath = args.Path || args.TargetFile || '';
    if (isRepoMarkdown(targetPath, payload.workspacePaths)) {
      const textToCheck = toolName === 'write_file' ? args.Content : args.Replacement;
      const violation = findForbiddenAbsolutePath(textToCheck);
      if (violation) {
        return {
          decision: 'deny',
          reason: `RoGym Markdown policy violation (${violation}). Use relative paths from the current Markdown file (see .agents/rules/markdown-standards.md).`,
        };
      }
    }
  }

  if (toolName === 'run_command') {
    const blocked = checkCommand(args.CommandLine);
    if (blocked) {
      return {
        decision: 'deny',
        reason: blocked.reason,
      };
    }
  }

  return { decision: 'allow' };
}

const isDirectRun =
  process.argv[1] &&
  path.resolve(process.argv[1]).toLowerCase() === path.resolve(fileURLToPath(import.meta.url)).toLowerCase();

if (isDirectRun) {
  const payload = readPayload();
  respond(evaluateToolPayload(payload));
  process.exit(0);
}

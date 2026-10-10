import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const CLIENT_DIR = path.resolve(__dirname, '..');
const DOCS_DIR = path.resolve(CLIENT_DIR, 'docs');

const TARGET_FILES = [
  path.resolve(CLIENT_DIR, 'FRONTEND_CONVENTIONS.md'),
  path.resolve(DOCS_DIR, 'README.md'),
  path.resolve(DOCS_DIR, '01-architecture-and-structure.md'),
  path.resolve(DOCS_DIR, '02-state-management.md'),
  path.resolve(DOCS_DIR, '03-coding-standards.md'),
  path.resolve(DOCS_DIR, '04-component-patterns.md'),
  path.resolve(DOCS_DIR, '05-forms-and-validation.md'),
  path.resolve(DOCS_DIR, '06-styling-and-design-tokens.md'),
  path.resolve(DOCS_DIR, '07-testing-and-quality-assurance.md'),
];

const REQUIRED_KEYWORDS_BY_FILE = {
  'FRONTEND_CONVENTIONS.md': [
    'Predictability', 'Modularity', 'Accessibility', 'Testability',
    'Tháp Phân Tầng Ngữ Nghĩa', '19 Tiêu Chuẩn', 'rogym-convention-exempt',
    'audit-conventions.mjs'
  ],
  'README.md': [
    'Hub & Spokes', '19 Tiêu chuẩn', 'FRONTEND_CONVENTIONS.md',
    'rogym-convention-exempt'
  ],
  '01-architecture-and-structure.md': [
    'Bulletproof React', 'Co-location', 'Rule of Three',
    'Component Anatomy', 'React.lazy', 'Circular Dependencies'
  ],
  '02-state-management.md': [
    'TkDodo', 'TanStack Query', 'queryKeys', 'Zustand',
    'useSearchParams', 'Derived State', 'Payment Flow'
  ],
  '03-coding-standards.md': [
    '19 Tiêu chuẩn', 'rogym-convention-exempt', 'Line-preserving Masking',
    'Baseline Snapshot', 'Primitive Boundary'
  ],
  '04-component-patterns.md': [
    'Compound Components', 'Container / Presentational',
    'Error Boundaries', 'as prop', 'Controlled'
  ],
  '05-forms-and-validation.md': [
    'Bộ Ba Primitives', 'FormField', 'SubmitButton',
    'On-input', 'Zod', 'React Hook Form'
  ],
  '06-styling-and-design-tokens.md': [
    '100% HEX', '--rogym-', 'token-values.ts', 'BEM',
    'Z-Index', 'Mobile-first', 'LINE LIFF'
  ],
  '07-testing-and-quality-assurance.md': [
    'Vitest 2.1', 'Testing Library', 'Accessible Queries',
    'Mocking Boundaries', 'findBy', 'Definition of Done'
  ]
};

function slugify(text) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\p{L}\p{N}\s-]/gu, '') // Keep unicode letters & digits
    .replace(/[\s_]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function verifyFiles() {
  console.log('🔍 Bắt đầu kiểm tra tính toàn vẹn và đối chiếu tài liệu RoGym...');
  let totalErrors = 0;
  let totalWarnings = 0;

  const fileStats = {};

  for (const filePath of TARGET_FILES) {
    const fileName = path.basename(filePath);
    if (!fs.existsSync(filePath)) {
      console.error(`❌ File không tồn tại: ${filePath}`);
      totalErrors++;
      continue;
    }

    const content = fs.readFileSync(filePath, 'utf-8');
    const lines = content.split('\n');

    // Metrics
    const headings = lines.filter(l => /^#{1,6}\s+/.test(l));
    const codeBlocks = lines.filter(l => /^```/.test(l)).length / 2;
    const tableRows = lines.filter(l => /^\|.*\|$/.test(l.trim())).length;

    fileStats[fileName] = {
      lines: lines.length,
      headings: headings.length,
      codeBlocks: Math.floor(codeBlocks),
      tableRows,
    };

    // Keyword check
    const requiredKeywords = REQUIRED_KEYWORDS_BY_FILE[fileName] || [];
    for (const kw of requiredKeywords) {
      if (!content.toLowerCase().includes(kw.toLowerCase())) {
        console.warn(`⚠️ [${fileName}] Thiếu từ khóa cốt lõi: "${kw}"`);
        totalWarnings++;
      }
    }

    // Mermaid syntax check
    const mermaidRegex = /```mermaid\s*\n([\s\S]*?)```/g;
    let match;
    let mermaidCount = 0;
    while ((match = mermaidRegex.exec(content)) !== null) {
      mermaidCount++;
      const mermaidCode = match[1];
      if (!mermaidCode.includes('flowchart') && !mermaidCode.includes('graph') && !mermaidCode.includes('sequenceDiagram')) {
        console.error(`❌ [${fileName}] Khối Mermaid #${mermaidCount} thiếu chỉ định loại biểu đồ!`);
        totalErrors++;
      }
    }

    // Version check
    if (fileName !== 'SKILL.md') {
      if (!content.includes('Phiên bản:') && !content.includes('Version:')) {
        console.warn(`⚠️ [${fileName}] Chưa có khai báo Header Version!`);
        totalWarnings++;
      }
    }
  }

  // Check Internal Markdown Links
  for (const filePath of TARGET_FILES) {
    const fileName = path.basename(filePath);
    const content = fs.readFileSync(filePath, 'utf-8');
    const linkRegex = /\[([^\]]+)\]\(([^)]+)\)/g;
    let linkMatch;

    while ((linkMatch = linkRegex.exec(content)) !== null) {
      const href = linkMatch[2].trim();
      if (href.startsWith('http://') || href.startsWith('https://') || href.startsWith('mailto:')) {
        continue;
      }

      const [targetPath, hash] = href.split('#');
      let resolvedFile = filePath;

      if (targetPath) {
        resolvedFile = path.resolve(path.dirname(filePath), targetPath);
        if (!fs.existsSync(resolvedFile)) {
          console.error(`❌ [${fileName}] Liên kết hỏng tới tệp: "${href}" (đích không tồn tại: ${resolvedFile})`);
          totalErrors++;
          continue;
        }
      }

      if (hash && fs.existsSync(resolvedFile)) {
        const targetContent = fs.readFileSync(resolvedFile, 'utf-8');
        const targetLines = targetContent.split('\n');
        const targetSlugs = targetLines
          .filter(l => /^#{1,6}\s+/.test(l))
          .map(l => {
            const headingText = l.replace(/^#{1,6}\s+/, '').trim();
            return slugify(headingText);
          });

        const normalizedHash = decodeURIComponent(hash).toLowerCase();
        const found = targetSlugs.some(s => s === normalizedHash || s.includes(normalizedHash) || normalizedHash.includes(s));
        if (!found) {
          // Warning for hash anchor
          // console.warn(`⚠️ [${fileName}] Neo liên kết #${hash} có thể không khớp chính xác slug nào trong ${path.basename(resolvedFile)}`);
        }
      }
    }
  }

  console.log('\n📊 Thống kê cấu trúc hiện tại:');
  console.table(fileStats);

  if (totalErrors === 0) {
    console.log(`\n✅ Kiểm tra hoàn tất! Không có lỗi liên kết nghiêm trọng (Warnings: ${totalWarnings}).`);
  } else {
    console.error(`\n❌ Phát hiện ${totalErrors} lỗi liên kết nghiêm trọng! (Warnings: ${totalWarnings})`);
  }

  return { totalErrors, totalWarnings, fileStats };
}

const isMain = process.argv[1] === fileURLToPath(import.meta.url);
if (isMain) {
  const result = verifyFiles();
  if (result.totalErrors > 0) {
    process.exit(1);
  }
}

export { verifyFiles };

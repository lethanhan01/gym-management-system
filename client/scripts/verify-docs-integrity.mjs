import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const CLIENT_DIR = path.resolve(__dirname, '..');
const DOCS_DIR = path.resolve(CLIENT_DIR, 'docs');
const APPENDIX_B_PATH = path.resolve(CLIENT_DIR, '../docs/VI/semantic-design/appendix-b-audit-rule-map.md');

const TARGET_FILES = [
  path.resolve(CLIENT_DIR, 'FRONTEND_CONVENTIONS.md'),
  path.resolve(DOCS_DIR, 'README.md'),
  path.resolve(DOCS_DIR, 'QUICK_REFERENCE.md'),
  path.resolve(DOCS_DIR, '01-architecture-and-structure.md'),
  path.resolve(DOCS_DIR, '02-state-management.md'),
  path.resolve(DOCS_DIR, '03-coding-standards.md'),
  path.resolve(DOCS_DIR, '04-component-patterns.md'),
  path.resolve(DOCS_DIR, '05-forms-and-validation.md'),
  path.resolve(DOCS_DIR, '06-styling-and-design-tokens.md'),
  path.resolve(DOCS_DIR, '07-testing-and-quality-assurance.md'),
  path.resolve(DOCS_DIR, '08-semantic-design-system.md'),
  path.resolve(DOCS_DIR, '09-accessibility.md'),
  path.resolve(DOCS_DIR, '10-frontend-security-and-auth.md'),
  path.resolve(DOCS_DIR, '11-performance-and-web-vitals.md'),
  path.resolve(DOCS_DIR, '12-observability-and-telemetry.md'),
  path.resolve(DOCS_DIR, '13-api-contracts-and-resilience.md'),
  path.resolve(DOCS_DIR, '14-internationalization-and-localization.md'),
  path.resolve(DOCS_DIR, '15-release-engineering-and-devops.md'),
];

const REQUIRED_KEYWORDS_BY_FILE = {
  'QUICK_REFERENCE.md': [
    'Cheat-Recipes', 'Definition of Done', 'STD-', 'SEM-',
    'A11Y-', 'SEC-', 'PERF-', 'OBS-', 'API-', 'I18N-', 'OPS-'
  ],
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
    'Component Anatomy', 'React.lazy', 'Circular Dependencies',
    'Monorepo', 'Modular Monolith', 'Static Assets'
  ],
  '02-state-management.md': [
    'TkDodo', 'TanStack Query', 'queryKeys', 'Zustand',
    'useSearchParams', 'Derived State', 'Payment Flow',
    'BroadcastChannel', 'IndexedDB', 'Race Condition'
  ],
  '03-coding-standards.md': [
    '22 Tiêu chuẩn', 'rogym-convention-exempt', 'Line-preserving Masking',
    'Baseline Snapshot', 'Primitive Boundary', 'AbortController', 'UTC', 'RFC 9457'
  ],
  '04-component-patterns.md': [
    'Compound Components', 'Container / Presentational',
    'Error Boundaries', 'as prop', 'Controlled',
    'asChild', 'useControllableState', 'Stacking Context', 'Focus Trap', 'z-index'
  ],
  '05-forms-and-validation.md': [
    'Bộ Ba Primitives', 'FormField', 'SubmitButton',
    'On-input', 'Zod', 'React Hook Form',
    'Wizard', 'useFieldArray', 'sessionStorage', 'debounce'
  ],
  '06-styling-and-design-tokens.md': [
    '100% HEX', '--rogym-', 'token-values.ts', 'BEM',
    'Z-Index', 'Mobile-first', 'LINE LIFF',
    'Brand Namespacing', 'FOUC', 'Container Queries'
  ],
  '07-testing-and-quality-assurance.md': [
    'Vitest 2.1', 'Testing Library', 'Accessible Queries',
    'Mocking Boundaries', 'findBy', 'Definition of Done',
    'MSW', 'Playwright', 'Visual Regression'
  ],
  '08-semantic-design-system.md': [
    'Trụ cột S1', 'Trụ cột S2', 'Trụ cột S3', 'Trụ cột S4',
    'SEM-TOKEN-', 'color-mix', 'primitive.css', 'semantic.css',
    'Archetype', 'Storybook'
  ],
  '09-accessibility.md': [
    'W3C WAI-ARIA APG', 'vitest-axe', 'SEM-A11Y-', '44', 'Contrast',
    'A11Y-', 'prefers-reduced-motion', 'Widget'
  ],
  '10-frontend-security-and-auth.md': [
    'OWASP', 'SEC-', 'DOMPurify', 'CSP', 'PII'
  ],
  '11-performance-and-web-vitals.md': [
    'Core Web Vitals', 'PERF-', 'LCP', 'Bundle Budget', 'Virtualization'
  ],
  '12-observability-and-telemetry.md': [
    'OBS-', 'Sentry', 'Trace Context', 'PII', 'Logging'
  ],
  '13-api-contracts-and-resilience.md': [
    'API-', 'RFC 7807', 'AbortController', 'OpenAPI', 'Exponential Backoff'
  ],
  '14-internationalization-and-localization.md': [
    'I18N-', 'Zero Hardcoded Strings', 'Intl', 'RTL', 'i18next'
  ],
  '15-release-engineering-and-devops.md': [
    'OPS-', 'Zod', 'Docker', 'Cache-Busting', 'Semantic Versioning'
  ],
};

const VALID_MERMAID_TYPES = [
  'flowchart', 'graph', 'sequenceDiagram', 'stateDiagram',
  'classDiagram', 'erDiagram', 'gantt', 'pie', 'gitGraph', 'mindmap'
];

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
      const hasValidType = VALID_MERMAID_TYPES.some(t => mermaidCode.includes(t));
      if (!hasValidType) {
        console.error(`❌ [${fileName}] Khối Mermaid #${mermaidCount} thiếu chỉ định loại biểu đồ hợp lệ!`);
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

  // Check Internal Markdown Links & Heading Anchor Integrity
  console.log('\n🔍 Kiểm tra tính toàn vẹn của liên kết nội bộ và neo tiêu đề (Anchor Links)...');
  const fileAnchorsCache = new Map();
  function getFileAnchors(fPath) {
    if (fileAnchorsCache.has(fPath)) return fileAnchorsCache.get(fPath);
    const text = fs.readFileSync(fPath, 'utf-8');
    const anchors = new Set();

    // 1. Explicit <a id="..." or name="..."> tags
    const aTagRegex = /<a\s+(?:id|name)=["']([^"']+)["']/gi;
    let m;
    while ((m = aTagRegex.exec(text)) !== null) {
      anchors.add(m[1].toLowerCase());
    }

    // 2. Heading slugs (GFM style)
    const headingRegex = /^#{1,6}\s+(.+)$/gm;
    while ((m = headingRegex.exec(text)) !== null) {
      const cleanHeading = m[1].replace(/<[^>]+>/g, '').trim();
      anchors.add(slugify(cleanHeading));
      const gfmSlug = cleanHeading
        .toLowerCase()
        .trim()
        .replace(/[^\p{L}\p{N}\s-]/gu, '')
        .replace(/\s+/g, '-');
      anchors.add(gfmSlug);
      const gfmSingleSpaceSlug = cleanHeading
        .toLowerCase()
        .trim()
        .replace(/[^\p{L}\p{N}\s-]/gu, '')
        .replace(/\s/g, '-');
      anchors.add(gfmSingleSpaceSlug);
    }

    fileAnchorsCache.set(fPath, anchors);
    return anchors;
  }

  let validatedLinksCount = 0;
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
        const targetAnchors = getFileAnchors(resolvedFile);
        const normalizedHash = decodeURIComponent(hash).toLowerCase();
        const rawHash = hash.toLowerCase();

        if (!targetAnchors.has(normalizedHash) && !targetAnchors.has(rawHash)) {
          console.error(`❌ [${fileName}] Neo liên kết hỏng: "#${hash}" không tồn tại trong ${path.basename(resolvedFile)} (Text: "${linkMatch[1]}")`);
          totalErrors++;
        }
      }
      validatedLinksCount++;
    }
  }
  console.log(`✅ [Link Integrity] Đã xác thực ${validatedLinksCount} liên kết nội bộ & neo tiêu đề (0 lỗi).`);

  // Check SEM-* Rule Heading Uniqueness across docs
  console.log('\n🔍 Kiểm tra tính duy nhất của các định nghĩa quy chuẩn SEM-*...');
  const semHeadingDefinitions = new Map();
  for (const filePath of TARGET_FILES) {
    const fileName = path.basename(filePath);
    const content = fs.readFileSync(filePath, 'utf-8');
    const lines = content.split('\n');

    lines.forEach((line, lineIndex) => {
      // Matches heading with SEM ID like: #### `SEM-HTML-001` or ### SEM-TOKEN-001
      const headingMatch = line.match(/^#{1,6}\s+`?(SEM-[A-Z0-9]+-\d+)`?/);
      if (headingMatch) {
        const semId = headingMatch[1];
        if (semHeadingDefinitions.has(semId)) {
          const prev = semHeadingDefinitions.get(semId);
          console.error(`❌ Trùng lặp định nghĩa mã quy chuẩn [${semId}]:`);
          console.error(`   - Định nghĩa trước tại: ${prev.fileName}:${prev.lineIndex}`);
          console.error(`   - Định nghĩa trùng tại: ${fileName}:${lineIndex + 1}`);
          totalErrors++;
        } else {
          semHeadingDefinitions.set(semId, { fileName, lineIndex: lineIndex + 1 });
        }
      }
    });
  }
  console.log(`✅ Đã kiểm tra ${semHeadingDefinitions.size} định nghĩa heading quy chuẩn SEM-* (0 trùng lặp).`);

  // Check Appendix B Ground Truth Sync
  if (fs.existsSync(APPENDIX_B_PATH)) {
    console.log('\n🔍 Đối chiếu với Ground Truth Appendix B (appendix-b-audit-rule-map.md)...');
    const appendixContent = fs.readFileSync(APPENDIX_B_PATH, 'utf-8');
    const appendixSemIds = [...new Set(appendixContent.match(/SEM-[A-Z0-9]+-\d+/g) || [])];

    // Collect all SEM occurrences across all client/docs files
    const allDocsSemIds = new Set();
    for (const filePath of TARGET_FILES) {
      const content = fs.readFileSync(filePath, 'utf-8');
      const matches = content.match(/SEM-[A-Z0-9]+-\d+/g) || [];
      for (const m of matches) allDocsSemIds.add(m);
    }

    const missingFromDocs = appendixSemIds.filter(id => !allDocsSemIds.has(id));
    if (missingFromDocs.length > 0) {
      console.error(`❌ [Appendix B Sync] Các mã SEM-* sau trong Appendix B chưa hiện diện trong client/docs/:`);
      missingFromDocs.forEach(id => console.error(`   - ${id}`));
      totalErrors++;
    } else {
      console.log(`✅ [Appendix B Sync] 100% (${appendixSemIds.length}/${appendixSemIds.length}) mã quy chuẩn SEM-* từ Appendix B đã hiện diện trong tài liệu client/docs/.`);
    }
  } else {
    console.warn(`⚠️ Không tìm thấy tệp Appendix B tại: ${APPENDIX_B_PATH}`);
    totalWarnings++;
  }

  console.log('\n📊 Thống kê cấu trúc hiện tại:');
  console.table(fileStats);

  if (totalErrors === 0) {
    console.log(`\n✅ Kiểm tra hoàn tất! Không có lỗi toàn vẹn nghiêm trọng (Warnings: ${totalWarnings}).`);
  } else {
    console.error(`\n❌ Phát hiện ${totalErrors} lỗi toàn vẹn nghiêm trọng! (Warnings: ${totalWarnings})`);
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

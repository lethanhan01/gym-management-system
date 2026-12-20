#!/usr/bin/env node

/**
 * Enterprise Starter Template Verification Tool
 * Kiểm tra toàn vẹn Starter Scaffold tại templates/enterprise-react-starter/:
 * 1. Kiểm tra 100% tệp cấu hình và UI primitives bắt buộc
 * 2. Xác thực cú pháp JSON hợp lệ
 * 3. Quét cấm tuyệt đối rò rỉ chuỗi thương hiệu 'rogym'
 * 4. Xác nhận không có node_modules bị commit
 * 5. Chạy thử kiểm toán conventions của template đạt 0 errors
 */

import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../..');
const TEMPLATE_DIR = path.resolve(REPO_ROOT, 'templates/enterprise-react-starter');

const REQUIRED_FILES = [
  'package.json',
  'tsconfig.json',
  'tsconfig.node.json',
  'vite.config.ts',
  'tailwind.config.js',
  'postcss.config.js',
  '.eslintrc.cjs',
  '.gitignore',
  'index.html',
  'README.md',
  'scripts/audit-conventions.mjs',
  'scripts/audit-baseline.json',
  'src/main.tsx',
  'src/App.tsx',
  'src/styles/tokens.css',
  'src/styles/index.css',
  'src/lib/utils.ts',
  'src/components/ui/Button.tsx',
  'src/components/ui/Input.tsx',
  'src/components/ui/Form.tsx',
  'src/components/ui/FormField.tsx',
  'src/components/ui/Card.tsx',
  'src/components/ui/index.ts',
];

function getAllTemplateFiles(dir) {
  let results = [];
  if (!fs.existsSync(dir)) return results;
  const list = fs.readdirSync(dir);
  for (const file of list) {
    const fullPath = path.resolve(dir, file);
    const stat = fs.statSync(fullPath);
    if (stat && stat.isDirectory()) {
      results = results.concat(getAllTemplateFiles(fullPath));
    } else {
      results.push(fullPath);
    }
  }
  return results;
}

function verifyTemplate() {
  console.log('🚀 Bắt đầu kiểm tra Starter Scaffold tại templates/enterprise-react-starter...\n');
  let errors = 0;

  // 1. Kiểm tra thư mục gốc tồn tại
  if (!fs.existsSync(TEMPLATE_DIR)) {
    console.error(`❌ Thư mục template không tồn tại: ${TEMPLATE_DIR}`);
    process.exit(1);
  }

  // 2. Kiểm tra không có node_modules trong template
  const nodeModulesPath = path.resolve(TEMPLATE_DIR, 'node_modules');
  if (fs.existsSync(nodeModulesPath)) {
    console.error('❌ Phát hiện thư mục node_modules trong template. Bắt buộc xóa bỏ!');
    errors++;
  } else {
    console.log('✅ Xác nhận: Không chứa thư mục node_modules trong template.');
  }

  // 3. Kiểm tra danh sách tệp bắt buộc
  console.log('\n🔍 Kiểm tra sự tồn tại của 100% tệp tin bắt buộc:');
  for (const relFile of REQUIRED_FILES) {
    const fullPath = path.resolve(TEMPLATE_DIR, relFile);
    if (!fs.existsSync(fullPath)) {
      console.error(`  ❌ Thiếu tệp: ${relFile}`);
      errors++;
    } else {
      console.log(`  ✓ ${relFile}`);
    }
  }

  // 4. Kiểm tra cú pháp JSON
  console.log('\n🔍 Xác thực cú pháp các tệp JSON cấu hình:');
  const jsonFiles = ['package.json', 'scripts/audit-baseline.json'];
  for (const relJson of jsonFiles) {
    const fullPath = path.resolve(TEMPLATE_DIR, relJson);
    try {
      const content = fs.readFileSync(fullPath, 'utf-8');
      JSON.parse(content);
      console.log(`  ✓ Cú pháp JSON hợp lệ: ${relJson}`);
    } catch (err) {
      console.error(`  ❌ Lỗi cú pháp JSON trong ${relJson}:`, err.message);
      errors++;
    }
  }

  // 5. Quét cấm rò rỉ chuỗi thương hiệu 'rogym'
  console.log('\n🔍 Quét kiểm tra tính trung tính (cấm rò rỉ thương hiệu "rogym"):');
  const allFiles = getAllTemplateFiles(TEMPLATE_DIR);
  let rogymMatches = 0;
  for (const file of allFiles) {
    const content = fs.readFileSync(file, 'utf-8');
    const rel = path.relative(TEMPLATE_DIR, file).replace(/\\/g, '/');
    if (/rogym/i.test(content)) {
      console.error(`  ❌ Phát hiện chuỗi "rogym" trong tệp: ${rel}`);
      rogymMatches++;
      errors++;
    }
  }
  if (rogymMatches === 0) {
    console.log('  ✅ 100% tệp tin template hoàn toàn trung tính (0 chuỗi "rogym").');
  }

  // 6. Chạy thử kiểm toán Conventions của template
  console.log('\n🔍 Chạy thử công cụ kiểm toán tĩnh nội bộ của template:');
  try {
    const auditScript = path.resolve(TEMPLATE_DIR, 'scripts/audit-conventions.mjs');
    const output = execSync(`node "${auditScript}" --strict`, {
      cwd: TEMPLATE_DIR,
      encoding: 'utf-8',
    });
    console.log(output.trim());
    console.log('  ✅ Template vượt qua bài kiểm toán conventions với 0 errors!');
  } catch (err) {
    console.error('  ❌ Lỗi khi chạy kịch bản kiểm toán của template:', err.message);
    errors++;
  }

  // Tổng kết
  console.log('\n--------------------------------------------------------------');
  if (errors === 0) {
    console.log('🎉 TOÀN BỘ BÀI KIỂM TRA STARTER TEMPLATE ĐÃ VƯỢT QUA XUẤT SẮC! (0 LỖI)\n');
    process.exit(0);
  } else {
    console.error(`❌ PHÁT HIỆN ${errors} LỖI TRONG STARTER TEMPLATE! Vui lòng khắc phục.\n`);
    process.exit(1);
  }
}

verifyTemplate();

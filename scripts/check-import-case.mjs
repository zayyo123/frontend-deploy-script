import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const repoRoot = process.cwd();
const SRC_ALIAS = '@/';
const SRC_DIR = path.join(repoRoot, 'src');

function toPosix(p) {
  return p.split(path.sep).join('/');
}

function fromPosix(p) {
  return p.split('/').join(path.sep);
}

function isProbablyCodeFile(filePath) {
  return /\.(mjs|cjs|js|jsx|ts|tsx|vue)$/.test(filePath);
}

function isAssetLike(spec) {
  return /\.(css|scss|sass|less|styl|png|jpe?g|gif|svg|webp|ico|mp4|mp3|wav|ogg|webm|pdf|txt|woff2?|eot|ttf|otf)(\?.*)?$/.test(
    spec
  );
}

function getGitFiles() {
  const out = execSync('git ls-files', { encoding: 'utf8' });
  return out
    .split('\n')
    .map((s) => s.trim())
    .filter(Boolean);
}

const gitFiles = getGitFiles();

// Map exact posix path -> true
const exactSet = new Set(gitFiles);

// Map lowercased posix path -> canonical posix path (first seen)
// (If collisions exist, we keep the first but also track collisions for debugging.)
const lowerToCanon = new Map();
const lowerCollisions = new Map();
for (const p of gitFiles) {
  const lower = p.toLowerCase();
  if (!lowerToCanon.has(lower)) lowerToCanon.set(lower, p);
  else {
    const arr = lowerCollisions.get(lower) ?? [lowerToCanon.get(lower)];
    arr.push(p);
    lowerCollisions.set(lower, arr);
  }
}

function resolveModule(fromFilePosix, spec) {
  // Returns { resolvedPosix, kind } or null
  // Only resolve project-internal files (relative or @/).

  if (!spec || typeof spec !== 'string') return null;
  if (spec.startsWith('http://') || spec.startsWith('https://')) return null;
  if (spec.startsWith('//')) return null;
  if (spec.startsWith('#')) return null;
  if (spec.startsWith('virtual:')) return null;
  if (spec.startsWith('node:')) return null;

  // Skip bare package imports
  if (!spec.startsWith('.') && !spec.startsWith(SRC_ALIAS) && !spec.startsWith('/')) {
    return null;
  }

  // Skip obvious assets; those often go through bundler plugins.
  if (isAssetLike(spec)) return null;

  let basePosix;
  if (spec.startsWith(SRC_ALIAS)) {
    basePosix = 'src/' + spec.slice(SRC_ALIAS.length);
  } else if (spec.startsWith('/')) {
    // In many Vite projects, / refers to project root at runtime; we can't safely resolve.
    return null;
  } else {
    // relative
    const fromDirPosix = path.posix.dirname(fromFilePosix);
    basePosix = path.posix.normalize(path.posix.join(fromDirPosix, spec));
  }

  // remove query/hash for resolution, keep original for reporting
  const cleaned = basePosix.split('?')[0].split('#')[0];

  const candidates = [];
  const hasExt = /\.[a-zA-Z0-9]+$/.test(cleaned);
  if (hasExt) {
    candidates.push(cleaned);
  } else {
    candidates.push(cleaned + '.vue');
    candidates.push(cleaned + '.ts');
    candidates.push(cleaned + '.tsx');
    candidates.push(cleaned + '.js');
    candidates.push(cleaned + '.jsx');
    candidates.push(cleaned + '.mjs');
    candidates.push(cleaned + '.cjs');
    candidates.push(cleaned + '.json');
    candidates.push(path.posix.join(cleaned, 'index.vue'));
    candidates.push(path.posix.join(cleaned, 'index.ts'));
    candidates.push(path.posix.join(cleaned, 'index.tsx'));
    candidates.push(path.posix.join(cleaned, 'index.js'));
    candidates.push(path.posix.join(cleaned, 'index.jsx'));
    candidates.push(path.posix.join(cleaned, 'index.mjs'));
    candidates.push(path.posix.join(cleaned, 'index.cjs'));
    candidates.push(path.posix.join(cleaned, 'index.json'));
  }

  for (const c of candidates) {
    if (exactSet.has(c)) return { resolvedPosix: c, kind: 'exact' };
  }

  // Case-insensitive match (likely to work on Windows but not on Linux)
  for (const c of candidates) {
    const lower = c.toLowerCase();
    const canon = lowerToCanon.get(lower);
    if (canon) return { resolvedPosix: canon, kind: 'case_mismatch', attemptedPosix: c };
  }

  return null;
}

function extractSpecs(content) {
  // Not a full parser, but catches most patterns in JS/TS/Vue scripts
  const specs = [];

  // import ... from 'x' / import 'x'
  const importRe =
    /\bimport\s+(?:[\s\S]*?\s+from\s+)?["']([^"']+)["']/g;
  let m;
  while ((m = importRe.exec(content))) specs.push(m[1]);

  // require('x')
  const requireRe = /\brequire\s*\(\s*["']([^"']+)["']\s*\)/g;
  while ((m = requireRe.exec(content))) specs.push(m[1]);

  // import('x')
  const dynImportRe = /\bimport\s*\(\s*["']([^"']+)["']\s*\)/g;
  while ((m = dynImportRe.exec(content))) specs.push(m[1]);

  return specs;
}

function readFileUtf8(p) {
  return fs.readFileSync(p, 'utf8');
}

function scanFile(filePosix) {
  if (!isProbablyCodeFile(filePosix)) return [];
  // Only scan source-like files where alias makes sense
  if (!filePosix.startsWith('src/')) return [];

  const abs = path.join(repoRoot, fromPosix(filePosix));
  let content;
  try {
    content = readFileUtf8(abs);
  } catch {
    return [];
  }

  // For .vue, include all blocks (script/template), regex scan is fine
  const specs = extractSpecs(content);
  const issues = [];
  for (const spec of specs) {
    const resolved = resolveModule(filePosix, spec);
    if (!resolved) continue;
    if (resolved.kind === 'case_mismatch') {
      issues.push({
        from: filePosix,
        spec,
        attempted: resolved.attemptedPosix,
        shouldBe: resolved.resolvedPosix,
      });
    }
  }
  return issues;
}

const allIssues = [];
for (const f of gitFiles) {
  const issues = scanFile(f);
  allIssues.push(...issues);
}

// Deduplicate identical (from,spec,shouldBe)
const seen = new Set();
const uniq = [];
for (const it of allIssues) {
  const key = `${it.from}||${it.spec}||${it.shouldBe}`;
  if (seen.has(key)) continue;
  seen.add(key);
  uniq.push(it);
}

uniq.sort((a, b) => a.from.localeCompare(b.from) || a.spec.localeCompare(b.spec));

if (lowerCollisions.size > 0) {
  // Rare on Windows, but could happen in git history
  console.warn('WARNING: case-insensitive path collisions detected in git index:');
  for (const [lower, arr] of lowerCollisions) {
    console.warn(`  ${lower}: ${arr.join(', ')}`);
  }
  console.warn('');
}

if (uniq.length === 0) {
  console.log('OK: no case-mismatched project imports found (based on git-tracked files).');
  process.exit(0);
}

console.log(`FOUND ${uniq.length} potential case-sensitive import issue(s):`);
for (const it of uniq) {
  console.log(`- ${it.from}`);
  console.log(`  import: ${it.spec}`);
  console.log(`  should: ${it.shouldBe}`);
}

process.exit(1);


#!/usr/bin/env node
/**
 * Checks the Reading/Listening tests in seed_mock_tests.sql with the same
 * checker the admin upload uses (src/lib/test-validation.ts).
 *
 *   npm run check:content
 *
 * Exits with code 1 if any test has errors.
 */
import { readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const srcUrl = pathToFileURL(path.join(root, 'src') + path.sep).href;

// Let Node load the app's TypeScript modules: resolve "@/x" to src/x and
// add the ".ts" extension the bundler normally fills in.
registerHooks({
  resolve(specifier, context, nextResolve) {
    const target = specifier.startsWith('@/') ? new URL(specifier.slice(2), srcUrl).href : specifier;
    let resolved;
    try {
      resolved = nextResolve(target, context);
    } catch (err) {
      if (!target.startsWith('.') && !target.startsWith('file:')) throw err;
      resolved = nextResolve(`${target}.ts`, context);
    }
    return resolved.url.endsWith('.ts') ? { ...resolved, format: 'module-typescript' } : resolved;
  },
});

const { validateTestUpload } = await import(pathToFileURL(path.join(root, 'src/lib/test-validation.ts')).href);

const sql = readFileSync(path.join(root, 'seed_mock_tests.sql'), 'utf8');

// Each test is one INSERT: pick out its module type, title and JSON blocks.
const inserts = sql.split(/INSERT INTO public\.tests/).slice(1);
let failed = false;
let checked = 0;

for (const insert of inserts) {
  const values = insert.match(/VALUES\s*\(\s*'[^']*',\s*'([^']*)',\s*'([^']*)',\s*'([^']*)'/);
  if (!values) continue;
  const [, title, testCategory, moduleType] = values;
  if (moduleType !== 'reading' && moduleType !== 'listening') continue;

  const blocks = [...insert.matchAll(/\$_JSON_\$([\s\S]*?)\$_JSON_\$/g)].map((m) => JSON.parse(m[1]));
  const audio = insert.match(/'(https?:\/\/[^']+\.(?:mp3|m4a|wav|ogg))'/);
  const report = validateTestUpload({
    moduleType,
    testCategory,
    content: blocks[0],
    answerKey: blocks[1],
    audioUrl: moduleType === 'listening' ? (audio ? audio[1] : null) : undefined,
  });
  checked += 1;

  console.log(`\n${title} (${moduleType})`);
  console.log(
    `  ${report.summary.questionCount} questions in ${report.summary.sectionCount} sections` +
      (report.summary.passageWords.length ? `; passage words: ${report.summary.passageWords.join(' / ')}` : '')
  );
  for (const e of report.errors) console.log(`  ERROR    ${e}`);
  for (const w of report.warnings) console.log(`  warning  ${w}`);
  if (report.errors.length === 0) console.log('  No errors.');
  if (report.errors.length > 0) failed = true;
}

if (checked === 0) {
  console.log('No Reading or Listening tests found in seed_mock_tests.sql.');
}
process.exit(failed ? 1 : 0);

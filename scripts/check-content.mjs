#!/usr/bin/env node
/**
 * Checks every test in content/tests/ with the same checkers the admin upload
 * uses (src/lib/test-validation.ts, writing-content.ts, speaking-content.ts).
 *
 *   npm run check:content
 *
 * Exits with code 1 if any test has errors. Retired tests are checked for
 * errors only.
 */
import { registerHooks } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';
import { existsSync } from 'node:fs';
import { loadTestFiles } from './build-seed.mjs';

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

const load = (file) => import(pathToFileURL(path.join(root, 'src/lib', file)).href);
const { validateTestUpload } = await load('test-validation.ts');
const { validateWritingContent } = await load('writing-content.ts');
const { validateSpeakingContent } = await load('speaking-content.ts');

/** Local files the content points at (audio, images) must exist under public/. */
function checkLocalFiles(test, errors) {
  const urls = [];
  if (test.audioUrl) urls.push(test.audioUrl);
  const walk = (value) => {
    if (Array.isArray(value)) value.forEach(walk);
    else if (value && typeof value === 'object') {
      for (const [k, v] of Object.entries(value)) {
        if ((k === 'src' || k === 'imageUrl') && typeof v === 'string') urls.push(v);
        else walk(v);
      }
    }
  };
  walk(test.content);
  for (const url of urls) {
    if (url.startsWith('/') && !existsSync(path.join(root, 'public', url))) {
      errors.push(`${url} is not in public/.`);
    }
  }
}

let failed = false;
const tests = loadTestFiles();

for (const test of tests) {
  let report;
  if (test.moduleType === 'reading' || test.moduleType === 'listening') {
    report = validateTestUpload({
      moduleType: test.moduleType,
      testCategory: test.testCategory,
      content: test.content,
      answerKey: test.answerKey ?? null,
      audioUrl: test.moduleType === 'listening' ? (test.audioUrl ?? null) : undefined,
    });
  } else if (test.moduleType === 'writing') {
    report = { ...validateWritingContent(test.content), summary: null };
  } else {
    report = { ...validateSpeakingContent(test.content), summary: null };
  }
  checkLocalFiles(test, report.errors);

  const retired = test.content.retired === true;
  console.log(`\n${test.title} (${test.moduleType}, content/tests/${test.file})${retired ? ' [retired]' : ''}`);
  if (report.summary) {
    console.log(
      `  ${report.summary.questionCount} questions in ${report.summary.sectionCount} sections` +
        (report.summary.passageWords.length ? `; passage words: ${report.summary.passageWords.join(' / ')}` : '')
    );
  }
  for (const e of report.errors) console.log(`  ERROR    ${e}`);
  if (!retired) for (const w of report.warnings) console.log(`  warning  ${w}`);
  if (report.errors.length === 0) console.log(retired ? '  No errors (warnings not shown for retired tests).' : '  No errors.');
  if (report.errors.length > 0) failed = true;
}

process.exit(failed ? 1 : 0);

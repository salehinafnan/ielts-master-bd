#!/usr/bin/env node
/**
 * Writes seed_mock_tests.sql from the test files in content/tests/.
 *
 *   npm run build:seed
 *
 * Each content/tests/*.json file is one row of public.tests:
 *   { id, title, testCategory, moduleType, isPremium, audioUrl, answerKey?, content }
 * Anything else in the file (for example "audioBuild") is for local tools only.
 *
 * Edit the JSON files, run `npm run check:content`, then this script, then
 * run seed_mock_tests.sql in the Supabase SQL Editor.
 */
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const testsDir = path.join(root, 'content/tests');
const MODULE_ORDER = ['listening', 'reading', 'writing', 'speaking'];
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function loadTestFiles() {
  const files = readdirSync(testsDir).filter((f) => f.endsWith('.json')).sort();
  const tests = files.map((file) => {
    const data = JSON.parse(readFileSync(path.join(testsDir, file), 'utf8'));
    const problems = [];
    if (!UUID.test(String(data.id))) problems.push('"id" must be a UUID');
    if (!data.title) problems.push('"title" is missing');
    if (!['full_mock', 'cambridge_companion'].includes(data.testCategory)) problems.push('"testCategory" must be full_mock or cambridge_companion');
    if (!MODULE_ORDER.includes(data.moduleType)) problems.push('"moduleType" must be listening, reading, writing or speaking');
    if (typeof data.isPremium !== 'boolean') problems.push('"isPremium" must be true or false');
    if (!data.content || typeof data.content !== 'object') problems.push('"content" is missing');
    if (problems.length > 0) throw new Error(`content/tests/${file}: ${problems.join('; ')}`);
    return { file, ...data };
  });
  const ids = new Map();
  for (const t of tests) {
    if (ids.has(t.id)) throw new Error(`${t.file} and ${ids.get(t.id)} have the same id ${t.id}`);
    ids.set(t.id, t.file);
  }
  return tests.sort(
    (a, b) => MODULE_ORDER.indexOf(a.moduleType) - MODULE_ORDER.indexOf(b.moduleType) || a.title.localeCompare(b.title, 'en', { numeric: true })
  );
}

function sqlString(value) {
  return value === null || value === undefined ? 'NULL' : `'${String(value).replace(/'/g, "''")}'`;
}

function sqlJson(value) {
  if (value === null || value === undefined) return 'NULL';
  const json = JSON.stringify(value, null, 2);
  if (json.includes('$_JSON_$')) throw new Error('Content may not contain the text $_JSON_$');
  return `$_JSON_$${json}$_JSON_$::jsonb`;
}

function insertFor(test) {
  const retired = test.content.retired === true ? ' (retired: hidden from the test list, kept for old attempts)' : '';
  return `-- ${test.title}${retired}
-- Source: content/tests/${test.file}
INSERT INTO public.tests (id, title, test_category, module_type, is_premium, audio_url, content_json, answer_key_json)
VALUES (
  ${sqlString(test.id)},
  ${sqlString(test.title)},
  ${sqlString(test.testCategory)},
  ${sqlString(test.moduleType)},
  ${test.isPremium ? 'true' : 'false'},
  ${sqlString(test.audioUrl ?? null)},
  ${sqlJson(test.content)},
  ${sqlJson(test.answerKey ?? null)}
)
ON CONFLICT (id) DO UPDATE SET
  title = EXCLUDED.title,
  test_category = EXCLUDED.test_category,
  module_type = EXCLUDED.module_type,
  is_premium = EXCLUDED.is_premium,
  audio_url = EXCLUDED.audio_url,
  content_json = EXCLUDED.content_json,
  answer_key_json = EXCLUDED.answer_key_json;
`;
}

function buildSql(tests) {
  return `-- =========================================================================
-- IELTS Master BD - Mock test seed data
-- =========================================================================
-- GENERATED FILE: do not edit by hand. Edit content/tests/*.json, then run
--   npm run check:content
--   npm run build:seed
-- and run this file in the Supabase SQL Editor. Re-running it is safe: rows
-- are matched by id and updated.
--
-- Cambridge Companion answer keys are not seeded. Add them from the admin
-- panel only after checking every answer against the printed book; the app
-- ignores any Cambridge key whose content_json lacks "answerKeyVerified": true.
-- (The old placeholder row c3333333-3333-3333-3333-333333333333 is kept only
-- so that deleting it doesn't cascade-delete student attempts.)

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

${tests.map(insertFor).join('\n')}`;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const tests = loadTestFiles();
  writeFileSync(path.join(root, 'seed_mock_tests.sql'), buildSql(tests));
  console.log(`Wrote seed_mock_tests.sql with ${tests.length} tests:`);
  for (const t of tests) {
    console.log(`  ${t.moduleType.padEnd(9)} ${t.title}${t.content.retired ? ' (retired)' : ''}${t.isPremium ? '' : ' [free]'}`);
  }
}

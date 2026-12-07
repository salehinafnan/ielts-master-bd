/* eslint-disable @typescript-eslint/no-require-imports */
/**
 * Upserts every test in content/tests/*.json into public.tests, using the
 * Supabase keys in .env.local. (Without .env.local, run the generated
 * seed_mock_tests.sql in the Supabase SQL Editor instead.)
 *
 *   node scripts/seed-database.js
 */
const fs = require('fs');
const path = require('path');
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: path.resolve(__dirname, '../.env.local') });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function runSeed() {
  const dir = path.resolve(__dirname, '../content/tests');
  const files = fs.readdirSync(dir).filter((f) => f.endsWith('.json')).sort();

  console.log(`Seeding ${files.length} tests into public.tests...`);
  for (const file of files) {
    const t = JSON.parse(fs.readFileSync(path.join(dir, file), 'utf8'));
    const row = {
      id: t.id,
      title: t.title,
      test_category: t.testCategory,
      module_type: t.moduleType,
      is_premium: t.isPremium,
      audio_url: t.audioUrl ?? null,
      content_json: t.content,
      answer_key_json: t.answerKey ?? null,
    };
    const { error } = await supabase.from('tests').upsert(row, { onConflict: 'id' });
    if (error) {
      console.error(`Error seeding ${t.title} (${file}):`, error);
    } else {
      console.log(`✓ ${t.title} (${t.id})`);
    }
  }
}

runSeed().catch((err) => {
  console.error('Seed script failed:', err);
  process.exit(1);
});

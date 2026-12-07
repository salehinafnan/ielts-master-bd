/* eslint-disable @typescript-eslint/no-require-imports */
const fs = require('fs');
const path = require('path');
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: path.resolve(__dirname, '../.env.local') });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('Missing Supabase credentials in .env.local');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function runSeed() {
  const sql = fs.readFileSync(path.resolve(__dirname, '../seed_mock_tests.sql'), 'utf8');
  const jsonBlocks = [];
  const regex = /\$_JSON_\$([\s\S]*?)\$_JSON_\$/g;
  let match, idx = 0;
  while ((match = regex.exec(sql)) !== null) {
    console.log('Block', idx++, 'length:', match[1].length, 'preview:', match[1].substring(0, 60).replace(/\n/g, ' '));
    jsonBlocks.push(match[1].trim());
  }

  // Reading content, then Writing content. Reading answers live inside the
  // content, so there is no separate answer key block.
  if (jsonBlocks.length !== 2) {
    console.error(`Expected 2 JSON blocks in seed_mock_tests.sql, found ${jsonBlocks.length}`);
    process.exit(1);
  }

  const readingContent = JSON.parse(jsonBlocks[0]);
  const writingContent = JSON.parse(jsonBlocks[1]);

  const tests = [
    {
      id: 'a1111111-1111-1111-1111-111111111111',
      title: 'Academic Reading Mock Test 1',
      test_category: 'full_mock',
      module_type: 'reading',
      is_premium: false,
      content_json: readingContent,
      answer_key_json: null
    },
    {
      id: 'b2222222-2222-2222-2222-222222222222',
      title: 'Academic Writing Mock Test 1',
      test_category: 'full_mock',
      module_type: 'writing',
      is_premium: false,
      content_json: writingContent,
      answer_key_json: null
    }
    // Cambridge Companion keys are not seeded: add them from the admin panel
    // after checking every answer against the printed book.
  ];

  console.log('Seeding tests into public.tests...');
  for (const test of tests) {
    const { error } = await supabase
      .from('tests')
      .upsert(test, { onConflict: 'id' })
      .select();

    if (error) {
      console.error(`Error inserting ${test.title}:`, error);
    } else {
      console.log(`✓ Successfully seeded: ${test.title} (${test.id})`);
    }
  }

  const { data: allTests, error: fetchErr } = await supabase.from('tests').select('id, title, module_type');
  if (fetchErr) {
    console.error('Error listing seeded tests:', fetchErr);
  }
  console.log('\nCurrent tests in database:', allTests);
}

runSeed().catch((err) => {
  console.error('Seed script failed:', err);
  process.exit(1);
});

import { createClient } from '@supabase/supabase-js';
import { readFileSync } from 'fs';
import { join } from 'path';

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('Missing Supabase environment variables');
  console.log('Required: VITE_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function initDatabase() {
  try {
    console.log('Reading migration file...');
    const migrationPath = join(__dirname, '../supabase/migrations/001_initial_schema.sql');
    const sql = readFileSync(migrationPath, 'utf-8');

    console.log('Applying migration...');
    const { data, error } = await supabase.rpc('exec_sql', { sql });

    if (error) {
      console.error('Error applying migration:', error);
      process.exit(1);
    }

    console.log('Migration applied successfully!');
    console.log('Database tables created:');
    console.log('  - documents');
    console.log('  - placeholders');
    console.log('  - saved_signatures');
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

initDatabase();

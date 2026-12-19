import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://rpgsseztyusirdwqkoiu.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJwZ3NzZXp0eXVzaXJkd3Frb2l1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODc4NjQwOTEsImV4cCI6MjEwMzQ0MDA5MX0.k3HntyJy0EK55p6B_OMze_d71FImnbqXgTXkQ1Z28H8';

const supabase = createClient(supabaseUrl, supabaseKey);

async function check() {
  const { data: users, error: uErr } = await supabase
    .from('User')
    .select('*');
  console.log('All Users:', users);
  if (uErr) console.error('Users Error:', uErr);

  const { data: tenants, error: tErr } = await supabase
    .from('Tenant')
    .select('*');
  console.log('All Tenants:', tenants);
  if (tErr) console.error('Tenants Error:', tErr);
}

check();

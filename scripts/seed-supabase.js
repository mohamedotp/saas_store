import { createClient } from '@supabase/supabase-js';
import bcrypt from 'bcryptjs';

const supabaseUrl = 'https://rpgsseztyusirdwqkoiu.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJwZ3NzZXp0eXVzaXJkd3Frb2l1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODc4NjQwOTEsImV4cCI6MjEwMzQ0MDA5MX0.k3HntyJy0EK55p6B_OMze_d71FImnbqXgTXkQ1Z28H8';

const supabase = createClient(supabaseUrl, supabaseKey);

async function main() {
  console.log('Seeding Sole Super Admin Account via Supabase Client...');

  // 1. Ensure SUPER_ADMIN Role exists
  let { data: roles, error: roleErr } = await supabase
    .from('Role')
    .select('*')
    .eq('name', 'SUPER_ADMIN')
    .limit(1);

  let roleId = roles?.[0]?.id;

  if (!roleId) {
    const { data: newRole, error: newRoleErr } = await supabase
      .from('Role')
      .insert({
        id: 'super-admin-role-id',
        name: 'SUPER_ADMIN',
        tenantId: null,
      })
      .select()
      .single();

    if (newRoleErr) {
      console.log('Role insert note:', newRoleErr.message);
      roleId = 'super-admin-role-id';
    } else {
      roleId = newRole.id;
    }
  }

  // 2. Hash Password "01551361330Mm"
  const passwordHash = await bcrypt.hash('01551361330Mm', 10);
  const email = 'mohamed_otp@admin.com';

  // 3. Upsert Super Admin User
  const { data: user, error: userErr } = await supabase
    .from('User')
    .upsert({
      id: 'super-admin-user-id',
      email: email,
      name: 'mohamed_otp',
      passwordHash: passwordHash,
      roleId: roleId,
      tenantId: null,
      updatedAt: new Date().toISOString(),
    })
    .select()
    .single();

  if (userErr) {
    console.error('User upsert error:', userErr);
  } else {
    console.log('Sole Super Admin Account Created/Updated Successfully!');
    console.log(`- Username: mohamed_otp`);
    console.log(`- Email: ${user.email}`);
    console.log(`- User ID: ${user.id}`);
  }
}

main();

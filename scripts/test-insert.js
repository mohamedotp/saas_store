import { createClient } from '@supabase/supabase-js';
import crypto from 'crypto';

const supabaseUrl = 'https://rpgsseztyusirdwqkoiu.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJwZ3NzZXp0eXVzaXJkd3Frb2l1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODc4NjQwOTEsImV4cCI6MjEwMzQ0MDA5MX0.k3HntyJy0EK55p6B_OMze_d71FImnbqXgTXkQ1Z28H8';

const supabaseClient = createClient(supabaseUrl, supabaseKey);

async function test() {
  const tenantId = crypto.randomUUID();
  const roleId = crypto.randomUUID();
  const userId = crypto.randomUUID();
  const now = new Date().toISOString();

  const r1 = await supabaseClient
    .from('Tenant')
    .insert([{ 
      id: tenantId, 
      name: 'Test Tenant', 
      type: 'CLOTHING', 
      status: 'ACTIVE',
      createdAt: now,
      updatedAt: now
    }])
    .select();
  console.log('Tenant insert result:', JSON.stringify(r1, null, 2));

  const r2 = await supabaseClient
    .from('Role')
    .insert([{ 
      id: roleId, 
      name: 'OWNER', 
      tenantId,
      createdAt: now,
      updatedAt: now
    }])
    .select();
  console.log('Role insert result:', JSON.stringify(r2, null, 2));

  const r3 = await supabaseClient
    .from('User')
    .insert([{
      id: userId,
      email: 'test_owner_email@test.com',
      name: 'test_owner',
      passwordHash: 'dummy',
      tenantId,
      roleId: roleId,
      createdAt: now,
      updatedAt: now
    }])
    .select();
  console.log('User insert result:', JSON.stringify(r3, null, 2));
}

test();

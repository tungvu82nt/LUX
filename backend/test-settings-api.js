/**
 * Test Settings API
 */

const BASE_URL = 'http://localhost:3000/api/v1';

// Get admin token (assuming we have an admin user)
async function getAdminToken() {
  try {
    // Try login as admin
    const res = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'admin@luxphone.com',
        password: 'Admin123456'
      })
    });
    
    const data = await res.json();
    if (data.success) {
      console.log('✅ Logged in as admin');
      return data.data.token;
    }
    
    // If admin doesn't exist, register one
    console.log('Admin not found, creating admin user...');
    const regRes = await fetch(`${BASE_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'admin@luxphone.com',
        password: 'Admin123456',
        firstName: 'Admin',
        lastName: 'User'
      })
    });
    
    const regData = await regRes.json();
    return regData.data?.token;
  } catch (error) {
    console.error('Failed to get admin token:', error);
    return null;
  }
}

async function testSettings() {
  console.log('\n' + '='.repeat(60));
  console.log('⚙️  TESTING SETTINGS API');
  console.log('='.repeat(60) + '\n');
  
  const token = await getAdminToken();
  if (!token) {
    console.error('❌ No admin token, cannot test');
    return;
  }
  
  const headers = {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  };
  
  // Test 1: Get All Settings
  try {
    console.log('📋 Testing GET /settings...');
    const res = await fetch(`${BASE_URL}/settings`, { headers });
    const data = await res.json();
    console.log(`Status: ${res.status}`);
    console.log('Response:', JSON.stringify(data, null, 2));
  } catch (error) {
    console.error('❌ GET /settings failed:', error.message);
  }
  
  // Test 2: Get Settings by Category
  try {
    console.log('\n📦 Testing GET /settings/general...');
    const res = await fetch(`${BASE_URL}/settings/general`, { headers });
    const data = await res.json();
    console.log(`Status: ${res.status}`);
    console.log('Response:', JSON.stringify(data, null, 2));
  } catch (error) {
    console.error('❌ GET /settings/general failed:', error.message);
  }
  
  // Test 3: Update Settings
  try {
    console.log('\n✏️  Testing PUT /settings/general...');
    const res = await fetch(`${BASE_URL}/settings/general`, {
      method: 'PUT',
      headers,
      body: JSON.stringify({
        data: {
          siteName: 'LUXPHONE - Updated',
          siteDescription: 'Best Smartphone Store in Vietnam',
          contactEmail: 'contact@luxphone.com',
          contactPhone: '+84 987 654 321'
        }
      })
    });
    const data = await res.json();
    console.log(`Status: ${res.status}`);
    console.log('Response:', JSON.stringify(data, null, 2));
  } catch (error) {
    console.error('❌ PUT /settings/general failed:', error.message);
  }
  
  // Test 4: Reset Settings
  try {
    console.log('\n🔄 Testing POST /settings/reset/general...');
    const res = await fetch(`${BASE_URL}/settings/reset/general`, {
      method: 'POST',
      headers
    });
    const data = await res.json();
    console.log(`Status: ${res.status}`);
    console.log('Response:', JSON.stringify(data, null, 2));
  } catch (error) {
    console.error('❌ POST /settings/reset/general failed:', error.message);
  }
  
  console.log('\n' + '='.repeat(60));
  console.log('✅ SETTINGS API TESTS COMPLETED');
  console.log('='.repeat(60));
}

testSettings();

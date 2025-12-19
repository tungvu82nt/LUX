/**
 * TEST COD & BANK TRANSFER PAYMENT METHODS
 */

const BASE_URL = 'http://localhost:3000/api/v1';
let authToken = null;

async function setup() {
  // Login
  const res = await fetch(`${BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: 'test@luxphone.com',
      password: 'Test123456'
    })
  });
  
  const data = await res.json();
  if (data.success) {
    authToken = data.data.token;
    console.log('✅ Logged in');
    return true;
  }
  return false;
}

async function testCODOrder() {
  console.log('\n🧪 TESTING COD PAYMENT METHOD');
  
  const productRes = await fetch(`${BASE_URL}/products?limit=1`);
  const products = await productRes.json();
  const productId = products.data[0].id;
  
  const orderPayload = {
    items: [{ productId, quantity: 1 }],
    shippingAddress: {
      fullName: 'Test COD',
      phone: '0123456789',
      addressLine1: '123 Test St',
      city: 'Ho Chi Minh',
      country: 'Vietnam'
    },
    paymentMethod: 'cod',
    shippingFee: 30000,
    discount: 0
  };
  
  const res = await fetch(`${BASE_URL}/orders`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${authToken}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(orderPayload)
  });
  
  const data = await res.json();
  console.log('Status:', res.status);
  console.log('Response:', JSON.stringify(data, null, 2));
}

async function testBankTransferOrder() {
  console.log('\n🧪 TESTING BANK TRANSFER PAYMENT METHOD');
  
  const productRes = await fetch(`${BASE_URL}/products?limit=1`);
  const products = await productRes.json();
  const productId = products.data[0].id;
  
   const orderPayload = {
    items: [{ productId, quantity: 1 }],
    shippingAddress: {
      fullName: 'Test Bank Transfer',
      phone: '0987654321',
      addressLine1: '456 Bank St',
      city: 'Hanoi',
      country: 'Vietnam'
    },
    paymentMethod: 'bank_transfer',
    bankTransferDetails: {
      transferNote: 'LUXPHONE TEST ORDER'
    },
    shippingFee: 30000,
    discount: 0
  };
  
  const res = await fetch(`${BASE_URL}/orders`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${authToken}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(orderPayload)
  });
  
  const data = await res.json();
  console.log('Status:', res.status);
  console.log('Response:', JSON.stringify(data, null, 2));
}

async function testGetBankInfo() {
  console.log('\n🧪 TESTING GET BANK INFO');
  
  const res = await fetch(`${BASE_URL}/payment-methods/bank-info`);
  const data = await res.json();
  
  console.log('Status:', res.status);
  console.log('Bank Info:', JSON.stringify(data, null, 2));
}

async function runTests() {
  console.log('='.repeat(60));
  console.log('💳 COD & BANK TRANSFER PAYMENT TEST');
  console.log('='.repeat(60));
  
  const setupOk = await setup();
  if (!setupOk) {
    console.error('Setup failed');
    return;
  }
  
  await testCODOrder();
  await testBankTransferOrder();
  await testGetBankInfo();
  
  console.log('\n' + '='.repeat(60));
  console.log('✅ ALL TESTS COMPLETED');
  console.log('='.repeat(60));
}

runTests();

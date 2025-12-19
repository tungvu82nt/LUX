/**
 * COMPREHENSIVE TEST: COD & BANK TRANSFER
 */

const BASE_URL = 'http://localhost:3000/api/v1';
let authToken = null;
let testProductId = null;
let codOrderId = null;
let bankTransferOrderId = null;

const log = {
  success: (msg) => console.log(`\x1b[32m✅ ${msg}\x1b[0m`),
  error: (msg) => console.log(`\x1b[31m❌ ${msg}\x1b[0m`),
  info: (msg) => console.log(`\x1b[36mℹ️  ${msg}\x1b[0m`),
  section: (msg) => console.log(`\n\x1b[34m${'='.repeat(60)}\n${msg}\n${'='.repeat(60)}\x1b[0m`),
  data: (label, data) => console.log(`\x1b[33m${label}:\x1b[0m\n`, JSON.stringify(data, null, 2)),
};

async function setup() {
  log.section('🔧 SETUP');
  
  // Login
  try {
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
      log.success(`Logged in as ${data.data.user.email}`);
    } else {
      throw new Error('Login failed');
    }
  } catch (error) {
    log.error(`Auth failed: ${error.message}`);
    return false;
  }
  
  // Get product
  try {
    const res = await fetch(`${BASE_URL}/products?limit=1`);
    const data = await res.json();
    if (data.success && data.data.length > 0) {
      testProductId = data.data[0].id;
      log.success(`Selected product: ${data.data[0].name}`);
    }
  } catch (error) {
    log.error(`Product fetch failed: ${error.message}`);
    return false;
  }
  
  return true;
}

async function testGetBankInfo() {
  log.section('💵 TEST: GET BANK INFO');
  
  try {
    const res = await fetch(`${BASE_URL}/payment-methods/bank-info`);
    const data = await res.json();
    
    log.info(`Status: ${res.status}`);
    if (data.success) {
      log.success('Bank info retrieved successfully');
      log.data('Bank Account Details', data.data);
    } else {
      log.error('Failed to get bank info');
    }
  } catch (error) {
    log.error(`Error: ${error.message}`);
  }
}

async function testCODOrder() {
  log.section('🚚 TEST: CREATE ORDER WITH COD');
  
  try {
    const payload = {
      items: [
        {
          productId: testProductId,
          quantity: 2
        }
      ],
      shippingAddress: {
        fullName: 'Test COD User',
        phone: '0123456789',
        addressLine1: '123 COD Street',
        city: 'Ho Chi Minh',
        country: 'Vietnam'
      },
      paymentMethod: 'cod',
      shippingFee: 30000,
      discount: 0,
      notes: 'Test COD payment method'
    };
    
    const res = await fetch(`${BASE_URL}/orders`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${authToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    });
    
    const data = await res.json();
    
    log.info(`Status: ${res.status}`);
    if (data.success) {
      codOrderId = data.data.id;
      log.success(`COD Order created!`);
      log.success(`Order Number: ${data.data.orderNumber}`);
      log.success(`Payment Method: ${data.data.paymentMethod || 'N/A'}`);
      log.success(`Total: ${data.data.total} VND`);
      
      if (data.data.paymentDetails) {
        log.data('Payment Details', data.data.paymentDetails);
      }
    } else {
      log.error(`Order creation failed: ${data.error?.message || 'Unknown error'}`);
    }
  } catch (error) {
    log.error(`Error: ${error.message}`);
  }
}

async function testBankTransferOrder() {
  log.section('🏦 TEST: CREATE ORDER WITH BANK TRANSFER');
  
  try {
    const payload = {
      items: [
        {
          productId: testProductId,
          quantity: 1
        }
      ],
      shippingAddress: {
        fullName: 'Test Bank Transfer User',
        phone: '0987654321',
        addressLine1: '456 Bank Street',
        city: 'Hanoi',
        country: 'Vietnam'
      },
      paymentMethod: 'bank_transfer',
      bankTransferDetails: {
        transferNote: 'LUXPHONE TEST ORDER 123'
      },
      shippingFee: 30000,
      discount: 50000,
      notes: 'Test Bank Transfer payment method'
    };
    
    const res = await fetch(`${BASE_URL}/orders`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${authToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    });
    
    const data = await res.json();
    
    log.info(`Status: ${res.status}`);
    if (data.success) {
      bankTransferOrderId = data.data.id;
      log.success(`Bank Transfer Order created!`);
      log.success(`Order Number: ${data.data.orderNumber}`);
      log.success(`Payment Method: ${data.data.paymentMethod || 'N/A'}`);
      log.success(`Total: ${data.data.total} VND`);
      
      if (data.data.paymentDetails) {
        log.data('Payment Details (with bank info)', data.data.paymentDetails);
      }
    } else {
      log.error(`Order creation failed: ${data.error?.message || 'Unknown error'}`);
    }
  } catch (error) {
    log.error(`Error: ${error.message}`);
  }
}

async function testStripeOrder() {
  log.section('💳 TEST: CREATE ORDER WITH STRIPE');
  
  try {
    const payload = {
      items: [
        {
          productId: testProductId,
          quantity: 1
        }
      ],
      shippingAddress: {
        fullName: 'Test Stripe User',
        phone: '0111222333',
        addressLine1: '789 Stripe Ave',
        city: 'Ho Chi Minh',
        country: 'Vietnam'
      },
      paymentMethod: 'stripe',
      shippingFee: 30000,
      discount: 0
    };
    
    const res = await fetch(`${BASE_URL}/orders`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${authToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    });
    
    const data = await res.json();
    
    log.info(`Status: ${res.status}`);
    if (data.success) {
      log.success(`Stripe Order created!`);
      log.success(`Order Number: ${data.data.orderNumber}`);
      log.success(`Payment Method: ${data.data.paymentMethod || 'N/A'}`);
      
      if (data.data.paymentDetails) {
        log.data('Payment Details', data.data.paymentDetails);
      }
    } else {
      log.error(`Order creation failed: ${data.error?.message || 'Unknown error'}`);
    }
  } catch (error) {
    log.error(`Error: ${error.message}`);
  }
}

async function testGetOrders() {
  log.section('📋 TEST: GET USER ORDERS');
  
  try {
    const res = await fetch(`${BASE_URL}/orders`, {
      headers: {
        'Authorization': `Bearer ${authToken}`
      }
    });
    
    const data = await res.json();
    
    log.info(`Status: ${res.status}`);
    if (data.success) {
      log.success(`Found ${data.data.length} orders`);
      
      // Show payment methods
      const paymentMethods = data.data.map(o => ({
        orderNumber: o.orderNumber,
        paymentMethod: o.paymentMethod || 'N/A',
        status: o.status,
        total: o.total
      }));
      
      log.data('Orders with Payment Methods', paymentMethods);
    } else {
      log.error('Failed to get orders');
    }
  } catch (error) {
    log.error(`Error: ${error.message}`);
  }
}

async function runTests() {
  console.log('\n' + '='.repeat(60));
  console.log('🧪 COD & BANK TRANSFER PAYMENT TEST SUITE');
  console.log('='.repeat(60));
  
  const startTime = Date.now();
  
  const setupOk = await setup();
  if (!setupOk) {
    log.error('Setup failed, aborting');
    return;
  }
  
  // Test bank info endpoint
  await testGetBankInfo();
  
  // Test COD order
  await testCODOrder();
  
  // Test Bank Transfer order
  await testBankTransferOrder();
  
  // Test Stripe order
  await testStripeOrder();
  
  // Get all orders to verify
  await testGetOrders();
  
  const duration = ((Date.now() - startTime) / 1000).toFixed(2);
  
  log.section(`✅ ALL TESTS COMPLETED in ${duration}s`);
  
  console.log('\n📊 SUMMARY:');
  console.log('  ✅ Bank Info API: TESTED');
  console.log('  ✅ COD Order: TESTED');
  console.log('  ✅ Bank Transfer Order: TESTED');
  console.log('  ✅ Stripe Order: TESTED');
  console.log('  ✅ Orders List: TESTED\n');
}

runTests();

/**
 * COMPREHENSIVE API TEST SUITE
 * Kiểm tra toàn bộ endpoints của LUXPHONE Backend
 */

const BASE_URL = 'http://localhost:3000/api/v1';
let authToken = null;
let testUserId = null;
let testProductId = null;
let testCategoryId = null;
let testOrderId = null;
let testAddressId = null;

// Colors for console
const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
};

const log = {
  success: (msg) => console.log(`${colors.green}✅ ${msg}${colors.reset}`),
  error: (msg) => console.log(`${colors.red}❌ ${msg}${colors.reset}`),
  info: (msg) => console.log(`${colors.cyan}ℹ️  ${msg}${colors.reset}`),
  section: (msg) => console.log(`\n${colors.blue}${'='.repeat(60)}\n${msg}\n${'='.repeat(60)}${colors.reset}`),
};

// ==================== AUTHENTICATION TESTS ====================
async function testAuth() {
  log.section('🔐 TESTING AUTHENTICATION APIs');
  
  // Test 1: Register
  try {
    log.info('Testing POST /auth/register...');
    const registerRes = await fetch(`${BASE_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: `test${Date.now()}@luxphone.com`,
        password: 'Test123456',
        firstName: 'API',
        lastName: 'Tester'
      })
    });
    const registerData = await registerRes.json();
    
    if (registerData.success) {
      authToken = registerData.data.token;
      testUserId = registerData.data.user.id;
      log.success(`Register successful - Token: ${authToken.substring(0, 20)}...`);
    } else {
      // Try login instead
      log.info('Register failed, trying login...');
      const loginRes = await fetch(`${BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: 'test@luxphone.com',
          password: 'Test123456'
        })
      });
      const loginData = await loginRes.json();
      if (loginData.success) {
        authToken = loginData.data.token;
        testUserId = loginData.data.user.id;
        log.success('Login successful');
      } else {
        throw new Error('Both register and login failed');
      }
    }
  } catch (error) {
    log.error(`Auth failed: ${error.message}`);
    return false;
  }
  
  // Test 2: Get Current User
  try {
    log.info('Testing GET /auth/me...');
    const meRes = await fetch(`${BASE_URL}/auth/me`, {
      headers: { 'Authorization': `Bearer ${authToken}` }
    });
    const meData = await meRes.json();
    if (meData.success) {
      log.success(`GET /auth/me - User: ${meData.data.email}`);
    } else {
      log.error('GET /auth/me failed');
    }
  } catch (error) {
    log.error(`GET /auth/me error: ${error.message}`);
  }
  
  return true;
}

// ==================== PRODUCTS TESTS ====================
async function testProducts() {
  log.section('📦 TESTING PRODUCTS APIs');
  
  // Test 1: Get All Products
  try {
    log.info('Testing GET /products...');
    const res = await fetch(`${BASE_URL}/products?page=1&limit=5`);
    const data = await res.json();
    if (data.success && data.data.length > 0) {
      testProductId = data.data[0].id;
      log.success(`GET /products - Found ${data.data.length} products`);
    } else {
      log.error('GET /products - No products found');
    }
  } catch (error) {
    log.error(`GET /products error: ${error.message}`);
  }
  
  // Test 2: Get Product Detail
  if (testProductId) {
    try {
      log.info('Testing GET /products/:slug...');
      const res = await fetch(`${BASE_URL}/products?limit=1`);
      const data = await res.json();
      if (data.data[0]) {
        const detailRes = await fetch(`${BASE_URL}/products/${data.data[0].slug}`);
        const detailData = await detailRes.json();
        if (detailData.success) {
          log.success(`GET /products/:slug - Product: ${detailData.data.name}`);
        }
      }
    } catch (error) {
      log.error(`GET /products/:slug error: ${error.message}`);
    }
  }
  
  // Test 3: Get Featured Products
  try {
    log.info('Testing GET /products/featured...');
    const res = await fetch(`${BASE_URL}/products?featured=true&limit=5`);
    const data = await res.json();
    if (data.success) {
      log.success(`GET /products/featured - Found ${data.data.length} featured products`);
    }
  } catch (error) {
    log.error(`GET /products/featured error: ${error.message}`);
  }
}

// ==================== CATEGORIES TESTS ====================
async function testCategories() {
  log.section('🏷️  TESTING CATEGORIES APIs');
  
  try {
    log.info('Testing GET /categories...');
    const res = await fetch(`${BASE_URL}/categories`);
    const data = await res.json();
    if (data.success && data.data.length > 0) {
      testCategoryId = data.data[0].id;
      log.success(`GET /categories - Found ${data.data.length} categories`);
    }
  } catch (error) {
    log.error(`GET /categories error: ${error.message}`);
  }
}

// ==================== CART TESTS ====================
async function testCart() {
  log.section('🛒 TESTING CART APIs');
  
  if (!authToken) {
    log.error('Skipping cart tests - No auth token');
    return;
  }
  
  // Test 1: Get Cart
  try {
    log.info('Testing GET /cart...');
    const res = await fetch(`${BASE_URL}/cart`, {
      headers: { 'Authorization': `Bearer ${authToken}` }
    });
    const data = await res.json();
    if (data.success) {
      log.success(`GET /cart - ${data.data.itemsCount} items, Total: ${data.data.totalAmount}`);
    } else {
      log.error(`GET /cart failed: ${data.message}`);
    }
  } catch (error) {
    log.error(`GET /cart error: ${error.message}`);
  }
  
  // Test 2: Add to Cart
  if (testProductId) {
    try {
      log.info('Testing POST /cart...');
      const res = await fetch(`${BASE_URL}/cart`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${authToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          productId: testProductId,
          quantity: 1
        })
      });
      const data = await res.json();
      if (data.success) {
        log.success('POST /cart - Item added successfully');
      } else {
        log.error(`POST /cart failed: ${data.message}`);
      }
    } catch (error) {
      log.error(`POST /cart error: ${error.message}`);
    }
  }
  
  // Test 3: Clear Cart
  try {
    log.info('Testing DELETE /cart...');
    const res = await fetch(`${BASE_URL}/cart`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${authToken}` }
    });
    const data = await res.json();
    if (data.success) {
      log.success('DELETE /cart - Cart cleared');
    }
  } catch (error) {
    log.error(`DELETE /cart error: ${error.message}`);
  }
}

// ==================== WISHLIST TESTS ====================
async function testWishlist() {
  log.section('❤️  TESTING WISHLIST APIs');
  
  if (!authToken) {
    log.error('Skipping wishlist tests - No auth token');
    return;
  }
  
  try {
    log.info('Testing GET /wishlist...');
    const res = await fetch(`${BASE_URL}/wishlist`, {
      headers: { 'Authorization': `Bearer ${authToken}` }
    });
    const data = await res.json();
    if (data.success) {
      log.success(`GET /wishlist - ${data.count} items`);
    }
  } catch (error) {
    log.error(`GET /wishlist error: ${error.message}`);
  }
}

// ==================== ORDERS TESTS ====================
async function testOrders() {
  log.section('📋 TESTING ORDERS APIs');
  
  if (!authToken) {
    log.error('Skipping orders tests - No auth token');
    return;
  }
  
  try {
    log.info('Testing GET /orders...');
    const res = await fetch(`${BASE_URL}/orders`, {
      headers: { 'Authorization': `Bearer ${authToken}` }
    });
    const data = await res.json();
    if (data.success) {
      log.success(`GET /orders - Found ${data.data.length} orders`);
      if (data.data.length > 0) {
        testOrderId = data.data[0].id;
      }
    }
  } catch (error) {
    log.error(`GET /orders error: ${error.message}`);
  }
}

// ==================== ADDRESSES TESTS ====================
async function testAddresses() {
  log.section('📍 TESTING ADDRESSES APIs');
  
  if (!authToken) {
    log.error('Skipping addresses tests - No auth token');
    return;
  }
  
  try {
    log.info('Testing GET /addresses...');
    const res = await fetch(`${BASE_URL}/addresses`, {
      headers: { 'Authorization': `Bearer ${authToken}` }
    });
    const data = await res.json();
    if (data.success) {
      log.success(`GET /addresses - Found ${data.data.length} addresses`);
    }
  } catch (error) {
    log.error(`GET /addresses error: ${error.message}`);
  }
}

// ==================== REVIEWS TESTS ====================
async function testReviews() {
  log.section('⭐ TESTING REVIEWS APIs');
  
  if (!testProductId) {
    log.error('Skipping reviews tests - No product ID');
    return;
  }
  
  try {
    log.info(`Testing GET /reviews/products/${testProductId}/reviews...`);
    const res = await fetch(`${BASE_URL}/reviews/products/${testProductId}/reviews`);
    const data = await res.json();
    if (data.success) {
      log.success(`GET /reviews - Found ${data.data?.reviews?.length || 0} reviews`);
    }
  } catch (error) {
    log.error(`GET /reviews error: ${error.message}`);
  }
}

// ==================== USERS TESTS ====================
async function testUsers() {
  log.section('👤 TESTING USERS APIs');
  
  if (!authToken) {
    log.error('Skipping users tests - No auth token');
    return;
  }
  
  try {
    log.info('Testing GET /users/me...');
    const res = await fetch(`${BASE_URL}/users/me`, {
      headers: { 'Authorization': `Bearer ${authToken}` }
    });
    const data = await res.json();
    if (data.success) {
      log.success(`GET /users/me - User: ${data.data.email}`);
    }
  } catch (error) {
    log.error(`GET /users/me error: ${error.message}`);
  }
}

// ==================== HEALTH CHECK ====================
async function testHealth() {
  log.section('🏥 TESTING HEALTH CHECK');
  
  try {
    log.info('Testing GET /health...');
    const res = await fetch(`${BASE_URL}/health`);
    const data = await res.json();
    if (data.success) {
      log.success(`GET /health - Server is healthy at ${data.timestamp}`);
    }
  } catch (error) {
    log.error(`GET /health error: ${error.message}`);
  }
}

// ==================== MAIN TEST RUNNER ====================
async function runAllTests() {
  console.log('\n' + '='.repeat(60));
  console.log('🧪 LUXPHONE API COMPREHENSIVE TEST SUITE');
  console.log('='.repeat(60) + '\n');
  
  const startTime = Date.now();
  
  try {
    await testHealth();
    await testAuth();
    await testProducts();
    await testCategories();
    await testCart();
    await testWishlist();
    await testOrders();
    await testAddresses();
    await testReviews();
    await testUsers();
    
    const endTime = Date.now();
    const duration = ((endTime - startTime) / 1000).toFixed(2);
    
    log.section(`✅ ALL TESTS COMPLETED in ${duration}s`);
  } catch (error) {
    log.error(`Test suite failed: ${error.message}`);
    console.error(error);
  }
}

// Run tests
runAllTests();

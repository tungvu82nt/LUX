/**
 * Test Cart API với authenticated request
 * Run: node test-cart-api.js
 */

// Bước 1: Register user mới hoặc login
const testAuth = async () => {
  console.log('🔐 Testing Authentication...');
  
  // Thử login trước
  let response = await fetch('http://localhost:3000/api/v1/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: 'test@luxphone.com',
      password: 'Test123456'
    })
  });
  
  let data = await response.json();
  
  // Nếu login fail, thử register
  if (!data.success) {
    console.log('   Login failed, trying to register...');
    response = await fetch('http://localhost:3000/api/v1/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'test@luxphone.com',
        password: 'Test123456',
        firstName: 'Test',
        lastName: 'User'
      })
    });
    
    data = await response.json();
  }
  
  if (!data.success) {
    console.error('❌ Auth failed:', data);
    return null;
  }
  
  console.log('✅ Auth successful');
  console.log('   User:', data.data.user.email);
  return data.data.token;
};

// Bước 2: Test GET /api/v1/cart
const testGetCart = async (token) => {
  console.log('\n📦 Testing GET /api/v1/cart...');
  const response = await fetch('http://localhost:3000/api/v1/cart', {
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    }
  });
  
  const data = await response.json();
  console.log('   Status:', response.status);
  console.log('   Response:', JSON.stringify(data, null, 2));
  return data;
};

// Bước 3: Test POST /api/v1/cart (Thêm sản phẩm)
const testAddToCart = async (token, productId) => {
  console.log('\n➕ Testing POST /api/v1/cart...');
  const response = await fetch('http://localhost:3000/api/v1/cart', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      productId: productId,
      quantity: 2
    })
  });
  
  const data = await response.json();
  console.log('   Status:', response.status);
  console.log('   Response:', JSON.stringify(data, null, 2));
  return data;
};

// Bước 4: Lấy danh sách sản phẩm để test
const getFirstProduct = async () => {
  console.log('\n🛍️  Getting a product for testing...');
  const response = await fetch('http://localhost:3000/api/v1/products?limit=1');
  const data = await response.json();
  
  if (data.data && data.data.length > 0) {
    const product = data.data[0];
    console.log('   Product:', product.name, '(ID:', product.id, ')');
    return product.id;
  }
  
  console.error('❌ No products found');
  return null;
};

// Main test runner
const runTests = async () => {
  console.log('='.repeat(60));
  console.log('🧪 CART API INTEGRATION TESTS');
  console.log('='.repeat(60));
  
  try {
    // 1. Login
    const token = await testAuth();
    if (!token) {
      console.error('\n❌ Cannot proceed without token');
      return;
    }
    
    // 2. Get empty cart
    await testGetCart(token);
    
    // 3. Get a product
    const productId = await getFirstProduct();
    if (!productId) {
      console.error('\n❌ Cannot test add-to-cart without a product');
      return;
    }
    
    // 4. Add to cart
    await testAddToCart(token, productId);
    
    // 5. Get cart again to verify
    await testGetCart(token);
    
    console.log('\n' + '='.repeat(60));
    console.log('✅ ALL TESTS COMPLETED');
    console.log('='.repeat(60));
    
  } catch (error) {
    console.error('\n❌ TEST FAILED:', error.message);
    console.error('Stack:', error.stack);
  }
};

// Run tests
runTests();

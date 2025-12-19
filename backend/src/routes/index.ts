import { Router } from 'express';
import authRoutes from './auth.routes.js';
import categoriesRoutes from './categories.js';
import productsRoutes from './products.js';
import ordersRoutes from './orders.js';
import addressesRoutes from './addresses.js';
import wishlistRoutes from './wishlist.js';
import usersRoutes from './users.js';
import uploadRoutes from './uploadRoutes.js';
import paymentRoutes from './payment.js';
import reviewsRoutes from './reviews.js';
import cartRoutes from './cartRoutes.js';
import statsRoutes from './stats.js';
import settingsRoutes from './settings.js';
import paymentMethodsRoutes from './paymentMethods.js';

const router = Router();

// Health check endpoint
router.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'Server is healthy',
    timestamp: new Date().toISOString(),
  });
});

// API info endpoint
router.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Welcome to DIOR Clone API',
    version: '1.0.0',
    endpoints: {
      health: 'GET /api/v1/health',
      auth: {
        register: 'POST /api/v1/auth/register',
        login: 'POST /api/v1/auth/login',
        me: 'GET /api/v1/auth/me',
        logout: 'POST /api/v1/auth/logout',
      },
      categories: {
        list: 'GET /api/v1/categories',
        single: 'GET /api/v1/categories/:slug',
      },
      products: {
        list: 'GET /api/v1/products',
        featured: 'GET /api/v1/products/featured',
        single: 'GET /api/v1/products/:slug',
        create: 'POST /api/v1/products (Admin)',
        update: 'PUT /api/v1/products/:id (Admin)',
        delete: 'DELETE /api/v1/products/:id (Admin)',
      },
      orders: {
        list: 'GET /api/v1/orders',
        single: 'GET /api/v1/orders/:id',
        create: 'POST /api/v1/orders',
        updateStatus: 'PUT /api/v1/orders/:id/status (Admin)',
        track: 'GET /api/v1/orders/track/:id (Public)',
      },
      addresses: {
        list: 'GET /api/v1/addresses',
        single: 'GET /api/v1/addresses/:id',
        create: 'POST /api/v1/addresses',
        update: 'PUT /api/v1/addresses/:id',
        delete: 'DELETE /api/v1/addresses/:id',
      },
      wishlist: {
        list: 'GET /api/v1/wishlist',
        add: 'POST /api/v1/wishlist',
        remove: 'DELETE /api/v1/wishlist/:productId',
        check: 'GET /api/v1/wishlist/check/:productId',
        clear: 'DELETE /api/v1/wishlist',
      },
      users: {
        getProfile: 'GET /api/v1/users/me',
        updateProfile: 'PUT /api/v1/users/me',
        changePassword: 'PUT /api/v1/users/me/password',
        list: 'GET /api/v1/users (Admin)',
        getById: 'GET /api/v1/users/:id (Admin)',
      },
      upload: {
        single: 'POST /api/v1/upload/image',
        multiple: 'POST /api/v1/upload/images',
      },
      payment: {
        checkout: 'POST /api/v1/payment/checkout',
        status: 'GET /api/v1/payment/status/:orderId',
        webhook: 'POST /api/v1/payment/webhook',
      },
      reviews: {
        create: 'POST /api/v1/reviews (Authenticated)',
        productReviews: 'GET /api/v1/products/:productId/reviews',
        getById: 'GET /api/v1/reviews/:id',
        update: 'PUT /api/v1/reviews/:id (Owner or Admin)',
        delete: 'DELETE /api/v1/reviews/:id (Owner or Admin)',
        getAll: 'GET /api/v1/reviews (Admin)',
      },
      cart: {
        get: 'GET /api/v1/cart (Authenticated)',
        add: 'POST /api/v1/cart (Authenticated)',
        update: 'PUT /api/v1/cart (Authenticated)',
        removeItem: 'DELETE /api/v1/cart/:productId (Authenticated)',
        clear: 'DELETE /api/v1/cart (Authenticated)',
      },
    },
  });
});

// Mount routes
router.use('/auth', authRoutes);
router.use('/categories', categoriesRoutes);
router.use('/products', productsRoutes);
router.use('/orders', ordersRoutes);
router.use('/addresses', addressesRoutes);
router.use('/wishlist', wishlistRoutes);
router.use('/users', usersRoutes);
router.use('/upload', uploadRoutes);
router.use('/payment', paymentRoutes);
router.use('/reviews', reviewsRoutes);
router.use('/cart', cartRoutes);
router.use('/stats', statsRoutes);
router.use('/settings', settingsRoutes);
router.use('/payment-methods', paymentMethodsRoutes);

export default router;


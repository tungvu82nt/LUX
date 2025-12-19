/**
 * Middleware Barrel Export
 * Consolidates all middleware exports for cleaner imports
 */

// Authentication middlewares
export { authenticate, requireAdmin, optionalAuth } from './authMiddleware.js';

// Error handling
export { errorHandler, notFoundHandler, type ApiError } from './errorHandler.js';

// Rate limiting
export { apiLimiter, authLimiter, passwordChangeLimiter } from './rateLimiter.js';

// File upload
export { default as upload } from './upload.js';

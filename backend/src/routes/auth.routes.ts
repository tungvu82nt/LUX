import { Router } from 'express';
import { register, login, getMe, logout } from '../controllers/authController.js';
import { authenticate } from '../middlewares/authMiddleware.js';
import { authLimiter } from '../middlewares/rateLimiter.js';
import passport from '../config/passport.js';

const router = Router();

/**
 * @swagger
 * /api/v1/auth/register: 
 *   post: 
 *     summary: Register a new user account
 *     tags: [Auth]
 *     requestBody: 
 *       required: true
 *       content: 
 *         application/json: 
 *           schema: 
 *             type: object
 *             properties: 
 *               firstName:
 *                 type: string
 *                 minLength: 1
 *                 maxLength: 100
 *                 description: First name
 *               lastName:
 *                 type: string
 *                 minLength: 1
 *                 maxLength: 100
 *                 description: Last name
 *               email:
 *                 type: string
 *                 format: email
 *                 description: User email
 *               password:
 *                 type: string
 *                 minLength: 8
 *                 description: Password (must contain at least one uppercase letter, one lowercase letter, and one number)
 *             required: ["firstName", "lastName", "email", "password"]
 *             example: 
 *               firstName: "John"
 *               lastName: "Doe"
 *               email: "john.doe@example.com"
 *               password: "Password123"
 *     responses: 
 *       201: 
 *         description: User registered successfully
 *         content: 
 *           application/json: 
 *             schema: 
 *               type: object
 *               properties: 
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 data:
 *                   $ref: '#/components/schemas/User'
 *                 token:
 *                   type: string
 *                   description: JWT access token
 *       400: 
 *         description: Validation error or email already exists
 *       500: 
 *         description: Failed to register user
 */
router.post('/register', authLimiter, register);

/**
 * @swagger
 * /api/v1/auth/login: 
 *   post: 
 *     summary: Login with email and password
 *     tags: [Auth]
 *     requestBody: 
 *       required: true
 *       content: 
 *         application/json: 
 *           schema: 
 *             type: object
 *             properties: 
 *               email:
 *                 type: string
 *                 format: email
 *                 description: User email
 *               password:
 *                 type: string
 *                 description: User password
 *             required: ["email", "password"]
 *             example: 
 *               email: "john.doe@example.com"
 *               password: "Password123"
 *     responses: 
 *       200: 
 *         description: Login successful
 *         content: 
 *           application/json: 
 *             schema: 
 *               type: object
 *               properties: 
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 data:
 *                   $ref: '#/components/schemas/User'
 *                 token:
 *                   type: string
 *                   description: JWT access token
 *       400: 
 *         description: Invalid credentials
 *       500: 
 *         description: Failed to login
 */
router.post('/login', authLimiter, login);

/**
 * @swagger
 * /api/v1/auth/me: 
 *   get: 
 *     summary: Get current authenticated user profile
 *     tags: [Auth]
 *     security: 
 *       - bearerAuth: []
 *     responses: 
 *       200: 
 *         description: User profile retrieved successfully
 *         content: 
 *           application/json: 
 *             schema: 
 *               type: object
 *               properties: 
 *                 success:
 *                   type: boolean
 *                 data:
 *                   $ref: '#/components/schemas/User'
 *       401: 
 *         description: Unauthorized - Invalid or expired token
 *       404: 
 *         description: User not found
 *       500: 
 *         description: Failed to fetch user profile
 */
router.get('/me', authenticate, getMe);

/**
 * @swagger
 * /api/v1/auth/logout: 
 *   post: 
 *     summary: Logout user (client-side token removal)
 *     tags: [Auth]
 *     security: 
 *       - bearerAuth: []
 *     responses: 
 *       200: 
 *         description: Logout successful
 *         content: 
 *           application/json: 
 *             schema: 
 *               type: object
 *               properties: 
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                   description: Client should remove token from storage
 *       401: 
 *         description: Unauthorized - Invalid or expired token
 *       500: 
 *         description: Failed to logout
 */
router.post('/logout', authenticate, logout);

/**
 * @swagger
 * /api/v1/auth/google:
 *   get:
 *     summary: Initiate Google OAuth login flow
 *     tags: [Auth]
 *     responses:
 *       302: 
 *         description: Redirect to Google OAuth page
 *       500: 
 *         description: Failed to initiate Google OAuth flow
 */
router.get('/google', authLimiter, passport.authenticate('google', {
  scope: ['profile', 'email'],
}));

/**
 * @swagger
 * /api/v1/auth/google/callback:
 *   get:
 *     summary: Handle Google OAuth callback
 *     tags: [Auth]
 *     responses:
 *       302: 
 *         description: Redirect to frontend with JWT token
 *       401: 
 *         description: Google authentication failed
 *       500: 
 *         description: Failed to handle Google OAuth callback
 */
const clientUrl = process.env.CLIENT_URL || 'http://localhost:8080';

router.get('/google/callback', passport.authenticate('google', {
  failureRedirect: `${clientUrl}/login`,
  session: false,
}), (req, res) => {
  // If authentication succeeded, send the token to the frontend
  const user = (req as any).user;
  const token = user?.token;

  if (!token) {
    return res.redirect(`${clientUrl}/login?error=auth_failed`);
  }
  
  res.redirect(`${clientUrl}/?token=${token}`);
});

export default router;

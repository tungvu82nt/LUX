import { Request, Response, NextFunction } from 'express';
import { registerUser, loginUser, getUserById } from '../services/authService.js';
import { registerSchema, loginSchema } from '../utils/validators.js';
import { isZodError, errorMessageIs, formatZodErrors } from '../utils/errorUtils.js';

/**
 * POST /api/v1/auth/register
 * Register a new user account
 */
export async function register(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    // Validate input
    const validatedData = registerSchema.parse(req.body);

    // Register user
    const result = await registerUser(validatedData);

    res.status(201).json({
      success: true,
      message: 'Registration successful',
      data: result,
    });
  } catch (error: unknown) {
    if (isZodError(error)) {
      res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Invalid input data',
          details: formatZodErrors(error),
        },
      });
      return;
    }

    if (errorMessageIs(error, 'EMAIL_EXISTS')) {
      res.status(409).json({
        success: false,
        error: {
          code: 'EMAIL_EXISTS',
          message: 'An account with this email already exists',
        },
      });
      return;
    }

    next(error);
  }
}

/**
 * POST /api/v1/auth/login
 * Login with email and password
 */
export async function login(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    // Validate input
    const validatedData = loginSchema.parse(req.body);

    // Login user
    const result = await loginUser(validatedData);

    res.json({
      success: true,
      message: 'Login successful',
      data: result,
    });
  } catch (error: unknown) {
    if (isZodError(error)) {
      res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Invalid input data',
          details: formatZodErrors(error),
        },
      });
      return;
    }

    if (errorMessageIs(error, 'INVALID_CREDENTIALS')) {
      res.status(401).json({
        success: false,
        error: {
          code: 'INVALID_CREDENTIALS',
          message: 'Invalid email or password',
        },
      });
      return;
    }

    if (errorMessageIs(error, 'USER_INACTIVE')) {
      res.status(403).json({
        success: false,
        error: {
          code: 'USER_INACTIVE',
          message: 'Your account has been deactivated',
        },
      });
      return;
    }

    next(error);
  }
}

/**
 * GET /api/v1/auth/me
 * Get current user profile
 * Requires authentication
 */
export async function getMe(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) {
      res.status(401).json({
        success: false,
        error: {
          code: 'UNAUTHORIZED',
          message: 'Authentication required',
        },
      });
      return;
    }

    const user = await getUserById(req.user.userId);

    if (!user) {
      res.status(404).json({
        success: false,
        error: {
          code: 'USER_NOT_FOUND',
          message: 'User not found',
        },
      });
      return;
    }

    res.json({
      success: true,
      data: user,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * POST /api/v1/auth/logout
 * Logout (client-side token removal, this is just for API consistency)
 */
export async function logout(req: Request, res: Response): Promise<void> {
  // JWT is stateless, so logout is handled client-side
  // This endpoint is for API consistency and future token blacklisting
  res.json({
    success: true,
    message: 'Logged out successfully',
  });
}

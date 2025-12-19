import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import config from '../config/index.js';
import { db } from '../db/index.js';
import { users } from '../db/schema.js';
import { eq } from 'drizzle-orm';

export interface RegisterInput {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phone?: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface JWTPayload {
  userId: string;  // UUID string
  email: string;
  role: string;
}

export interface AuthResult {
  user: {
    id: string;
    email: string;
    firstName: string | null;
    lastName: string | null;
    role: string;
  };
  token: string;
}

const SALT_ROUNDS = 12;

/**
 * Hash a password using bcrypt
 */
export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, SALT_ROUNDS);
}

/**
 * Verify a password against a hash
 */
export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

/**
 * Generate a JWT token
 */
export function generateToken(payload: JWTPayload): string {
  // Ensure jwtSecret is not null or undefined
  const secret = config.jwtSecret;
  if (!secret) {
    throw new Error('JWT secret is not configured');
  }
  
  // Fix for jsonwebtoken type definition issue
  const options: any = {
    expiresIn: config.jwtExpiresIn,
  };
  return jwt.sign(payload, secret, options);
}

/**
 * Verify and decode a JWT token
 */
export function verifyToken(token: string): JWTPayload {
  // Ensure jwtSecret is not null or undefined
  const secret = config.jwtSecret;
  if (!secret) {
    throw new Error('JWT secret is not configured');
  }
  
  return jwt.verify(token, secret) as JWTPayload;
}

/**
 * Register a new user
 */
export async function registerUser(input: RegisterInput): Promise<AuthResult> {
  // Check if email already exists
  const existingUser = await db
    .select()
    .from(users)
    .where(eq(users.email, input.email.toLowerCase()))
    .limit(1);

  if (existingUser.length > 0) {
    throw new Error('EMAIL_EXISTS');
  }

  // Hash password
  const hashedPassword = await hashPassword(input.password);

  // Insert user - using correct schema fields
  const [newUser] = await db
    .insert(users)
    .values({
      email: input.email.toLowerCase(),
      password: hashedPassword,  // Schema uses 'password' not 'passwordHash'
      firstName: input.firstName,
      lastName: input.lastName,
      phone: input.phone || null,
      role: 'customer',
      isActive: true,  // Schema uses 'isActive' not 'status'
    })
    .returning();

  // Generate token
  const token = generateToken({
    userId: newUser.id,
    email: newUser.email,
    role: newUser.role,
  });

  return {
    user: {
      id: newUser.id,
      email: newUser.email,
      firstName: newUser.firstName,
      lastName: newUser.lastName,
      role: newUser.role,
    },
    token,
  };
}

/**
 * Login a user
 */
export async function loginUser(input: LoginInput): Promise<AuthResult> {
  // Find user by email
  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.email, input.email.toLowerCase()))
    .limit(1);

  if (!user) {
    throw new Error('INVALID_CREDENTIALS');
  }

  // Check if user is active
  if (!user.isActive) {
    throw new Error('USER_INACTIVE');
  }

  // Verify password - using correct schema field 'password'
  const isValid = await verifyPassword(input.password, user.password);
  if (!isValid) {
    throw new Error('INVALID_CREDENTIALS');
  }

  // Generate token
  const token = generateToken({
    userId: user.id,
    email: user.email,
    role: user.role,
  });

  return {
    user: {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      role: user.role,
    },
    token,
  };
}

/**
 * Get user by ID
 */
export async function getUserById(userId: string) {
  const [user] = await db
    .select({
      id: users.id,
      email: users.email,
      firstName: users.firstName,
      lastName: users.lastName,
      phone: users.phone,
      role: users.role,
      isActive: users.isActive,
      createdAt: users.createdAt,
    })
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);

  return user || null;
}

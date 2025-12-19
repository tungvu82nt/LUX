import { describe, it, expect, jest, beforeEach } from '@jest/globals';
import * as AuthService from './authService.js';

const mockUser = {
  id: 'test-user-id',
  email: 'test@example.com',
  firstName: 'Test',
  lastName: 'User',
  password: 'hashed-password',
  role: 'customer',
  isActive: true,
  createdAt: new Date(),
};

// Mock bcrypt
const mockBcryptHash = jest.fn().mockResolvedValue('hashed-password');
const mockBcryptCompare = jest.fn().mockResolvedValue(true);

// Mock jwt
const mockJwtSign = jest.fn().mockReturnValue('mock-jwt-token');
const mockJwtVerify = jest.fn().mockReturnValue({
  userId: 'test-user-id',
  email: 'test@example.com',
  role: 'customer',
});

// Mock database
const mockDbSelect = jest.fn();
const mockDbInsert = jest.fn();

// Setup all mocks
beforeAll(() => {
  jest.mock('bcryptjs', () => ({
    hash: mockBcryptHash,
    compare: mockBcryptCompare,
  }));

  jest.mock('jsonwebtoken', () => ({
    sign: mockJwtSign,
    verify: mockJwtVerify,
  }));

  jest.mock('../db/index.js', () => ({
    db: {
      select: mockDbSelect,
      insert: mockDbInsert,
    },
  }));

  jest.mock('../config/index.js', () => ({
    jwtSecret: 'mock-jwt-secret',
    jwtExpiresIn: '7d',
  }));
});

describe('AuthService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    
    // Set up default mocks
    mockBcryptHash.mockResolvedValue('hashed-password');
    mockBcryptCompare.mockResolvedValue(true);
    mockJwtSign.mockReturnValue('mock-jwt-token');
    mockJwtVerify.mockReturnValue({
      userId: 'test-user-id',
      email: 'test@example.com',
      role: 'customer',
    });
  });

  describe('hashPassword', () => {
    it('should hash a password using bcrypt', async () => {
      // Arrange
      const password = 'test-password';

      // Act
      const result = await AuthService.hashPassword(password);

      // Assert
      expect(mockBcryptHash).toHaveBeenCalledWith(password, 12);
      expect(result).toBe('hashed-password');
    });
  });

  describe('verifyPassword', () => {
    it('should verify a password against a hash', async () => {
      // Arrange
      const password = 'test-password';
      const hash = 'hashed-password';

      // Act
      const result = await AuthService.verifyPassword(password, hash);

      // Assert
      expect(mockBcryptCompare).toHaveBeenCalledWith(password, hash);
      expect(result).toBe(true);
    });

    it('should return false for invalid password', async () => {
      // Arrange
      const password = 'wrong-password';
      const hash = 'hashed-password';
      mockBcryptCompare.mockResolvedValue(false);

      // Act
      const result = await AuthService.verifyPassword(password, hash);

      // Assert
      expect(mockBcryptCompare).toHaveBeenCalledWith(password, hash);
      expect(result).toBe(false);
    });
  });

  describe('generateToken', () => {
    it('should generate a JWT token with correct payload', () => {
      // Arrange
      const payload = {
        userId: 'test-user-id',
        email: 'test@example.com',
        role: 'customer',
      };

      // Act
      const token = AuthService.generateToken(payload);

      // Assert
      expect(mockJwtSign).toHaveBeenCalledWith(payload, 'mock-jwt-secret', {
        expiresIn: '7d',
      });
      expect(token).toBe('mock-jwt-token');
    });

    it('should throw an error if JWT secret is not configured', () => {
      // Arrange
      const payload = {
        userId: 'test-user-id',
        email: 'test@example.com',
        role: 'customer',
      };
      
      // Temporarily mock the config without jwtSecret
      jest.doMock('../config/index.js', () => ({
        jwtSecret: null,
        jwtExpiresIn: '7d',
      }));
      
      // Re-require the auth service with the modified config
      const authService = require('./authService.js');

      // Act & Assert
      expect(() => authService.generateToken(payload)).toThrow('JWT secret is not configured');
    });
  });

  describe('verifyToken', () => {
    it('should verify and decode a JWT token', () => {
      // Arrange
      const token = 'mock-jwt-token';

      // Act
      const result = AuthService.verifyToken(token);

      // Assert
      expect(mockJwtVerify).toHaveBeenCalledWith(token, 'mock-jwt-secret');
      expect(result).toEqual({
        userId: 'test-user-id',
        email: 'test@example.com',
        role: 'customer',
      });
    });

    it('should throw an error if JWT secret is not configured', () => {
      // Arrange
      const token = 'mock-jwt-token';
      
      // Temporarily mock the config without jwtSecret
      jest.doMock('../config/index.js', () => ({
        jwtSecret: null,
        jwtExpiresIn: '7d',
      }));
      
      // Re-require the auth service with the modified config
      const authService = require('./authService.js');

      // Act & Assert
      expect(() => authService.verifyToken(token)).toThrow('JWT secret is not configured');
    });
  });

  describe('registerUser', () => {
    it('should register a new user successfully', async () => {
      // Arrange
      const registerData = {
        email: 'test@example.com',
        password: 'test-password',
        firstName: 'Test',
        lastName: 'User',
      };

      // Mock database select to return empty array (no existing user)
      const mockQueryBuilder = {
        from: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        limit: jest.fn().mockResolvedValue([]),
      };
      mockDbSelect.mockReturnValue(mockQueryBuilder);
      
      // Mock database insert
      const mockInsertQueryBuilder = {
        values: jest.fn().mockReturnThis(),
        returning: jest.fn().mockResolvedValue([mockUser]),
      };
      mockDbInsert.mockReturnValue(mockInsertQueryBuilder);

      // Act
      const result = await AuthService.registerUser(registerData);

      // Assert
      expect(result).toEqual({
        user: {
          id: 'test-user-id',
          email: 'test@example.com',
          firstName: 'Test',
          lastName: 'User',
          role: 'customer',
        },
        token: 'mock-jwt-token',
      });
      expect(mockBcryptHash).toHaveBeenCalledWith('test-password', 12);
      expect(mockJwtSign).toHaveBeenCalled();
    });

    it('should throw an error if email already exists', async () => {
      // Arrange
      const registerData = {
        email: 'test@example.com',
        password: 'test-password',
        firstName: 'Test',
        lastName: 'User',
      };

      // Mock database select to return existing user
      const mockQueryBuilder = {
        from: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        limit: jest.fn().mockResolvedValue([mockUser]),
      };
      mockDbSelect.mockReturnValue(mockQueryBuilder);

      // Act & Assert
      await expect(AuthService.registerUser(registerData)).rejects.toThrow('EMAIL_EXISTS');
    });
  });

  describe('loginUser', () => {
    it('should login a user successfully', async () => {
      // Arrange
      const loginData = {
        email: 'test@example.com',
        password: 'test-password',
      };

      // Mock database select to return existing user
      const mockQueryBuilder = {
        from: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        limit: jest.fn().mockResolvedValue([mockUser]),
      };
      mockDbSelect.mockReturnValue(mockQueryBuilder);

      // Act
      const result = await AuthService.loginUser(loginData);

      // Assert
      expect(result).toEqual({
        user: {
          id: 'test-user-id',
          email: 'test@example.com',
          firstName: 'Test',
          lastName: 'User',
          role: 'customer',
        },
        token: 'mock-jwt-token',
      });
      expect(mockBcryptCompare).toHaveBeenCalledWith('test-password', 'hashed-password');
      expect(mockJwtSign).toHaveBeenCalled();
    });

    it('should throw an error if user not found', async () => {
      // Arrange
      const loginData = {
        email: 'not-found@example.com',
        password: 'test-password',
      };

      // Mock database select to return empty array (user not found)
      const mockQueryBuilder = {
        from: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        limit: jest.fn().mockResolvedValue([]),
      };
      mockDbSelect.mockReturnValue(mockQueryBuilder);

      // Act & Assert
      await expect(AuthService.loginUser(loginData)).rejects.toThrow('INVALID_CREDENTIALS');
    });

    it('should throw an error if user is inactive', async () => {
      // Arrange
      const loginData = {
        email: 'test@example.com',
        password: 'test-password',
      };

      // Mock database select to return inactive user
      const inactiveUser = { ...mockUser, isActive: false };
      const mockQueryBuilder = {
        from: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        limit: jest.fn().mockResolvedValue([inactiveUser]),
      };
      mockDbSelect.mockReturnValue(mockQueryBuilder);

      // Act & Assert
      await expect(AuthService.loginUser(loginData)).rejects.toThrow('USER_INACTIVE');
    });

    it('should throw an error if password is invalid', async () => {
      // Arrange
      const loginData = {
        email: 'test@example.com',
        password: 'wrong-password',
      };

      // Mock database select to return existing user
      const mockQueryBuilder = {
        from: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        limit: jest.fn().mockResolvedValue([mockUser]),
      };
      mockDbSelect.mockReturnValue(mockQueryBuilder);

      // Mock bcrypt.compare to return false (invalid password)
      mockBcryptCompare.mockResolvedValue(false);

      // Act & Assert
      await expect(AuthService.loginUser(loginData)).rejects.toThrow('INVALID_CREDENTIALS');
    });
  });

  describe('getUserById', () => {
    it('should get a user by ID successfully', async () => {
      // Arrange
      const userId = 'test-user-id';

      // Mock database select to return user
      const mockQueryBuilder = {
        from: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        limit: jest.fn().mockResolvedValue([mockUser]),
      };
      mockDbSelect.mockReturnValue(mockQueryBuilder);

      // Act
      const result = await AuthService.getUserById(userId);

      // Assert
      expect(result).toEqual(mockUser);
    });

    it('should return null if user not found', async () => {
      // Arrange
      const userId = 'not-found-user-id';

      // Mock database select to return empty array (user not found)
      const mockQueryBuilder = {
        from: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        limit: jest.fn().mockResolvedValue([]),
      };
      mockDbSelect.mockReturnValue(mockQueryBuilder);

      // Act
      const result = await AuthService.getUserById(userId);

      // Assert
      expect(result).toBeNull();
    });
  });
});

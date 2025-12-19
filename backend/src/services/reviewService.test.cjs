const { jest, describe, it, expect, beforeEach } = require('@jest/globals');
const { db } = require('../db/index.js');
const { productReviews } = require('../db/schema.js');
const ReviewService = require('./reviewService.js');
const logger = require('../utils/logger.js');

// Create instance of ReviewService for testing
const reviewService = new ReviewService();

// Mock logger
jest.mock('../utils/logger.js', () => ({
  info: jest.fn(),
  error: jest.fn(),
}));

// Create a utility function to mock method chaining
const createMockQuery = (returnValue) => {
  const mockQuery = {
    from: jest.fn().mockReturnThis(),
    innerJoin: jest.fn().mockReturnThis(),
    where: jest.fn().mockReturnThis(),
    orderBy: jest.fn().mockReturnThis(),
    limit: jest.fn().mockReturnThis(),
    offset: jest.fn().mockResolvedValue(returnValue),
    groupBy: jest.fn().mockReturnThis(),
    values: jest.fn().mockReturnThis(),
    returning: jest.fn().mockResolvedValue(returnValue),
    set: jest.fn().mockReturnThis(),
  };
  return mockQuery;
};

// Mock drizzle-orm functions
jest.mock('drizzle-orm', () => ({
  eq: jest.fn().mockImplementation((field, value) => ({ field, value, operator: 'eq' })),
  and: jest.fn().mockImplementation((...conditions) => ({ conditions, operator: 'and' })),
  desc: jest.fn().mockImplementation((field) => ({ field, direction: 'desc' })),
  sql: jest.fn().mockImplementation((query) => ({ query, type: 'sql' })),
}));

// Mock db object with proper method chaining
jest.mock('../db/index.js', () => {
  const mockInsert = jest.fn();
  const mockSelect = jest.fn();
  const mockUpdate = jest.fn();
  const mockDelete = jest.fn();
  
  return {
    db: {
      insert: mockInsert,
      select: mockSelect,
      update: mockUpdate,
      delete: mockDelete,
    },
  };
});

// Type for mock review
interface MockReview {
  id: string;
  productId: string;
  userId: string;
  rating: number;
  review: string;
  isApproved: boolean;
  createdAt: Date;
  updatedAt: Date;
  userName?: string;
  productName?: string;
}

describe('ReviewService', () => {
  const mockReview = {
    id: '123e4567-e89b-12d3-a456-426614174000',
    productId: '123e4567-e89b-12d3-a456-426614174001',
    userId: '123e4567-e89b-12d3-a456-426614174002',
    rating: 5,
    review: 'Great product!',
    isApproved: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  // Define mockError for all test cases
  const mockError = new Error('Database error');

  describe('createReview', () => {
    it('should call the database insert method with correct parameters', async () => {
      const createData = {
        productId: mockReview.productId,
        userId: mockReview.userId,
        rating: mockReview.rating,
        review: mockReview.review,
      };

      // Mock database insert chain
      const mockQuery = createMockQuery([mockReview]);
      (db.insert as jest.Mock).mockReturnValue(mockQuery);

      // Call the service method
      const result = await reviewService.createReview(createData);

      // Assertions
      expect(db.insert).toHaveBeenCalledWith(productReviews);
      expect(mockQuery.values).toHaveBeenCalledWith({
        productId: createData.productId,
        userId: createData.userId,
        rating: createData.rating,
        review: createData.review,
        isApproved: undefined,
      });
      expect(mockQuery.returning).toHaveBeenCalled();
      expect(result).toEqual(mockReview);
    });

    it('should log an info message when review is created', async () => {
      const createData = {
        productId: mockReview.productId,
        userId: mockReview.userId,
        rating: mockReview.rating,
        review: mockReview.review,
      };

      // Mock database insert chain
      const mockQuery = createMockQuery([mockReview]);
      (db.insert as jest.Mock).mockReturnValue(mockQuery);

      // Call the service method
      await reviewService.createReview(createData);

      // Assertions
      expect(logger.info).toHaveBeenCalledWith('Review created successfully', { reviewId: mockReview.id });
    });

    it('should log an error and throw exception when database operation fails', async () => {
      const createData = {
        productId: mockReview.productId,
        userId: mockReview.userId,
        rating: mockReview.rating,
        review: mockReview.review,
      };

      // Mock database insert chain to throw error
      const mockQuery = createMockQuery([mockReview]);
      mockQuery.returning.mockRejectedValue(mockError);
      (db.insert as jest.Mock).mockReturnValue(mockQuery);

      // Assertions
      await expect(reviewService.createReview(createData)).rejects.toThrow(mockError);
      expect(logger.error).toHaveBeenCalledWith('Error creating review', { error: mockError, data: createData });
    });
  });
});

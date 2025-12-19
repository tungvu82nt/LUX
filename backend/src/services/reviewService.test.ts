import { jest, describe, it, expect, beforeEach } from '@jest/globals';

// Create a mock implementation of the database
const mockDb = {
  insert: jest.fn().mockResolvedValue([]),
  select: jest.fn().mockResolvedValue([]),
  update: jest.fn().mockResolvedValue([]),
  delete: jest.fn().mockResolvedValue([]),
};

// Enhance mockDb to support method chaining for select
mockDb.select.mockImplementation(() => {
  const mockQuery: any = {
    from: jest.fn().mockReturnThis(),
    innerJoin: jest.fn().mockReturnThis(),
    where: jest.fn().mockReturnThis(),
    orderBy: jest.fn().mockReturnThis(),
    limit: jest.fn().mockReturnThis(),
    offset: jest.fn().mockResolvedValue([]),
    groupBy: jest.fn().mockReturnThis(),
    values: jest.fn().mockReturnThis(),
    returning: jest.fn().mockResolvedValue([]),
    set: jest.fn().mockReturnThis(),
  };
  return mockQuery;
});

// Enhance mockDb to support method chaining for insert
mockDb.insert.mockImplementation(() => {
  const mockQuery: any = {
    values: jest.fn().mockReturnThis(),
    returning: jest.fn().mockResolvedValue([]),
  };
  return mockQuery;
});

// Enhance mockDb to support method chaining for update
mockDb.update.mockImplementation(() => {
  const mockQuery: any = {
    set: jest.fn().mockReturnThis(),
    where: jest.fn().mockReturnThis(),
    returning: jest.fn().mockResolvedValue([]),
  };
  return mockQuery;
});

// Enhance mockDb to support method chaining for delete
mockDb.delete.mockImplementation(() => {
  const mockQuery: any = {
    where: jest.fn().mockReturnThis(),
    returning: jest.fn().mockResolvedValue([]),
  };
  return mockQuery;
});

// Mock the database module
jest.unstable_mockModule('../db/index.js', () => ({
  db: mockDb,
}));

// Mock logger
jest.unstable_mockModule('../utils/logger.js', () => ({
  default: {
    info: jest.fn(),
    error: jest.fn(),
  },
}));

// Mock drizzle-orm functions
jest.unstable_mockModule('drizzle-orm', () => ({
  eq: jest.fn().mockImplementation((field, value) => ({ field, value, operator: 'eq' })),
  and: jest.fn().mockImplementation((...conditions) => ({ conditions, operator: 'and' })),
  desc: jest.fn().mockImplementation((field) => ({ field, direction: 'desc' })),
  sql: jest.fn().mockImplementation((query) => ({ query, type: 'sql' })),
}));

// Mock schema
jest.unstable_mockModule('../db/schema.js', () => ({
  productReviews: {
    id: { name: 'id' },
    productId: { name: 'productId' },
    userId: { name: 'userId' },
    rating: { name: 'rating' },
    review: { name: 'review' },
    isApproved: { name: 'isApproved' },
    createdAt: { name: 'createdAt' },
    updatedAt: { name: 'updatedAt' },
  },
  users: {
    id: { name: 'id' },
    firstName: { name: 'firstName' },
    lastName: { name: 'lastName' },
    avatar: { name: 'avatar' },
  },
  products: {
    id: { name: 'id' },
    name: { name: 'name' },
  },
}));

// Create a utility function to mock method chaining
const createMockQuery = (returnValue: any) => {
  const mockQuery: any = {
    from: jest.fn().mockReturnThis(),
    innerJoin: jest.fn().mockReturnThis(),
    where: jest.fn().mockReturnThis(),
    orderBy: jest.fn().mockReturnThis(),
    limit: jest.fn().mockReturnThis(),
    offset: jest.fn().mockReturnThis(),
    groupBy: jest.fn().mockReturnThis(),
    values: jest.fn().mockReturnThis(),
    returning: jest.fn().mockResolvedValue(returnValue),
    set: jest.fn().mockReturnThis(),
  };
  
  // Make the query object itself thenable (can be awaited)
  mockQuery.then = jest.fn().mockImplementation((resolve) => {
    resolve(returnValue);
    return Promise.resolve(returnValue);
  });
  
  return mockQuery;
};

// Dynamic imports after mocking
const { db } = await import('../db/index.js');
const reviewServiceModule = await import('./reviewService.js');
const reviewService = reviewServiceModule.default;
const loggerModule = await import('../utils/logger.js');
const logger = loggerModule.default;
const { productReviews } = await import('../db/schema.js');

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
  const mockReview: MockReview = {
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
      const mockQuery = {
        values: jest.fn().mockReturnThis(),
        returning: jest.fn().mockResolvedValue([mockReview]),
      };
      (db.insert as jest.Mock).mockReturnValue(mockQuery);

      const result = await reviewService.createReview(createData);

      expect(db.insert).toHaveBeenCalledWith(productReviews);
      expect(mockQuery.values).toHaveBeenCalled();
      expect(mockQuery.returning).toHaveBeenCalled();
      expect(result).toEqual(mockReview);
      expect(logger.info).toHaveBeenCalledWith('Review created successfully', { reviewId: mockReview.id });
    });

    it('should throw an error if database insert fails', async () => {
      const createData = {
        productId: mockReview.productId,
        userId: mockReview.userId,
        rating: mockReview.rating,
        review: mockReview.review,
      };

      // Mock database insert to fail
      const mockQuery = {
        values: jest.fn().mockReturnThis(),
        returning: jest.fn().mockRejectedValue(mockError),
      };
      (db.insert as jest.Mock).mockReturnValue(mockQuery);

      await expect(reviewService.createReview(createData)).rejects.toThrow(mockError);
      expect(logger.error).toHaveBeenCalledWith('Error creating review', expect.objectContaining({ data: createData }));
    });
  });

  describe('getProductReviews', () => {
    it('should call the database select method for reviews', async () => {
      const mockReviews = [mockReview];
      const mockCount = [{ count: '1' }];
      const mockAverageRating = [{ averageRating: '5' }];
      const mockRatingDistribution = [{ rating: 5, count: '1' }];
      
      // Create mock queries with proper chaining support
      const mockQuery1 = createMockQuery(mockReviews);
      const mockQuery2 = createMockQuery(mockCount);
      const mockQuery3 = createMockQuery(mockAverageRating);
      const mockQuery4 = createMockQuery(mockRatingDistribution);
      
      // Mock database select calls with method chaining
      let callIndex = 0;
      const calls = [mockQuery1, mockQuery2, mockQuery3, mockQuery4];
      (db.select as jest.Mock).mockImplementation(() => calls[callIndex++]);

      const result = await reviewService.getProductReviews(mockReview.productId);

      expect(db.select).toHaveBeenCalledTimes(4);
      expect(result.reviews).toEqual(mockReviews);
      expect(result.productStats).toBeDefined();
    });

    it('should throw an error if database select fails', async () => {
      // Mock database select to fail
      const mockQuery = {
        from: jest.fn().mockReturnThis(),
        innerJoin: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        orderBy: jest.fn().mockReturnThis(),
        limit: jest.fn().mockReturnThis(),
        offset: jest.fn().mockRejectedValue(mockError),
      };
      (db.select as jest.Mock).mockReturnValue(mockQuery);

      await expect(reviewService.getProductReviews(mockReview.productId)).rejects.toThrow(mockError);
      expect(logger.error).toHaveBeenCalledWith('Error getting product reviews', { error: mockError, productId: mockReview.productId });
    });
  });

  describe('getReviewById', () => {
    it('should call the database select method with correct ID', async () => {
      // Mock database select to return mockReview
      const mockQuery = createMockQuery([mockReview]);
      (db.select as jest.Mock).mockReturnValue(mockQuery);

      const result = await reviewService.getReviewById(mockReview.id);

      expect(db.select).toHaveBeenCalled();
      expect(mockQuery.from).toHaveBeenCalled();
      expect(mockQuery.innerJoin).toHaveBeenCalled();
      expect(mockQuery.where).toHaveBeenCalled();
      expect(mockQuery.limit).toHaveBeenCalled();
      expect(result).toEqual(mockReview);
    });

    it('should return null if review not found', async () => {
      // Mock database select to return empty array
      const mockQuery = createMockQuery([]);
      (db.select as jest.Mock).mockReturnValue(mockQuery);

      const result = await reviewService.getReviewById(mockReview.id);

      expect(result).toBeNull();
    });

    it('should throw an error if database select fails', async () => {
      // Mock database select to fail
      const mockQuery = createMockQuery(null);
      mockQuery.limit.mockRejectedValue(mockError);
      (db.select as jest.Mock).mockReturnValue(mockQuery);

      await expect(reviewService.getReviewById(mockReview.id)).rejects.toThrow(mockError);
      expect(logger.error).toHaveBeenCalledWith('Error getting review by ID', { error: mockError, reviewId: mockReview.id });
    });
  });

  describe('updateReview', () => {
    it('should call the database update method with correct parameters', async () => {
      const updateData = { rating: 4, review: 'Updated review' };
      const mockUpdatedReview = { ...mockReview, ...updateData };

      // Mock database update chain
      const mockQuery = createMockQuery([mockUpdatedReview]);
      (db.update as jest.Mock).mockReturnValue(mockQuery);

      const result = await reviewService.updateReview(mockReview.id, updateData);

      expect(db.update).toHaveBeenCalledWith(productReviews);
      expect(mockQuery.set).toHaveBeenCalled();
      expect(mockQuery.where).toHaveBeenCalled();
      expect(mockQuery.returning).toHaveBeenCalled();
      expect(result).toEqual(mockUpdatedReview);
      expect(logger.info).toHaveBeenCalledWith('Review updated successfully', { reviewId: mockReview.id });
    });

    it('should return null if review not found', async () => {
      const updateData = { rating: 4 };

      // Mock database update to return empty array
      const mockQuery = createMockQuery([]);
      (db.update as jest.Mock).mockReturnValue(mockQuery);

      const result = await reviewService.updateReview(mockReview.id, updateData);

      expect(result).toBeNull();
    });

    it('should throw an error if database update fails', async () => {
      const updateData = { rating: 4 };
      
      // Mock database update to fail
      const mockQuery = createMockQuery(null);
      mockQuery.returning.mockRejectedValue(mockError);
      (db.update as jest.Mock).mockReturnValue(mockQuery);

      await expect(reviewService.updateReview(mockReview.id, updateData)).rejects.toThrow(mockError);
      expect(logger.error).toHaveBeenCalledWith('Error updating review', { error: mockError, reviewId: mockReview.id, data: updateData });
    });
  });

  describe('deleteReview', () => {
    it('should call the database delete method with correct ID', async () => {
      // Mock database delete chain
      const mockQuery = createMockQuery([mockReview]);
      (db.delete as jest.Mock).mockReturnValue(mockQuery);

      const result = await reviewService.deleteReview(mockReview.id);

      expect(db.delete).toHaveBeenCalledWith(productReviews);
      expect(mockQuery.where).toHaveBeenCalled();
      expect(mockQuery.returning).toHaveBeenCalled();
      expect(result).toEqual(mockReview);
      expect(logger.info).toHaveBeenCalledWith('Review deleted successfully', { reviewId: mockReview.id });
    });

    it('should return null if review not found', async () => {
      // Mock database delete to return empty array
      const mockQuery = createMockQuery([]);
      (db.delete as jest.Mock).mockReturnValue(mockQuery);

      const result = await reviewService.deleteReview(mockReview.id);

      expect(result).toBeNull();
    });

    it('should throw an error if database delete fails', async () => {
      // Mock database delete to fail
      const mockQuery = createMockQuery(null);
      mockQuery.returning.mockRejectedValue(mockError);
      (db.delete as jest.Mock).mockReturnValue(mockQuery);

      await expect(reviewService.deleteReview(mockReview.id)).rejects.toThrow(mockError);
      expect(logger.error).toHaveBeenCalledWith('Error deleting review', { error: mockError, reviewId: mockReview.id });
    });
  });

  describe('getAllReviews', () => {
    it('should call the database select method for all reviews', async () => {
      const mockReviews = [mockReview];
      const mockCount = [{ count: '10' }];

      // Create mock queries with proper chaining support
      const mockQuery1 = createMockQuery(mockReviews);
      const mockQuery2 = createMockQuery(mockCount);

      // Mock database select calls with method chaining
      let callIndex = 0;
      const calls = [mockQuery1, mockQuery2];
      (db.select as jest.Mock).mockImplementation(() => calls[callIndex++]);

      const result = await reviewService.getAllReviews();

      expect(db.select).toHaveBeenCalledTimes(2);
      expect(result.reviews).toEqual(mockReviews);
      expect(result.pagination).toBeDefined();
    });

    it('should throw an error if database select fails', async () => {
      // Mock database select to fail
      const mockQuery = {
        from: jest.fn().mockReturnThis(),
        innerJoin: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        orderBy: jest.fn().mockReturnThis(),
        limit: jest.fn().mockReturnThis(),
        offset: jest.fn().mockRejectedValue(mockError),
      };
      (db.select as jest.Mock).mockReturnValue(mockQuery);

      await expect(reviewService.getAllReviews()).rejects.toThrow(mockError);
      expect(logger.error).toHaveBeenCalledWith('Error getting all reviews', { error: mockError, approved: undefined });
    });
  });

  describe('userHasReviewed', () => {
    it('should return true if user has reviewed the product', async () => {
      // Mock database select to return mockReview
      const mockQuery = createMockQuery([mockReview]);
      (db.select as jest.Mock).mockReturnValue(mockQuery);

      const result = await reviewService.userHasReviewed(mockReview.productId, mockReview.userId);

      expect(db.select).toHaveBeenCalled();
      expect(mockQuery.from).toHaveBeenCalled();
      expect(mockQuery.where).toHaveBeenCalled();
      expect(mockQuery.limit).toHaveBeenCalled();
      expect(result).toBe(true);
    });

    it('should return false if user has not reviewed the product', async () => {
      // Mock database select to return empty array
      const mockQuery = createMockQuery([]);
      (db.select as jest.Mock).mockReturnValue(mockQuery);

      const result = await reviewService.userHasReviewed(mockReview.productId, mockReview.userId);

      expect(result).toBe(false);
    });

    it('should throw an error if database query fails', async () => {
      // Mock database select to fail
      const mockQuery = createMockQuery(null);
      mockQuery.limit.mockRejectedValue(mockError);
      (db.select as jest.Mock).mockReturnValue(mockQuery);

      await expect(reviewService.userHasReviewed(mockReview.productId, mockReview.userId)).rejects.toThrow(mockError);
      expect(logger.error).toHaveBeenCalledWith('Error checking user review', { error: mockError, productId: mockReview.productId, userId: mockReview.userId });
    });
  });

  describe('getUserReviewStatus', () => {
    it('should return review status if user has reviewed the product', async () => {
      // Mock database select to return mockReview
      const mockQuery = createMockQuery([mockReview]);
      (db.select as jest.Mock).mockReturnValue(mockQuery);

      const result = await reviewService.getUserReviewStatus(mockReview.productId, mockReview.userId);

      expect(db.select).toHaveBeenCalled();
      expect(mockQuery.from).toHaveBeenCalled();
      expect(mockQuery.innerJoin).toHaveBeenCalled();
      expect(mockQuery.where).toHaveBeenCalled();
      expect(mockQuery.limit).toHaveBeenCalled();
      expect(result).toEqual({
        hasReviewed: true,
        review: mockReview,
      });
    });

    it('should return not reviewed status if user has not reviewed the product', async () => {
      // Mock database select to return empty array
      const mockQuery = createMockQuery([]);
      (db.select as jest.Mock).mockReturnValue(mockQuery);

      const result = await reviewService.getUserReviewStatus(mockReview.productId, mockReview.userId);

      expect(result).toEqual({
        hasReviewed: false,
        review: null,
      });
    });

    it('should throw an error if database query fails', async () => {
      // Mock database select to fail
      const mockQuery = createMockQuery(null);
      mockQuery.limit.mockRejectedValue(mockError);
      (db.select as jest.Mock).mockReturnValue(mockQuery);

      await expect(reviewService.getUserReviewStatus(mockReview.productId, mockReview.userId)).rejects.toThrow(mockError);
      expect(logger.error).toHaveBeenCalledWith('Error getting user review status', { error: mockError, productId: mockReview.productId, userId: mockReview.userId });
    });
  });
});
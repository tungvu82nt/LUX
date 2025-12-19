import swaggerJsdoc from 'swagger-jsdoc';
import config from './index.js';

const swaggerDefinition = {
  openapi: '3.0.0',
  info: {
    title: `${config.appName} - API Documentation`,
    version: config.appVersion,
    description: `RESTful API documentation for DIOR Clone e-commerce platform.\n\n**Base URL:** ${config.apiPrefix}`,
    contact: {
      name: 'Development Team',
    },
  },
  servers: [
    {
      url: `http://localhost:${config.port}${config.apiPrefix}`,
      description: 'Development Server',
    },
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        description: 'JWT Authorization header using the Bearer scheme. Example: "Authorization: Bearer {token}"',
      },
    },
    schemas: {
      // Common response structure
      ApiResponse: {
        type: 'object',
        properties: {
          success: {
            type: 'boolean',
            description: 'Indicates if the request was successful',
          },
        },
        required: ['success'],
      },
      // Pagination
      Pagination: {
        type: 'object',
        properties: {
          page: {
            type: 'number',
            description: 'Current page number',
          },
          limit: {
            type: 'number',
            description: 'Items per page',
          },
          total: {
            type: 'number',
            description: 'Total number of items',
          },
          totalPages: {
            type: 'number',
            description: 'Total number of pages',
          },
        },
      },
      // Product
      Product: {
        type: 'object',
        properties: {
          id: {
            type: 'string',
            format: 'uuid',
            description: 'Product ID',
          },
          name: {
            type: 'string',
            description: 'Product name',
          },
          slug: {
            type: 'string',
            description: 'Product slug for URLs',
          },
          description: {
            type: 'string',
            description: 'Product description',
          },
          price: {
            type: 'string',
            description: 'Product price',
          },
          stock: {
            type: 'number',
            description: 'Available stock',
          },
          status: {
            type: 'string',
            enum: ['active', 'draft', 'out_of_stock'],
            description: 'Product status',
          },
          createdAt: {
            type: 'string',
            format: 'date-time',
            description: 'Creation date',
          },
        },
      },
      // Category
      Category: {
        type: 'object',
        properties: {
          id: {
            type: 'string',
            format: 'uuid',
            description: 'Category ID',
          },
          name: {
            type: 'string',
            description: 'Category name',
          },
          slug: {
            type: 'string',
            description: 'Category slug for URLs',
          },
          description: {
            type: 'string',
            description: 'Category description',
          },
        },
      },
      // User
      User: {
        type: 'object',
        properties: {
          id: {
            type: 'string',
            format: 'uuid',
            description: 'User ID',
          },
          email: {
            type: 'string',
            format: 'email',
            description: 'User email',
          },
          firstName: {
            type: 'string',
            description: 'User first name',
          },
          lastName: {
            type: 'string',
            description: 'User last name',
          },
          role: {
            type: 'string',
            enum: ['customer', 'admin', 'super_admin'],
            description: 'User role',
          },
          createdAt: {
            type: 'string',
            format: 'date-time',
            description: 'Creation date',
          },
        },
      },
      // Review
      Review: {
        type: 'object',
        properties: {
          id: {
            type: 'string',
            format: 'uuid',
            description: 'Review ID',
          },
          productId: {
            type: 'string',
            format: 'uuid',
            description: 'Product ID',
          },
          userId: {
            type: 'string',
            format: 'uuid',
            description: 'User ID',
          },
          rating: {
            type: 'number',
            minimum: 1,
            maximum: 5,
            description: 'Rating (1-5 stars)',
          },
          comment: {
            type: 'string',
            description: 'Review comment',
          },
          createdAt: {
            type: 'string',
            format: 'date-time',
            description: 'Creation date',
          },
          updatedAt: {
            type: 'string',
            format: 'date-time',
            description: 'Last updated date',
          },
          user: {
            type: 'object',
            properties: {
              id: {
                type: 'string',
                format: 'uuid',
              },
              firstName: {
                type: 'string',
              },
              lastName: {
                type: 'string',
              },
            },
          },
        },
      },
      // Order
      Order: {
        type: 'object',
        properties: {
          id: {
            type: 'string',
            format: 'uuid',
            description: 'Order ID',
          },
          orderNumber: {
            type: 'string',
            description: 'Order number',
          },
          status: {
            type: 'string',
            enum: ['pending', 'processing', 'shipped', 'delivered', 'cancelled'],
            description: 'Order status',
          },
          subtotal: {
            type: 'string',
            description: 'Order subtotal',
          },
          shippingFee: {
            type: 'string',
            description: 'Shipping fee',
          },
          total: {
            type: 'string',
            description: 'Order total',
          },
          createdAt: {
            type: 'string',
            format: 'date-time',
            description: 'Creation date',
          },
        },
      },
      // Address
      Address: {
        type: 'object',
        properties: {
          id: {
            type: 'string',
            format: 'uuid',
            description: 'Address ID',
          },
          fullName: {
            type: 'string',
            description: 'Full name',
          },
          phone: {
            type: 'string',
            description: 'Phone number',
          },
          addressLine1: {
            type: 'string',
            description: 'Address line 1',
          },
          addressLine2: {
            type: 'string',
            description: 'Address line 2',
          },
          city: {
            type: 'string',
            description: 'City',
          },
          state: {
            type: 'string',
            description: 'State/Province',
          },
          postalCode: {
            type: 'string',
            description: 'Postal code',
          },
          country: {
            type: 'string',
            description: 'Country',
          },
          isDefault: {
            type: 'boolean',
            description: 'Is this the default address?',
          },
        },
      },
      // Wishlist Item
      WishlistItem: {
        type: 'object',
        properties: {
          id: {
            type: 'string',
            format: 'uuid',
            description: 'Wishlist item ID',
          },
          userId: {
            type: 'string',
            format: 'uuid',
            description: 'User ID',
          },
          productId: {
            type: 'string',
            format: 'uuid',
            description: 'Product ID',
          },
          product: {
            $ref: '#/components/schemas/Product',
          },
        },
      },
    },
  },
  security: [
    {
      bearerAuth: [],
    },
  ],
};

const options = {
  swaggerDefinition,
  apis: [
    './src/routes/*.ts',
    './src/controllers/*.ts',
  ],
};

const swaggerSpec = swaggerJsdoc(options);

export default swaggerSpec;

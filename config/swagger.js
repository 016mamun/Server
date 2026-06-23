const swaggerUi = require('swagger-ui-express');

/**
 * OpenAPI 3.0 specification for the Fuoco App API.
 * Add path objects here as each feature module is built out.
 */
const swaggerDocument = {
  openapi: '3.0.0',
  info: {
    title:       'Fuoco App API',
    version:     '1.0.0',
    description: 'REST API backend for the Fuoco food delivery application. Covers Authentication, Menu, Orders, and Payments.',
    contact: { name: 'Fuoco App' },
  },
  servers: [
    {
      url:         'http://localhost:5000/api',
      description: 'Local development server',
    },
  ],

  // ── Reusable components ──────────────────────────────────────────────────
  components: {
    securitySchemes: {
      bearerAuth: {
        type:         'http',
        scheme:       'bearer',
        bearerFormat: 'JWT',
        description:  'Paste your JWT token obtained from /auth/login or /auth/register',
      },
    },

    schemas: {
      // ── Request bodies ──────────────────────────────────────────────────
      RegisterRequest: {
        type:     'object',
        required: ['name', 'email', 'password'],
        properties: {
          name:     { type: 'string',  example: 'Jane Doe' },
          email:    { type: 'string',  format: 'email', example: 'jane@example.com' },
          password: { type: 'string',  format: 'password', minLength: 6, example: 'secret123' },
          phone:    { type: 'string',  example: '+8801700000000' },
        },
      },

      LoginRequest: {
        type:     'object',
        required: ['email', 'password'],
        properties: {
          email:    { type: 'string', format: 'email',    example: 'jane@example.com' },
          password: { type: 'string', format: 'password', example: 'secret123' },
        },
      },

      // ── Shared models ───────────────────────────────────────────────────
      Address: {
        type: 'object',
        properties: {
          _id:        { type: 'string', example: '665abc123def456789012345' },
          label:      { type: 'string', example: 'Home' },
          street:     { type: 'string', example: '42 Gulshan Ave' },
          city:       { type: 'string', example: 'Dhaka' },
          state:      { type: 'string', example: 'Dhaka Division' },
          postalCode: { type: 'string', example: '1212' },
          country:    { type: 'string', example: 'BD' },
          isDefault:  { type: 'boolean', example: true },
        },
      },

      User: {
        type: 'object',
        properties: {
          _id:            { type: 'string',  example: '665abc123def456789012345' },
          name:           { type: 'string',  example: 'Jane Doe' },
          email:          { type: 'string',  example: 'jane@example.com' },
          phone:          { type: 'string',  example: '+8801700000000' },
          profilePicture: { type: 'string',  example: '' },
          addresses:      { type: 'array',   items: { $ref: '#/components/schemas/Address' } },
          role:           { type: 'string',  enum: ['user', 'admin'], example: 'user' },
          createdAt:      { type: 'string',  format: 'date-time' },
        },
      },

      AuthResponse: {
        type: 'object',
        properties: {
          status:  { type: 'string', example: 'success' },
          message: { type: 'string', example: 'User registered successfully' },
          data: {
            type: 'object',
            properties: {
              user:  { $ref: '#/components/schemas/User' },
              token: { type: 'string', example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' },
            },
          },
        },
      },

      ErrorResponse: {
        type: 'object',
        properties: {
          status:  { type: 'string', example: 'error' },
          message: { type: 'string', example: 'An account with this email already exists' },
        },
      },
    },
  },

  // ── API paths ────────────────────────────────────────────────────────────
  paths: {
    // ── System ──────────────────────────────────────────────────────────────
    '/health': {
      get: {
        tags:        ['System'],
        summary:     'Health check',
        description: 'Returns server status and current timestamp.',
        responses: {
          200: {
            description: 'Server is running',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    status:    { type: 'string',  example: 'OK' },
                    message:   { type: 'string',  example: 'Fuoco App API is running' },
                    timestamp: { type: 'string',  format: 'date-time' },
                  },
                },
              },
            },
          },
        },
      },
    },

    // ── Auth ─────────────────────────────────────────────────────────────────
    '/auth/register': {
      post: {
        tags:        ['Authentication'],
        summary:     'Register a new user',
        description: 'Creates a new user account. Returns the user object and a signed JWT token.',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/RegisterRequest' },
            },
          },
        },
        responses: {
          201: {
            description: 'User registered successfully',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/AuthResponse' },
              },
            },
          },
          400: {
            description: 'Missing required fields',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ErrorResponse' },
              },
            },
          },
          409: {
            description: 'Email already in use',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ErrorResponse' },
              },
            },
          },
          500: {
            description: 'Internal server error',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ErrorResponse' },
              },
            },
          },
        },
      },
    },

    '/auth/login': {
      post: {
        tags:        ['Authentication'],
        summary:     'Login with email and password',
        description: 'Authenticates an existing user. Returns the user object and a signed JWT token.',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/LoginRequest' },
            },
          },
        },
        responses: {
          200: {
            description: 'Login successful',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/AuthResponse' },
              },
            },
          },
          400: {
            description: 'Missing email or password',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ErrorResponse' },
              },
            },
          },
          401: {
            description: 'Invalid credentials',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ErrorResponse' },
              },
            },
          },
          500: {
            description: 'Internal server error',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ErrorResponse' },
              },
            },
          },
        },
      },
    },
  },
};

module.exports = { swaggerUi, swaggerDocument };

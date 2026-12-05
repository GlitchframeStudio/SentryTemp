import swaggerJsdoc from 'swagger-jsdoc';

const options: swaggerJsdoc.Options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'SentryTemp Enterprise API',
      version: '3.0.0',
      description: 'Enterprise cybersecurity monitoring and threat intelligence platform',
      contact: {
        name: 'SentryTemp Studio',
        url: 'https://sentrytemp.studio',
        email: 'support@sentrytemp.studio'
      },
      license: {
        name: 'Proprietary',
        url: 'https://sentrytemp.studio/license'
      }
    },
    servers: [
      {
        url: 'http://localhost:5003',
        description: 'Development server'
      },
      {
        url: 'https://api.sentrytemp.studio',
        description: 'Production server'
      }
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'Enter JWT token'
        }
      },
      schemas: {
        User: {
          type: 'object',
          properties: {
            id: { type: 'integer', example: 1 },
            username: { type: 'string', example: 'john_doe' },
            email: { type: 'string', format: 'email', example: 'john@example.com' },
            full_name: { type: 'string', example: 'John Doe' },
            role: { 
              type: 'string', 
              enum: ['admin', 'user', 'analyst', 'auditor'],
              example: 'user'
            },
            department: { type: 'string', example: 'Engineering' },
            status: { 
              type: 'string',
              enum: ['active', 'inactive', 'locked'],
              example: 'active'
            },
            last_login: { type: 'string', format: 'date-time' },
            created_at: { type: 'string', format: 'date-time' },
            updated_at: { type: 'string', format: 'date-time' }
          }
        },
        Asset: {
          type: 'object',
          properties: {
            id: { type: 'integer', example: 1 },
            name: { type: 'string', example: 'Dell PowerEdge R740' },
            type: { 
              type: 'string',
              enum: ['server', 'workstation', 'network', 'software', 'other'],
              example: 'server'
            },
            category: { type: 'string', example: 'hardware' },
            status: {
              type: 'string',
              enum: ['active', 'maintenance', 'retired', 'decommissioned'],
              example: 'active'
            },
            location: { type: 'string', example: 'Data Center A' },
            purchase_date: { type: 'string', format: 'date' },
            warranty_expiry: { type: 'string', format: 'date' },
            assigned_to: { type: 'string', example: 'IT Department' },
            value: { type: 'number', example: 5000 },
            created_at: { type: 'string', format: 'date-time' },
            updated_at: { type: 'string', format: 'date-time' }
          }
        },
        SecurityEvent: {
          type: 'object',
          properties: {
            id: { type: 'integer', example: 1 },
            type: {
              type: 'string',
              example: 'intrusion_attempt'
            },
            severity: {
              type: 'string',
              enum: ['low', 'medium', 'high', 'critical'],
              example: 'high'
            },
            status: {
              type: 'string',
              enum: ['new', 'investigating', 'resolved', 'false_positive'],
              example: 'new'
            },
            source: { type: 'string', example: '192.168.1.100' },
            description: { type: 'string', example: 'Multiple failed login attempts' },
            detected_at: { type: 'string', format: 'date-time' },
            resolved_at: { type: 'string', format: 'date-time', nullable: true }
          }
        },
        DLPPolicy: {
          type: 'object',
          properties: {
            id: { type: 'integer', example: 1 },
            name: { type: 'string', example: 'Credit Card Detection' },
            description: { type: 'string', example: 'Prevent sharing of credit card numbers' },
            severity: {
              type: 'string',
              enum: ['low', 'medium', 'high', 'critical'],
              example: 'high'
            },
            action: {
              type: 'string',
              enum: ['alert', 'block', 'block_and_notify'],
              example: 'block'
            },
            pattern: { type: 'string', example: '\\d{4}-\\d{4}-\\d{4}-\\d{4}' },
            enabled: { type: 'boolean', example: true },
            created_at: { type: 'string', format: 'date-time' }
          }
        },
        Error: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: false },
            error: { type: 'string', example: 'Error message' }
          }
        },
        SuccessResponse: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: true },
            message: { type: 'string', example: 'Operation successful' }
          }
        }
      },
      responses: {
        UnauthorizedError: {
          description: 'Authentication required',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/Error' }
            }
          }
        },
        ForbiddenError: {
          description: 'Insufficient permissions',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/Error' }
            }
          }
        },
        NotFoundError: {
          description: 'Resource not found',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/Error' }
            }
          }
        },
        ValidationError: {
          description: 'Validation error',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/Error' }
            }
          }
        }
      }
    },
    security: [
      {
        bearerAuth: []
      }
    ],
    tags: [
      {
        name: 'Authentication',
        description: 'User authentication and authorization'
      },
      {
        name: 'Assets',
        description: 'Asset management endpoints'
      },
      {
        name: 'Security',
        description: 'Security monitoring and DLP'
      },
      {
        name: 'Admin',
        description: 'Administrative operations'
      },
      {
        name: 'Monitoring',
        description: 'System monitoring and metrics'
      }
    ]
  },
  apis: [
    './src/routes/*.ts',
    './src/routes/*.js'
  ]
};

export const swaggerSpec = swaggerJsdoc(options);



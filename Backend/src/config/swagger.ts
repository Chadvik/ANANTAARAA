import swaggerJsdoc from 'swagger-jsdoc';
import { config } from './index';

/**
 * Swagger/OpenAPI Configuration
 * Generates API documentation from JSDoc comments
 */

const swaggerOptions: swaggerJsdoc.Options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Anantara API',
      version: config.apiVersion,
      description: `
# Anantara API Documentation

Unified REST API for Anantara Web and Mobile applications.

## Authentication

Most endpoints require authentication. Include the JWT token in the Authorization header:

\`\`\`
Authorization: Bearer <your-token>
\`\`\`

## API Versioning

This API is versioned. Current version: **${config.apiVersion}**

All endpoints are prefixed with: \`/api/${config.apiVersion}\`

## Platform Support

This API supports both:
- **Web Applications** (React, Vue, etc.)
- **Mobile Applications** (iOS, Android, React Native, Flutter)

## Device Detection

The API automatically detects the request source:
- Mobile apps should include headers: \`X-Platform: mobile\` and \`X-Device-Type: ios|android\`
- Web browsers are automatically detected via User-Agent

## OTP Authentication

The API uses OTP (One-Time Password) for authentication:
- **Phone Numbers**: OTP is sent via SMS using Twilio (must be in E.164 format: \`+1234567890\`)
- **Email**: OTP is logged to console (email service integration available)
- OTP expires in 10 minutes
- Each OTP can only be used once

## Rate Limiting

API requests are rate-limited to prevent abuse:
- **Window**: 15 minutes
- **Max Requests**: 100 per window per IP

## Error Responses

All errors follow a consistent format:

\`\`\`json
{
  "success": false,
  "message": "Error message",
  "timestamp": "2024-01-01T00:00:00.000Z",
  "path": "/api/v1/endpoint",
  "method": "GET"
}
\`\`\`
      `,
      contact: {
        name: 'Anantara API Support',
        email: 'support@anantara.com'
      },
      license: {
        name: 'ISC',
        url: 'https://opensource.org/licenses/ISC'
      }
    },
    servers: [
      {
        url: `http://localhost:${config.port}${config.apiPrefix}/${config.apiVersion}`,
        description: 'Development server'
      },
      {
        url: `https://api.anantara.com${config.apiPrefix}/${config.apiVersion}`,
        description: 'Production server'
      }
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'Enter JWT token obtained from /auth/login or /auth/register'
        }
      },
      schemas: {
        // Error Response Schema
        Error: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean',
              example: false
            },
            message: {
              type: 'string',
              example: 'Error message'
            },
            timestamp: {
              type: 'string',
              format: 'date-time',
              example: '2024-01-01T00:00:00.000Z'
            },
            path: {
              type: 'string',
              example: '/api/v1/endpoint'
            },
            method: {
              type: 'string',
              example: 'GET'
            }
          }
        },
        // Success Response Schema
        SuccessResponse: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean',
              example: true
            },
            message: {
              type: 'string',
              example: 'Operation successful'
            },
            data: {
              type: 'object'
            },
            timestamp: {
              type: 'string',
              format: 'date-time',
              example: '2024-01-01T00:00:00.000Z'
            }
          }
        },
        // User Schema
        User: {
          type: 'object',
          properties: {
            id: {
              type: 'string',
              example: '507f1f77bcf86cd799439011'
            },
            email: {
              type: 'string',
              format: 'email',
              example: 'user@example.com'
            },
            name: {
              type: 'string',
              example: 'John Doe'
            },
            createdAt: {
              type: 'string',
              format: 'date-time',
              example: '2024-01-01T00:00:00.000Z'
            },
            updatedAt: {
              type: 'string',
              format: 'date-time',
              example: '2024-01-01T00:00:00.000Z'
            }
          }
        },
        // Register Request Schema
        RegisterRequest: {
          type: 'object',
          required: ['email', 'password', 'name'],
          properties: {
            email: {
              type: 'string',
              format: 'email',
              example: 'user@example.com',
              description: 'Valid email address'
            },
            password: {
              type: 'string',
              format: 'password',
              minLength: 6,
              example: 'password123',
              description: 'Password must be at least 6 characters'
            },
            name: {
              type: 'string',
              example: 'John Doe',
              description: 'User full name'
            }
          }
        },
        // Login Request Schema
        LoginRequest: {
          type: 'object',
          required: ['email', 'password'],
          properties: {
            email: {
              type: 'string',
              format: 'email',
              example: 'user@example.com'
            },
            password: {
              type: 'string',
              format: 'password',
              example: 'password123'
            }
          }
        },
        // Auth Response Schema
        AuthResponse: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean',
              example: true
            },
            message: {
              type: 'string',
              example: 'Login successful'
            },
            data: {
              type: 'object',
              properties: {
                user: {
                  $ref: '#/components/schemas/User'
                },
                token: {
                  type: 'string',
                  example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
                  description: 'JWT access token (expires in 7 days)'
                },
                refreshToken: {
                  type: 'string',
                  example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
                  description: 'JWT refresh token (expires in 30 days)'
                }
              }
            }
          }
        },
        // Refresh Token Request Schema
        RefreshTokenRequest: {
          type: 'object',
          required: ['refreshToken'],
          properties: {
            refreshToken: {
              type: 'string',
              example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
              description: 'Refresh token obtained from login/register'
            }
          }
        },
        // Glossary Term Schema
        GlossaryTerm: {
          type: 'object',
          required: ['term', 'meaning'],
          properties: {
            _id: {
              type: 'string',
              example: '507f1f77bcf86cd799439011',
              description: 'MongoDB ObjectId'
            },
            term: {
              type: 'string',
              example: 'Sundial',
              description: 'The glossary term or word'
            },
            meaning: {
              type: 'string',
              example: 'A device that tells the time of day by the apparent position of the Sun in the sky',
              description: 'Brief meaning or definition of the term'
            },
            description: {
              type: 'string',
              example: 'Sundials have been used since ancient times to measure time. They work by casting a shadow on a marked surface.',
              description: 'Detailed description of the term (optional)'
            },
            pictureUrl: {
              type: 'string',
              format: 'uri',
              example: 'https://example.com/images/sundial.jpg',
              description: 'URL to an image illustrating the term (optional)'
            },
            videoUrl: {
              type: 'string',
              format: 'uri',
              example: 'https://example.com/videos/sundial-explanation.mp4',
              description: 'URL to a video explaining the term (optional)'
            },
            tags: {
              type: 'array',
              items: {
                type: 'string'
              },
              example: ['astronomy', 'time-keeping', 'ancient'],
              description: 'Tags for categorization (optional)'
            }
          }
        },
        // Post File Schema
        PostFile: {
          type: 'object',
          properties: {
            url: {
              type: 'string',
              example: '/uploads/community/photo-1234567890-123456789.jpg',
              description: 'File URL'
            },
            type: {
              type: 'string',
              enum: ['photo', 'video', 'audio', 'document', 'pdf', 'text'],
              example: 'photo',
              description: 'File type'
            },
            filename: {
              type: 'string',
              example: 'photo-1234567890-123456789.jpg',
              description: 'Stored filename'
            },
            originalName: {
              type: 'string',
              example: 'my-photo.jpg',
              description: 'Original filename'
            },
            mimeType: {
              type: 'string',
              example: 'image/jpeg',
              description: 'MIME type'
            },
            size: {
              type: 'integer',
              example: 1024000,
              description: 'File size in bytes'
            }
          }
        },
        // Post Schema
        Post: {
          type: 'object',
          properties: {
            id: {
              type: 'string',
              example: '507f1f77bcf86cd799439011',
              description: 'Post ID'
            },
            post_id: {
              type: 'string',
              example: '507f1f77bcf86cd799439011',
              description: 'Post ID (same as id, included for consistency with create post response)'
            },
            author: {
              type: 'object',
              required: ['id', 'name', 'username'],
              properties: {
                id: {
                  type: 'string',
                  example: '507f1f77bcf86cd799439010',
                  description: '[REQUIRED] User ID of the post author'
                },
                name: {
                  type: 'string',
                  example: 'John Doe',
                  description: '[REQUIRED] Full name of the author'
                },
                username: {
                  type: 'string',
                  example: 'johndoe',
                  description: '[REQUIRED] Username of the author'
                },
                profileImage: {
                  type: 'string',
                  example: '/uploads/profiles/user123.jpg',
                  nullable: true,
                  description: '[OPTIONAL] Profile image URL of the author'
                }
              },
              description: 'Post author information (includes user ID)'
            },
            text: {
              type: 'string',
              example: 'Check out this amazing content!',
              nullable: true,
              description: 'Post text content (optional)'
            },
            files: {
              type: 'array',
              items: {
                $ref: '#/components/schemas/PostFile'
              },
              description: 'Array of uploaded files (photos, videos, audio, documents, PDFs)'
            },
            originalPost: {
              type: 'object',
              nullable: true,
              description: 'Original post if this is a reshare',
              properties: {
                id: {
                  type: 'string',
                  example: '507f1f77bcf86cd799439009'
                },
                author: {
                  type: 'object',
                  properties: {
                    id: {
                      type: 'string',
                      example: '507f1f77bcf86cd799439008',
                      description: 'User ID of the original post author'
                    },
                    name: {
                      type: 'string',
                      example: 'Original Author'
                    },
                    username: {
                      type: 'string',
                      example: 'originalauthor'
                    },
                    profileImage: {
                      type: 'string',
                      nullable: true,
                      example: '/uploads/profiles/original.jpg'
                    }
                  },
                  description: 'Original post author information (includes user ID)'
                },
                text: {
                  type: 'string',
                  nullable: true
                },
                files: {
                  type: 'array',
                  items: {
                    $ref: '#/components/schemas/PostFile'
                  }
                }
              }
            },
            reshareText: {
              type: 'string',
              example: 'I completely agree with this!',
              nullable: true,
              description: 'User opinion when resharing (optional)'
            },
            likes: {
              type: 'array',
              items: {
                type: 'string',
                example: '507f1f77bcf86cd799439010',
                description: 'User ID of a user who liked this post'
              },
              description: 'Array of user IDs who liked this post',
              example: ['507f1f77bcf86cd799439010', '507f1f77bcf86cd799439011']
            },
            likesCount: {
              type: 'integer',
              example: 42,
              description: 'Total number of likes'
            },
            commentsCount: {
              type: 'integer',
              example: 15,
              description: 'Total number of comments'
            },
            resharesCount: {
              type: 'integer',
              example: 8,
              description: 'Total number of reshares'
            },
            isLiked: {
              type: 'boolean',
              example: true,
              description: 'Whether the current user has liked this post (only if authenticated)'
            },
            createdAt: {
              type: 'string',
              format: 'date-time',
              example: '2024-01-01T00:00:00.000Z'
            },
            updatedAt: {
              type: 'string',
              format: 'date-time',
              example: '2024-01-01T00:00:00.000Z'
            }
          }
        },
        // Comment Schema
        Comment: {
          type: 'object',
          properties: {
            id: {
              type: 'string',
              example: '507f1f77bcf86cd799439013',
              description: 'Comment ID'
            },
            post: {
              type: 'string',
              example: '507f1f77bcf86cd799439011',
              description: 'Post ID this comment belongs to'
            },
            author: {
              type: 'object',
              required: ['id', 'name', 'username'],
              properties: {
                id: {
                  type: 'string',
                  example: '507f1f77bcf86cd799439010',
                  description: '[REQUIRED] User ID of the comment author'
                },
                name: {
                  type: 'string',
                  example: 'Jane Doe',
                  description: '[REQUIRED] Full name of the comment author'
                },
                username: {
                  type: 'string',
                  example: 'janedoe',
                  description: '[REQUIRED] Username of the comment author'
                },
                profileImage: {
                  type: 'string',
                  example: '/uploads/profiles/user456.jpg',
                  nullable: true,
                  description: '[OPTIONAL] Profile image URL of the comment author'
                }
              },
              description: 'Comment author information (includes user ID)'
            },
            text: {
              type: 'string',
              example: 'Great post! I agree completely.',
              nullable: true,
              description: 'Comment text content (optional)'
            },
            files: {
              type: 'array',
              items: {
                $ref: '#/components/schemas/PostFile'
              },
              description: 'Array of uploaded files (photos, videos, audio, documents, PDFs)'
            },
            likes: {
              type: 'array',
              items: {
                type: 'string',
                example: '507f1f77bcf86cd799439010',
                description: 'User ID of a user who liked this comment'
              },
              description: 'Array of user IDs who liked this comment',
              example: ['507f1f77bcf86cd799439010', '507f1f77bcf86cd799439012']
            },
            likesCount: {
              type: 'integer',
              example: 5,
              description: 'Total number of likes'
            },
            isLiked: {
              type: 'boolean',
              example: false,
              description: 'Whether the current user has liked this comment (only if authenticated)'
            },
            createdAt: {
              type: 'string',
              format: 'date-time',
              example: '2024-01-01T00:00:00.000Z',
              description: 'Timestamp when the term was created'
            },
            updatedAt: {
              type: 'string',
              format: 'date-time',
              example: '2024-01-01T00:00:00.000Z',
              description: 'Timestamp when the term was last updated'
            }
          }
        },
        // Astronomy Data Schema
        AstronomyData: {
          type: 'object',
          description: 'Combined astronomy data for a given date and location, stored in Firebase Firestore',
          properties: {
            id: {
              type: 'string',
              example: '2025-12-04_19.07_72.87',
              description: 'Document ID: <date>_<lat>_<lon>'
            },
            date: {
              type: 'string',
              format: 'date',
              example: '2025-12-04',
              description: 'Date for which the data was computed (YYYY-MM-DD)'
            },
            location: {
              type: 'object',
              description: 'Observation location',
              properties: {
                lat: {
                  type: 'number',
                  example: 19.07,
                  description: 'Latitude in decimal degrees'
                },
                lon: {
                  type: 'number',
                  example: 72.87,
                  description: 'Longitude in decimal degrees'
                }
              }
            },
            source: {
              type: 'object',
              description: 'Information about which external sources were used',
              properties: {
                astronomyApi: {
                  type: 'boolean',
                  example: true,
                  description: 'Whether AstronomyAPI data is present'
                },
                nasaApod: {
                  type: 'boolean',
                  example: true,
                  description: 'Whether NASA APOD data is present'
                }
              }
            },
            astronomyApiData: {
              type: 'object',
              nullable: true,
              description: 'Raw response from AstronomyAPI bodies/positions endpoint (structure follows AstronomyAPI docs)'
            },
            nasaApodData: {
              type: 'object',
              nullable: true,
              description: 'Raw response from NASA Astronomy Picture of the Day (APOD) API'
            },
            visibleBodies: {
              type: 'array',
              nullable: true,
              description: 'Derived visibility information for major solar system bodies at the requested time',
              items: {
                type: 'object',
                properties: {
                  id: {
                    type: 'string',
                    example: 'mars',
                    description: 'Body identifier from AstronomyAPI (e.g., mars, venus, jupiter)'
                  },
                  name: {
                    type: 'string',
                    example: 'Mars',
                    description: 'Human-friendly name of the body'
                  },
                  visible: {
                    type: 'boolean',
                    example: true,
                    description: 'Whether the body is above the horizon at the selected time'
                  },
                  altitudeDeg: {
                    type: 'number',
                    example: 25.4,
                    description: 'Altitude in degrees above the horizon (> 0 means above horizon)'
                  },
                  azimuthDeg: {
                    type: 'number',
                    example: 240.0,
                    description: 'Azimuth in degrees (0° = North, 90° = East, 180° = South, 270° = West)'
                  },
                  magnitude: {
                    type: 'number',
                    nullable: true,
                    example: 1.3,
                    description: 'Apparent magnitude (brightness); lower or negative values are brighter'
                  }
                }
              }
            },
            visibilitySummary: {
              type: 'array',
              nullable: true,
              description: 'Human-readable sentences summarizing which planets or bodies are visible and where to look',
              items: {
                type: 'string',
                example: 'Today, Mars is above the horizon (22.5°) in the SW sky and is bright enough to see with the naked eye.'
              }
            },
            createdAt: {
              type: 'string',
              format: 'date-time',
              description: 'Firestore creation timestamp',
              example: '2025-12-04T10:00:00.000Z'
            },
            updatedAt: {
              type: 'string',
              format: 'date-time',
              description: 'Firestore last update timestamp',
              example: '2025-12-04T10:05:00.000Z'
            }
          }
        },
        // Astronomy API Success Response
        AstronomyResponse: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean',
              example: true
            },
            data: {
              $ref: '#/components/schemas/AstronomyData'
            }
          }
        }
      }
    },
    tags: [
      {
        name: 'Authentication',
        description: 'OTP-based authentication endpoints (3-step flow). Phone numbers receive OTP via Twilio SMS, emails are logged for development.'
      },
      {
        name: 'Profile',
        description: 'Profile management endpoints'
      },
      {
        name: 'Users',
        description: 'User management endpoints (requires authentication)'
      },
      {
        name: 'Yantras',
        description: 'Yantra/Instrument data endpoints'
      },
      {
        name: 'Panchangam',
        description: 'Hindu Panchangam (Hindu Calendar) API with comprehensive Vedic features. Provides Tithi, Nakshatra, Yoga, Karana, Vara calculations, sunrise/sunset times, auspicious/inauspicious times (Muhurta), planetary positions, Ekadashi dates, and daily insights. Uses Swiss Ephemeris for accurate astronomical calculations.'
      },
      {
        name: 'Simulation',
        description: 'Astronomical calculations and simulations'
      },
      {
        name: 'Downloads',
        description: 'File download endpoints'
      },
      {
        name: 'Community',
        description: 'Community posts, likes, comments, and reshares with file upload support (photos, videos, audio, documents, PDFs). All endpoints require `user_id` in request body (for POST/PUT/DELETE) or query params (for GET). The user_id must exist in the database - this is validated before any operation. All responses include user IDs: author.id (user ID of post/comment creator), likes array (array of user IDs who liked), and originalPost.author.id (for reshares).'
      },
      {
        name: 'Kundali',
        description: 'Vedic astrology chart generation'
      },
      {
        name: 'AI',
        description: 'AI Voice Agent chat endpoints'
      },
      {
        name: 'Stellarium',
        description: 'Sky map and celestial data'
      },
      {
        name: 'Classroom',
        description: 'Interactive classroom lessons'
      },
      {
        name: 'Health',
        description: 'Server health and status endpoints'
      },
      {
        name: 'Glossary',
        description: 'Glossary terms for scientific and heritage terminology'
      },
      {
        name: 'Astronomy',
        description: 'Astronomy events and visibility information powered by AstronomyAPI and NASA (APOD), with results cached in Firebase Firestore'
      },
      {
        name: 'New APIs',
        description: 'Recently added APIs - no authentication required'
      }
    ]
  },
  apis: [
    './src/routes/*.ts',
    './src/controllers/*.ts',
    './src/app.ts'
  ] // Paths to files containing OpenAPI definitions
};

export const swaggerSpec = swaggerJsdoc(swaggerOptions);


# Anantara Backend API

Unified REST API backend for Anantara Web and Mobile applications.

## 🏗️ Architecture

This backend follows a **Service-Controller-Layered Architecture** to ensure separation of concerns and scalability for both Web and Mobile clients.

### Architecture Layers

1. **Routes** → Define API endpoints and HTTP methods
2. **Controllers** → Handle HTTP requests/responses (transport layer)
3. **Services** → Business logic (reusable by both Web and Mobile)
4. **Models** → Database schemas and data access
5. **Middlewares** → Cross-cutting concerns (auth, validation, error handling)

## 📁 Folder Structure

```
backend/
├── src/
│   ├── config/           # Environment variables and configuration
│   ├── controllers/      # HTTP request/response handlers
│   ├── services/         # Business logic (shared by Web & Mobile)
│   ├── models/           # Database schemas
│   ├── middlewares/      # Auth, validation, error handling, device detection
│   ├── routes/           # API endpoint definitions
│   ├── utils/            # Helper functions
│   ├── types/            # TypeScript type definitions
│   ├── dtos/             # Data Transfer Objects (validation schemas)
│   ├── app.ts            # Express app setup
│   └── server.ts         # Server entry point
├── package.json
├── tsconfig.json
├── .env.example
└── README.md
```

## 📂 Folder Responsibilities

### `config/`
- **Purpose**: Centralized configuration management
- **Contains**: Environment variables, database config, JWT secrets, CORS settings
- **Why**: Single source of truth for all configuration, type-safe access

### `controllers/`
- **Purpose**: Handle incoming HTTP requests and send responses
- **Contains**: Request validation, response formatting, error handling
- **Why**: Separates HTTP transport from business logic
- **Example**: `AuthController.register()` handles POST /api/v1/auth/register

### `services/`
- **Purpose**: Core business logic (the "brain")
- **Contains**: Reusable business logic that works for both Web and Mobile
- **Why**: Write logic once, use by both platforms
- **Example**: `AuthService.register()` contains registration logic used by both Web and Mobile

### `models/`
- **Purpose**: Database schemas and data access layer
- **Contains**: ORM/ODM models (Mongoose, Sequelize, Prisma, etc.)
- **Why**: Centralized data structure definitions

### `middlewares/`
- **Purpose**: Cross-cutting concerns
- **Contains**:
  - `auth.ts` - JWT authentication
  - `deviceDetection.ts` - Detects Mobile vs Web requests
  - `errorHandler.ts` - Global error handling
  - `validation.ts` - Request validation
- **Why**: Reusable across all routes

### `routes/`
- **Purpose**: API endpoint definitions
- **Contains**: Route definitions grouped by feature (auth, users, etc.)
- **Why**: Organized, maintainable endpoint structure
- **Example**: `/api/v1/auth/*` routes defined in `auth.routes.ts`

### `utils/`
- **Purpose**: Shared helper functions
- **Contains**: Date formatting, response helpers, logger, etc.
- **Why**: DRY principle - reusable utilities

### `types/`
- **Purpose**: TypeScript type definitions
- **Contains**: Interfaces, types, enums
- **Why**: Type safety and better IDE support

### `dtos/`
- **Purpose**: Data Transfer Objects for validation
- **Contains**: Request/response schemas
- **Why**: Type-safe validation and documentation

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn
- Database (MongoDB, PostgreSQL, MySQL, etc.)

### Installation

```bash
# Install dependencies
npm install

# Copy environment variables
cp .env.example .env

# Edit .env with your configuration
```

### Development

```bash
# Run in development mode (with hot reload)
npm run dev

# Build for production
npm run build

# Run production build
npm start
```

## 🔑 Key Features

### API Versioning
- All routes are versioned: `/api/v1/*`
- Allows backward compatibility when mobile apps aren't updated
- Easy to add `/api/v2/*` when needed

### CORS Configuration
- Configured for both Web and Mobile
- Supports custom origins
- Allows credentials (for JWT tokens)

### Device Detection
- Automatically detects if request is from Mobile or Web
- Available via `req.device` in controllers
- Useful for platform-specific responses

### JWT Authentication
- Token-based auth (works for both Web and Mobile)
- Access tokens and refresh tokens
- No session/cookie dependency

### Error Handling
- Centralized error handling
- Consistent error response format
- Development vs production error details

### API Documentation (Swagger)
- **Interactive API Documentation** available at `/api-docs`
- **OpenAPI 3.0** specification
- **Try it out** - Test endpoints directly from the browser
- **Auto-generated** from JSDoc comments in routes
- **Authentication support** - Test protected endpoints with JWT tokens
- **JSON Schema** available at `/api-docs.json`

#### Accessing Swagger UI

1. Start the server: `npm run dev`
2. Open browser: `http://localhost:7000/api-docs`
3. Explore all endpoints, request/response schemas, and examples
4. Click "Authorize" button to add JWT token for protected endpoints
5. Use "Try it out" to test endpoints directly

#### Adding Swagger Documentation to New Endpoints

Add JSDoc comments with `@swagger` tags to your route files:

```typescript
/**
 * @swagger
 * /your-endpoint:
 *   get:
 *     summary: Your endpoint summary
 *     description: Detailed description
 *     tags: [YourTag]
 *     security:
 *       - bearerAuth: []  # If authentication required
 *     responses:
 *       200:
 *         description: Success response
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/YourSchema'
 */
router.get('/your-endpoint', yourController.handler);
```

The Swagger configuration is in `src/config/swagger.ts` and automatically scans route files for documentation.

## 📡 API Endpoints

### Authentication
- `POST /api/v1/auth/register` - Register new user
- `POST /api/v1/auth/login` - Login user
- `POST /api/v1/auth/refresh` - Refresh access token
- `POST /api/v1/auth/logout` - Logout user

### Users (Protected)
- `GET /api/v1/users/me` - Get current user
- `PATCH /api/v1/users/me` - Update current user
- `GET /api/v1/users/:id` - Get user by ID

### Health Check
- `GET /health` - Server health check

### API Documentation
- `GET /api-docs` - Interactive Swagger UI
- `GET /api-docs.json` - OpenAPI JSON specification

## 🔒 Security Features

- Helmet.js for security headers
- XSS protection
- NoSQL injection protection
- Rate limiting
- JWT token authentication
- Password hashing (bcrypt)

## 📝 Environment Variables

See `.env.example` for all available configuration options.

Key variables:
- `NODE_ENV` - Environment (development/production)
- `PORT` - Server port
- `JWT_SECRET` - Secret for JWT tokens
- `DATABASE_URL` - Database connection string
- `CORS_ORIGIN_WEB` - Allowed web origin
- `CORS_ORIGIN_MOBILE` - Allowed mobile origin (use `*` for all)

## 🧪 Testing

```bash
# Run tests (when implemented)
npm test
```

## 📦 Database Setup

The `models/` directory contains placeholder implementations. You need to:

1. Choose your database (MongoDB, PostgreSQL, etc.)
2. Install the appropriate ORM/ODM (Mongoose, Sequelize, Prisma, etc.)
3. Update the models with actual database schemas
4. Configure database connection in `config/index.ts`

## 🔄 Adding New Features

1. **Create Model** in `models/`
2. **Create Service** in `services/` (business logic)
3. **Create Controller** in `controllers/` (HTTP handling)
4. **Create Routes** in `routes/`
5. **Register Routes** in `routes/index.ts`

## 📚 Best Practices

- **Services contain business logic** - Controllers only handle HTTP
- **Use TypeScript** - Type safety throughout
- **Validate inputs** - Use express-validator
- **Handle errors** - Use asyncHandler and errorHandler
- **Version your API** - Use `/api/v1/`, `/api/v2/`, etc.
- **Document endpoints** - Consider Swagger/OpenAPI

## 🤝 Contributing

1. Follow the layered architecture
2. Write services that work for both Web and Mobile
3. Add proper error handling
4. Include validation
5. Update this README when adding features

## 📄 License

ISC


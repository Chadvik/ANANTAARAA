# Backend Folder Structure

## Complete Directory Tree

```
backend/
├── src/
│   ├── config/
│   │   └── index.ts              # Environment variables & configuration
│   │
│   ├── controllers/              # HTTP request/response handlers
│   │   ├── auth.controller.ts    # Authentication endpoints
│   │   └── user.controller.ts    # User management endpoints
│   │
│   ├── services/                 # Business logic (shared by Web & Mobile)
│   │   ├── auth.service.ts       # Authentication business logic
│   │   └── user.service.ts       # User management business logic
│   │
│   ├── models/                   # Database schemas
│   │   └── user.model.ts         # User database model
│   │
│   ├── middlewares/              # Cross-cutting concerns
│   │   ├── auth.ts               # JWT authentication middleware
│   │   ├── deviceDetection.ts    # Mobile/Web detection
│   │   ├── errorHandler.ts       # Global error handling
│   │   └── validation.ts         # Request validation helpers
│   │
│   ├── routes/                   # API endpoint definitions
│   │   ├── index.ts              # Main router (aggregates all routes)
│   │   ├── auth.routes.ts        # /api/v1/auth/* routes
│   │   └── user.routes.ts        # /api/v1/users/* routes
│   │
│   ├── utils/                    # Helper functions
│   │   ├── logger.ts             # Logging utility
│   │   └── response.ts            # Standardized response helpers
│   │
│   ├── types/                    # TypeScript type definitions
│   │   └── index.ts              # Shared types & interfaces
│   │
│   ├── dtos/                     # Data Transfer Objects
│   │   └── auth.dto.ts           # Auth request/response DTOs
│   │
│   ├── app.ts                    # Express app configuration
│   └── server.ts                 # Server entry point
│
├── package.json                  # Dependencies & scripts
├── tsconfig.json                 # TypeScript configuration
├── .env.example                  # Environment variables template
├── .gitignore                   # Git ignore rules
├── README.md                     # Backend documentation
└── STRUCTURE.md                  # This file
```

## Folder Responsibilities

### 📁 `config/`
**Purpose**: Centralized configuration management  
**Contains**: 
- Environment variable loading
- Type-safe configuration object
- Database connection settings
- JWT secrets
- CORS configuration
- Rate limiting settings

**Why it matters**: Single source of truth for all configuration. Type-safe access prevents runtime errors.

---

### 📁 `controllers/`
**Purpose**: Handle HTTP requests and responses (Transport Layer)  
**Contains**:
- Request parsing
- Response formatting
- HTTP status codes
- Error handling delegation

**Why it matters**: Separates HTTP transport from business logic. Controllers are thin - they only handle HTTP concerns.

**Example Flow**:
```
Request → Controller → Service → Model → Database
Response ← Controller ← Service ← Model ← Database
```

---

### 📁 `services/`
**Purpose**: Business logic layer (The "Brain")  
**Contains**:
- Core business rules
- Data processing
- Business validations
- Reusable logic for both Web and Mobile

**Why it matters**: 
- **Write once, use everywhere**: Same service used by Web and Mobile controllers
- **Testable**: Business logic isolated from HTTP
- **Maintainable**: Changes in one place affect both platforms

**Key Principle**: Services don't know about HTTP. They work with plain data.

---

### 📁 `models/`
**Purpose**: Database schemas and data access  
**Contains**:
- Database schema definitions
- ORM/ODM models (Mongoose, Sequelize, Prisma, etc.)
- Data validation rules
- Database queries

**Why it matters**: Centralized data structure. Single place to define how data is stored and accessed.

---

### 📁 `middlewares/`
**Purpose**: Cross-cutting concerns applied to requests  
**Contains**:

1. **`auth.ts`**: JWT token validation
   - Verifies `Authorization: Bearer <token>` header
   - Works for both Web and Mobile (JWT is platform-agnostic)

2. **`deviceDetection.ts`**: Detects request source
   - Identifies Mobile (iOS/Android) vs Web
   - Available via `req.device` in controllers
   - Useful for platform-specific responses

3. **`errorHandler.ts`**: Global error handling
   - Catches all errors
   - Formats consistent error responses
   - Logs errors appropriately

4. **`validation.ts`**: Request validation
   - Validates request body/params/query
   - Returns consistent validation errors

**Why it matters**: Reusable across all routes. DRY principle.

---

### 📁 `routes/`
**Purpose**: API endpoint definitions  
**Contains**:
- Route definitions grouped by feature
- HTTP method handlers (GET, POST, PUT, DELETE)
- Middleware application
- Route parameters

**Structure**:
- `/api/v1/auth/*` → `auth.routes.ts`
- `/api/v1/users/*` → `user.routes.ts`
- All aggregated in `index.ts`

**Why it matters**: Organized, maintainable endpoint structure. Easy to find and modify routes.

---

### 📁 `utils/`
**Purpose**: Shared helper functions  
**Contains**:
- `logger.ts`: Centralized logging
- `response.ts`: Standardized API responses
- Date formatting, string manipulation, etc.

**Why it matters**: DRY principle. Reusable utilities across the app.

---

### 📁 `types/`
**Purpose**: TypeScript type definitions  
**Contains**:
- Interfaces
- Type aliases
- Enums
- Shared types

**Why it matters**: Type safety. Better IDE support. Prevents bugs.

---

### 📁 `dtos/`
**Purpose**: Data Transfer Objects for validation  
**Contains**:
- Request/response schemas
- Validation rules
- Type definitions for API contracts

**Why it matters**: Type-safe validation. Clear API contracts. Documentation.

---

## Architecture Flow

### Request Flow (Example: User Registration)

```
1. Mobile/Web Client
   POST /api/v1/auth/register
   Body: { email, password, name }

2. Routes (auth.routes.ts)
   → Validates request body
   → Calls AuthController.register()

3. Controller (auth.controller.ts)
   → Parses request
   → Calls AuthService.register()
   → Formats response

4. Service (auth.service.ts)
   → Business logic:
     - Check if user exists
     - Hash password
     - Create user
     - Generate JWT tokens
   → Returns user data

5. Model (user.model.ts)
   → Database operations
   → Saves to database

6. Response flows back:
   Model → Service → Controller → Routes → Client
```

### Why This Architecture?

1. **Separation of Concerns**: Each layer has one responsibility
2. **Reusability**: Services work for both Web and Mobile
3. **Testability**: Each layer can be tested independently
4. **Maintainability**: Changes are localized
5. **Scalability**: Easy to add new features

## Adding a New Feature

To add a new feature (e.g., "Yantras"):

1. **Model**: `models/yantra.model.ts` - Define database schema
2. **Service**: `services/yantra.service.ts` - Business logic
3. **Controller**: `controllers/yantra.controller.ts` - HTTP handling
4. **Routes**: `routes/yantra.routes.ts` - Endpoint definitions
5. **DTOs**: `dtos/yantra.dto.ts` - Request/response types
6. **Register**: Add to `routes/index.ts`

This structure ensures consistency and maintainability.


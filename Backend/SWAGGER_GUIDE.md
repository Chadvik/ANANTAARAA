# Swagger/OpenAPI Documentation Guide

## Overview

This backend includes comprehensive Swagger/OpenAPI documentation that automatically generates interactive API documentation from JSDoc comments in your route files.

## Accessing the Documentation

### Development
- **Swagger UI**: `http://localhost:7000/api-docs`
- **OpenAPI JSON**: `http://localhost:7000/api-docs.json`

### Production
- **Swagger UI**: `https://your-domain.com/api-docs`
- **OpenAPI JSON**: `https://your-domain.com/api-docs.json`

## Features

✅ **Interactive Testing** - Test endpoints directly from the browser  
✅ **Authentication Support** - Add JWT tokens via "Authorize" button  
✅ **Request/Response Examples** - See example payloads for all endpoints  
✅ **Schema Definitions** - View data models and validation rules  
✅ **Auto-Generated** - Documentation updates automatically from code  
✅ **OpenAPI 3.0** - Industry-standard API specification  

## Using Swagger UI

### 1. Viewing Endpoints

- All endpoints are organized by tags (Authentication, Users, etc.)
- Click on any endpoint to expand and see details
- View request parameters, body schemas, and response examples

### 2. Testing Endpoints

1. Click on an endpoint to expand it
2. Click the **"Try it out"** button
3. Fill in required parameters/body
4. Click **"Execute"**
5. View the response below

### 3. Authentication

For protected endpoints:

1. Click the **"Authorize"** button at the top
2. Enter your JWT token: `Bearer <your-token>`
   - Or just enter the token without "Bearer" prefix
3. Click **"Authorize"**
4. Click **"Close"**
5. Now all protected endpoints will use this token

**Getting a Token:**
- Register: `POST /api/v1/auth/register`
- Login: `POST /api/v1/auth/login`
- Copy the `token` from the response
- Use it in the Authorize dialog

### 4. Response Codes

Each endpoint shows all possible response codes:
- **200/201**: Success
- **400**: Validation error
- **401**: Unauthorized (missing/invalid token)
- **404**: Not found
- **500**: Server error

## Adding Documentation to New Endpoints

### Basic Example

```typescript
/**
 * @swagger
 * /api/v1/your-endpoint:
 *   get:
 *     summary: Brief description
 *     description: Detailed description
 *     tags: [YourTag]
 *     responses:
 *       200:
 *         description: Success
 */
router.get('/your-endpoint', controller.handler);
```

### With Authentication

```typescript
/**
 * @swagger
 * /api/v1/protected:
 *   get:
 *     summary: Protected endpoint
 *     tags: [YourTag]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Success
 *       401:
 *         description: Unauthorized
 */
router.get('/protected', authenticate, controller.handler);
```

### With Request Body

```typescript
/**
 * @swagger
 * /api/v1/create:
 *   post:
 *     summary: Create resource
 *     tags: [YourTag]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/YourSchema'
 *           example:
 *             field1: value1
 *             field2: value2
 *     responses:
 *       201:
 *         description: Created
 */
router.post('/create', controller.create);
```

### With Path Parameters

```typescript
/**
 * @swagger
 * /api/v1/resource/{id}:
 *   get:
 *     summary: Get resource by ID
 *     tags: [YourTag]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Resource ID
 *     responses:
 *       200:
 *         description: Success
 */
router.get('/:id', controller.getById);
```

### With Query Parameters

```typescript
/**
 * @swagger
 * /api/v1/search:
 *   get:
 *     summary: Search resources
 *     tags: [YourTag]
 *     parameters:
 *       - in: query
 *         name: q
 *         schema:
 *           type: string
 *         description: Search query
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Page number
 *     responses:
 *       200:
 *         description: Success
 */
router.get('/search', controller.search);
```

## Using Schema References

Define reusable schemas in `src/config/swagger.ts`:

```typescript
components: {
  schemas: {
    YourSchema: {
      type: 'object',
      properties: {
        id: { type: 'string' },
        name: { type: 'string' }
      }
    }
  }
}
```

Then reference in your endpoint:

```typescript
/**
 * @swagger
 * /api/v1/endpoint:
 *   post:
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/YourSchema'
 */
```

## Best Practices

1. **Always document endpoints** - Helps team members and API consumers
2. **Use descriptive summaries** - Clear, concise descriptions
3. **Include examples** - Show real request/response examples
4. **Document all responses** - Include error cases (400, 401, 404, 500)
5. **Use schema references** - Reuse common schemas
6. **Group by tags** - Organize endpoints logically
7. **Keep it updated** - Documentation should match code

## Common Swagger Annotations

### Tags
```typescript
tags: [Authentication, Users, Resources]
```

### Security
```typescript
security:
  - bearerAuth: []  # Requires JWT token
```

### Response Examples
```typescript
responses:
  200:
    content:
      application/json:
        example:
          success: true
          data: { id: "123", name: "Example" }
```

### Required Fields
```typescript
requestBody:
  required: true
  content:
    application/json:
      schema:
        required: [field1, field2]
        properties: { ... }
```

## Troubleshooting

### Documentation not showing up?
- Check that JSDoc comments start with `/**` (not `/*`)
- Verify `@swagger` tag is present
- Ensure route file is included in `swagger.ts` config (`apis` array)
- Restart the server

### Authentication not working?
- Make sure you clicked "Authorize" and entered the token
- Token format: `Bearer <token>` or just `<token>`
- Verify token is valid (not expired)
- Check that endpoint has `security: - bearerAuth: []` in docs

### Schema not found?
- Define schema in `src/config/swagger.ts` under `components.schemas`
- Use correct reference: `$ref: '#/components/schemas/YourSchema'`
- Check spelling matches exactly

## Additional Resources

- [OpenAPI 3.0 Specification](https://swagger.io/specification/)
- [Swagger JSDoc Documentation](https://github.com/Surnet/swagger-jsdoc)
- [Swagger UI Express](https://github.com/scottie1984/swagger-ui-express)


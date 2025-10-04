# API Documentation

Complete API reference for the Starbucks Clone backend.

## Base URL
\`\`\`
http://localhost:5000/api
\`\`\`

## Authentication

Most endpoints require authentication. Include the JWT token in the Authorization header:
\`\`\`
Authorization: Bearer <your-jwt-token>
\`\`\`

## Response Format

All API responses follow this format:
\`\`\`json
{
  "success": true,
  "data": {},
  "message": "Success message"
}
\`\`\`

Error responses:
\`\`\`json
{
  "success": false,
  "message": "Error message",
  "error": "Detailed error (development only)"
}
\`\`\`

## Endpoints

### Authentication

#### Register User
\`\`\`http
POST /api/auth/register
\`\`\`

**Request Body:**
\`\`\`json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123"
}
\`\`\`

**Response:**
\`\`\`json
{
  "success": true,
  "data": {
    "user": {
      "id": "user_id",
      "name": "John Doe",
      "email": "john@example.com",
      "role": "customer"
    },
    "token": "jwt_token"
  }
}
\`\`\`

#### Login User
\`\`\`http
POST /api/auth/login
\`\`\`

**Request Body:**
\`\`\`json
{
  "email": "john@example.com",
  "password": "password123"
}
\`\`\`

#### Get Current User
\`\`\`http
GET /api/auth/me
\`\`\`
*Requires authentication*

#### Update Profile
\`\`\`http
PUT /api/auth/profile
\`\`\`
*Requires authentication*

**Request Body:**
\`\`\`json
{
  "name": "Updated Name",
  "email": "updated@example.com"
}
\`\`\`

#### Change Password
\`\`\`http
PUT /api/auth/change-password
\`\`\`
*Requires authentication*

**Request Body:**
\`\`\`json
{
  "currentPassword": "oldpassword",
  "newPassword": "newpassword"
}
\`\`\`

### Products

#### Get All Products
\`\`\`http
GET /api/products
\`\`\`

**Query Parameters:**
- `category` - Filter by category
- `search` - Search in name and description
- `sort` - Sort by: name, price, createdAt
- `order` - asc or desc
- `page` - Page number (default: 1)
- `limit` - Items per page (default: 10)

**Example:**
\`\`\`http
GET /api/products?category=coffee&search=latte&sort=price&order=asc&page=1&limit=12
\`\`\`

#### Get Single Product
\`\`\`http
GET /api/products/:id
\`\`\`

#### Create Product
\`\`\`http
POST /api/products
\`\`\`
*Requires admin authentication*

**Request Body:**
\`\`\`json
{
  "name": "Caramel Macchiato",
  "description": "Rich espresso with caramel",
  "price": 4.95,
  "category": "coffee",
  "image": "image_url",
  "sizes": [
    {
      "name": "Tall",
      "price": 4.95
    },
    {
      "name": "Grande",
      "price": 5.45
    }
  ],
  "customizations": [
    {
      "name": "Milk Type",
      "options": [
        {
          "name": "Whole Milk",
          "price": 0
        },
        {
          "name": "Almond Milk",
          "price": 0.65
        }
      ]
    }
  ],
  "nutritionalInfo": {
    "calories": 250,
    "fat": 7,
    "carbs": 34,
    "protein": 10
  },
  "inStock": true,
  "featured": false
}
\`\`\`

#### Update Product
\`\`\`http
PUT /api/products/:id
\`\`\`
*Requires admin authentication*

#### Delete Product
\`\`\`http
DELETE /api/products/:id
\`\`\`
*Requires admin authentication*

#### Upload Product Image
\`\`\`http
POST /api/products/:id/image
\`\`\`
*Requires admin authentication*

**Request:** Multipart form data with image file

### Orders

#### Get User Orders
\`\`\`http
GET /api/orders
\`\`\`
*Requires authentication*

**Query Parameters:**
- `status` - Filter by status
- `page` - Page number
- `limit` - Items per page

#### Get Single Order
\`\`\`http
GET /api/orders/:id
\`\`\`
*Requires authentication*

#### Create Order
\`\`\`http
POST /api/orders
\`\`\`
*Requires authentication*

**Request Body:**
\`\`\`json
{
  "items": [
    {
      "product": "product_id",
      "quantity": 2,
      "size": "Grande",
      "customizations": [
        {
          "name": "Milk Type",
          "option": "Almond Milk",
          "price": 0.65
        }
      ]
    }
  ],
  "deliveryInfo": {
    "type": "delivery",
    "address": {
      "street": "123 Main St",
      "city": "Seattle",
      "state": "WA",
      "zipCode": "98101"
    },
    "phoneNumber": "+1234567890",
    "instructions": "Leave at door"
  },
  "notes": "Extra hot please"
}
\`\`\`

#### Update Order Status
\`\`\`http
PUT /api/orders/:id/status
\`\`\`
*Requires admin authentication*

**Request Body:**
\`\`\`json
{
  "status": "preparing"
}
\`\`\`

**Valid statuses:** pending, confirmed, preparing, ready, out-for-delivery, delivered, cancelled

#### Cancel Order
\`\`\`http
PUT /api/orders/:id/cancel
\`\`\`
*Requires authentication*

### Payments

#### Create Payment Intent
\`\`\`http
POST /api/payments/create-payment-intent
\`\`\`
*Requires authentication*

**Request Body:**
\`\`\`json
{
  "amount": 15.99,
  "currency": "usd",
  "orderId": "order_id"
}
\`\`\`

#### Confirm Payment
\`\`\`http
POST /api/payments/confirm-payment
\`\`\`
*Requires authentication*

**Request Body:**
\`\`\`json
{
  "paymentIntentId": "pi_stripe_payment_intent_id",
  "orderData": {
    // Order data object
  }
}
\`\`\`

#### Stripe Webhook
\`\`\`http
POST /api/payments/webhook
\`\`\`
*Webhook endpoint for Stripe events*

#### Get Payment Methods
\`\`\`http
GET /api/payments/payment-methods
\`\`\`
*Requires authentication*

### Users (Admin Only)

#### Get All Users
\`\`\`http
GET /api/users
\`\`\`
*Requires admin authentication*

#### Get Single User
\`\`\`http
GET /api/users/:id
\`\`\`
*Requires admin authentication*

#### Update User Role
\`\`\`http
PUT /api/users/:id/role
\`\`\`
*Requires admin authentication*

**Request Body:**
\`\`\`json
{
  "role": "admin"
}
\`\`\`

#### Delete User
\`\`\`http
DELETE /api/users/:id
\`\`\`
*Requires admin authentication*

## Error Codes

| Code | Description |
|------|-------------|
| 400 | Bad Request - Invalid input data |
| 401 | Unauthorized - Invalid or missing token |
| 403 | Forbidden - Insufficient permissions |
| 404 | Not Found - Resource doesn't exist |
| 409 | Conflict - Resource already exists |
| 422 | Validation Error - Input validation failed |
| 429 | Too Many Requests - Rate limit exceeded |
| 500 | Internal Server Error |

## Rate Limiting

API requests are limited to:
- 100 requests per 15 minutes per IP address
- Authentication endpoints: 5 requests per 15 minutes per IP

## Pagination

Paginated endpoints return:
\`\`\`json
{
  "success": true,
  "data": {
    "items": [],
    "pagination": {
      "currentPage": 1,
      "totalPages": 5,
      "totalItems": 50,
      "hasNext": true,
      "hasPrev": false
    }
  }
}
\`\`\`

## File Uploads

File upload endpoints accept:
- **Formats:** JPG, PNG, GIF
- **Max Size:** 5MB
- **Content-Type:** multipart/form-data

## Webhooks

### Stripe Webhooks

Configure webhook endpoint: `https://yourdomain.com/api/payments/webhook`

**Events:**
- `payment_intent.succeeded`
- `payment_intent.payment_failed`

## Testing

Use these test credentials:

**Admin User:**
- Email: admin@starbucks.com
- Password: admin123

**Stripe Test Cards:**
- Success: 4242424242424242
- Decline: 4000000000000002
- Insufficient funds: 4000000000009995

## Postman Collection

Import the Postman collection for easy API testing:
\`\`\`json
{
  "info": {
    "name": "Starbucks Clone API",
    "schema": "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
  },
  "auth": {
    "type": "bearer",
    "bearer": [
      {
        "key": "token",
        "value": "{{jwt_token}}",
        "type": "string"
      }
    ]
  }
}
\`\`\`

Set environment variables:
- `base_url`: http://localhost:5000/api
- `jwt_token`: Your JWT token after login

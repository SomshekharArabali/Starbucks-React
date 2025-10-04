# Starbucks Backend API

A comprehensive Node.js/Express backend API for the Starbucks clone application with authentication, product management, and order processing.

## Features

- **User Authentication**: JWT-based authentication with registration, login, and profile management
- **Product Management**: CRUD operations for coffee products with categories, pricing, and inventory
- **Order System**: Complete order processing with status tracking and user order history
- **Admin Panel**: Administrative functions for managing users, products, and orders
- **Security**: Helmet, rate limiting, input validation, and password hashing
- **Database**: MongoDB with Mongoose ODM for data modeling

## API Endpoints

### Authentication (`/api/auth`)
- `POST /register` - Register new user
- `POST /login` - User login
- `GET /me` - Get current user profile
- `PUT /profile` - Update user profile
- `POST /change-password` - Change user password

### Products (`/api/products`)
- `GET /` - Get all products (with filtering and pagination)
- `GET /:id` - Get single product
- `POST /` - Create product (Admin only)
- `PUT /:id` - Update product (Admin only)
- `DELETE /:id` - Delete product (Admin only)

### Orders (`/api/orders`)
- `POST /` - Create new order
- `GET /user` - Get current user's orders
- `GET /:id` - Get single order
- `PUT /:id/status` - Update order status (Admin only)
- `GET /` - Get all orders (Admin only)

### Users (`/api/users`)
- `GET /` - Get all users (Admin only)
- `GET /:id` - Get user by ID (Admin only)
- `PUT /:id/status` - Update user status (Admin only)

## Installation & Setup

1. **Install Dependencies**
   \`\`\`bash
   cd server
   npm install
   \`\`\`

2. **Environment Configuration**
   \`\`\`bash
   cp .env.example .env
   \`\`\`
   Update the `.env` file with your configuration:
   - MongoDB connection string
   - JWT secret key
   - Stripe keys (for payment integration)
   - Other environment variables

3. **Database Setup**
   \`\`\`bash
   # Seed the database with sample data
   node utils/seedData.js
   
   # Or create just an admin user
   node scripts/createAdmin.js
   \`\`\`

4. **Start the Server**
   \`\`\`bash
   # Development mode
   npm run dev
   
   # Production mode
   npm start
   \`\`\`

## Environment Variables

\`\`\`env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://localhost:27017/starbucks
JWT_SECRET=your-super-secret-jwt-key
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:3000
STRIPE_SECRET_KEY=sk_test_your_stripe_key
STRIPE_PUBLISHABLE_KEY=pk_test_your_stripe_key
\`\`\`

## Database Models

### User Model
- Personal information (name, email, password)
- Role-based access (user, admin)
- Preferences and delivery addresses
- Account status and activity tracking

### Product Model
- Product details (name, description, price, category)
- Inventory management
- Multiple sizes and customization options
- Nutritional information
- Rating and review system

### Order Model
- Order items with quantities and customizations
- User information and delivery details
- Order status tracking
- Payment information
- Tax and tip calculations

## Security Features

- **Password Hashing**: bcryptjs with salt rounds
- **JWT Authentication**: Secure token-based authentication
- **Input Validation**: express-validator for request validation
- **Rate Limiting**: Protection against brute force attacks
- **CORS Configuration**: Controlled cross-origin requests
- **Helmet**: Security headers for Express apps

## Error Handling

The API includes comprehensive error handling:
- Validation errors with detailed messages
- Authentication and authorization errors
- Database operation errors
- Generic server errors with appropriate HTTP status codes

## Testing

\`\`\`bash
# Run tests (when implemented)
npm test

# Check API health
curl http://localhost:5000/api/health
\`\`\`

## Default Users (After Seeding)

- **Admin**: admin@starbucks.com / admin123
- **User**: test@example.com / test123

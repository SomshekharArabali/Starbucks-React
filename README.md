# Starbucks Clone - Full Stack Application

A complete full-stack Starbucks clone built with React.js frontend and Node.js/Express backend, featuring user authentication, menu management, cart system, and Stripe payment integration.

![Starbucks Clone](client/public/images/app.png)

## 🚀 Features

### Frontend Features
- **Responsive Design**: Mobile-first approach with beautiful UI/UX
- **User Authentication**: Register, login, logout with JWT tokens
- **Product Catalog**: Browse menu items with categories and filters
- **Shopping Cart**: Add/remove items, quantity management, persistent storage
- **Order Management**: Place orders, track status, view history
- **Payment Integration**: Secure payments with Stripe
- **Admin Dashboard**: Manage products, orders, and users (admin only)

### Backend Features
- **RESTful API**: Complete REST API with Express.js
- **Authentication & Authorization**: JWT-based auth with role-based access
- **Database Integration**: MongoDB with Mongoose ODM
- **Payment Processing**: Stripe integration with webhooks
- **Security**: Helmet, rate limiting, input validation
- **File Upload**: Multer for product images
- **Error Handling**: Comprehensive error handling and logging

## 🛠️ Tech Stack

### Frontend
- **React.js** - UI library
- **React Router** - Client-side routing
- **Axios** - HTTP client
- **React Toastify** - Notifications
- **Stripe React** - Payment components

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM
- **JWT** - Authentication
- **Stripe** - Payment processing
- **Multer** - File uploads
- **Helmet** - Security middleware

## 📋 Prerequisites

Before running this application, make sure you have:

- **Node.js** (v14 or higher)
- **npm** or **yarn**
- **MongoDB** (local or cloud)
- **Stripe Account** (for payments)

## 🚀 Quick Start

### 1. Clone the Repository
\`\`\`bash
git clone <repository-url>
cd starbucks-fullstack
\`\`\`

### 2. Install Dependencies
\`\`\`bash
# Install root dependencies
npm install

# Install client dependencies
cd client
npm install

# Install server dependencies
cd ../server
npm install
\`\`\`

### 3. Environment Setup
Create `.env` files in both client and server directories:

**Server (.env)**
\`\`\`env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://localhost:27017/starbucks
JWT_SECRET=your-super-secret-jwt-key
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:3000
STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key
STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret
\`\`\`

**Client (.env)**
\`\`\`env
REACT_APP_STRIPE_PUBLISHABLE_KEY=pk_test_your_stripe_publishable_key
\`\`\`

### 4. Database Setup
\`\`\`bash
# Start MongoDB (if running locally)
mongod

# Create admin user (run from server directory)
cd server
node scripts/createAdmin.js
\`\`\`

### 5. Run the Application
\`\`\`bash
# Start backend (from server directory)
cd server
npm run dev

# Start frontend (from client directory)
cd client
npm start
\`\`\`

The application will be available at:
- **Frontend**: http://localhost:3000
- **Backend**: http://localhost:5000

## 📚 Documentation

- [Setup Guide](docs/SETUP.md) - Detailed setup instructions
- [API Documentation](docs/API.md) - Complete API reference
- [AWS Deployment](docs/AWS_DEPLOYMENT.md) - Deploy to AWS
- [Interview Questions](docs/INTERVIEW_QUESTIONS.md) - Technical interview prep

## 🔐 Default Admin Credentials

After running the admin creation script:
- **Email**: admin@starbucks.com
- **Password**: admin123

## 🧪 Testing

\`\`\`bash
# Run frontend tests
cd client
npm test

# Run backend tests
cd server
npm test
\`\`\`

## 📱 Mobile Support

The application is fully responsive and works on:
- Desktop (1200px+)
- Tablet (768px - 1199px)
- Mobile (320px - 767px)

## 🔒 Security Features

- JWT token authentication
- Password hashing with bcrypt
- Rate limiting
- CORS protection
- Helmet security headers
- Input validation and sanitization
- Secure payment processing

## 🚀 Deployment

See [AWS Deployment Guide](docs/AWS_DEPLOYMENT.md) for detailed deployment instructions.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Starbucks for design inspiration
- Stripe for payment processing
- MongoDB for database solutions
- React community for excellent documentation

## 📞 Support

For support, email support@example.com or create an issue in the repository.

# Detailed Setup Guide

This guide provides step-by-step instructions for setting up the Starbucks Clone application on your local machine.

## Table of Contents
1. [System Requirements](#system-requirements)
2. [Installation Steps](#installation-steps)
3. [Database Configuration](#database-configuration)
4. [Environment Variables](#environment-variables)
5. [Running the Application](#running-the-application)
6. [Troubleshooting](#troubleshooting)

## System Requirements

### Minimum Requirements
- **Node.js**: v14.0.0 or higher
- **npm**: v6.0.0 or higher (comes with Node.js)
- **RAM**: 4GB minimum, 8GB recommended
- **Storage**: 2GB free space
- **OS**: Windows 10, macOS 10.14, or Ubuntu 18.04+

### Recommended Tools
- **Git**: For version control
- **VS Code**: Code editor with extensions
- **MongoDB Compass**: GUI for MongoDB
- **Postman**: API testing tool

## Installation Steps

### 1. Install Node.js and npm

#### Windows
1. Download Node.js from [nodejs.org](https://nodejs.org/)
2. Run the installer and follow the setup wizard
3. Verify installation:
\`\`\`bash
node --version
npm --version
\`\`\`

#### macOS
\`\`\`bash
# Using Homebrew
brew install node

# Or download from nodejs.org
\`\`\`

#### Linux (Ubuntu/Debian)
\`\`\`bash
# Update package index
sudo apt update

# Install Node.js
sudo apt install nodejs npm

# Verify installation
node --version
npm --version
\`\`\`

### 2. Install MongoDB

#### Option A: MongoDB Atlas (Cloud - Recommended)
1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create a free account
3. Create a new cluster
4. Get your connection string
5. Update `MONGODB_URI` in your `.env` file

#### Option B: Local MongoDB Installation

**Windows:**
1. Download MongoDB Community Server from [mongodb.com](https://www.mongodb.com/try/download/community)
2. Run the installer
3. Start MongoDB service

**macOS:**
\`\`\`bash
# Using Homebrew
brew tap mongodb/brew
brew install mongodb-community
brew services start mongodb/brew/mongodb-community
\`\`\`

**Linux:**
\`\`\`bash
# Ubuntu/Debian
wget -qO - https://www.mongodb.org/static/pgp/server-5.0.asc | sudo apt-key add -
echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu focal/mongodb-org/5.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-5.0.list
sudo apt-get update
sudo apt-get install -y mongodb-org
sudo systemctl start mongod
\`\`\`

### 3. Clone and Setup Project

\`\`\`bash
# Clone the repository
git clone <your-repository-url>
cd starbucks-fullstack

# Install root dependencies
npm install

# Install client dependencies
cd client
npm install

# Install server dependencies
cd ../server
npm install

# Return to root directory
cd ..
\`\`\`

## Database Configuration

### 1. Create Database
If using local MongoDB:
\`\`\`bash
# Connect to MongoDB
mongo

# Create database
use starbucks

# Create a test collection
db.test.insertOne({message: "Database created successfully"})

# Exit
exit
\`\`\`

### 2. Create Admin User
\`\`\`bash
# Navigate to server directory
cd server

# Run admin creation script
node scripts/createAdmin.js
\`\`\`

This creates an admin user with:
- Email: admin@starbucks.com
- Password: admin123

### 3. Seed Sample Data (Optional)
\`\`\`bash
# Run seeding script
node scripts/seedProducts.js
\`\`\`

## Environment Variables

### Server Environment Variables (.env in server directory)

Create `server/.env` file:
\`\`\`env
# Server Configuration
NODE_ENV=development
PORT=5000

# Database
MONGODB_URI=mongodb://localhost:27017/starbucks
# For MongoDB Atlas: mongodb+srv://username:password@cluster.mongodb.net/starbucks

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-make-it-long-and-random
JWT_EXPIRES_IN=7d

# CORS
CLIENT_URL=http://localhost:3000

# Stripe Configuration
STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key
STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret

# File Upload (Optional)
UPLOAD_PATH=uploads/
MAX_FILE_SIZE=5242880
\`\`\`

### Client Environment Variables (.env in client directory)

Create `client/.env` file:
\`\`\`env
# Stripe Configuration
REACT_APP_STRIPE_PUBLISHABLE_KEY=pk_test_your_stripe_publishable_key

# API Configuration (Optional - uses proxy by default)
REACT_APP_API_URL=http://localhost:5000/api
\`\`\`

### Getting Stripe Keys

1. Go to [Stripe Dashboard](https://dashboard.stripe.com/)
2. Create an account or log in
3. Navigate to Developers > API keys
4. Copy your publishable and secret keys
5. For webhooks:
   - Go to Developers > Webhooks
   - Add endpoint: `http://localhost:5000/api/payments/webhook`
   - Select events: `payment_intent.succeeded`, `payment_intent.payment_failed`
   - Copy the webhook secret

## Running the Application

### Development Mode

#### Option 1: Run Both Servers Separately
\`\`\`bash
# Terminal 1 - Backend
cd server
npm run dev

# Terminal 2 - Frontend
cd client
npm start
\`\`\`

#### Option 2: Run Both from Root (if configured)
\`\`\`bash
# From root directory
npm run dev
\`\`\`

### Production Mode
\`\`\`bash
# Build frontend
cd client
npm run build

# Start backend in production
cd ../server
NODE_ENV=production npm start
\`\`\`

### Accessing the Application
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000
- **API Health Check**: http://localhost:5000/api/health

## Troubleshooting

### Common Issues

#### 1. Port Already in Use
\`\`\`bash
# Find process using port 3000 or 5000
lsof -ti:3000
lsof -ti:5000

# Kill the process
kill -9 <PID>

# Or use different ports
PORT=3001 npm start  # for frontend
PORT=5001 npm run dev  # for backend
\`\`\`

#### 2. MongoDB Connection Issues
\`\`\`bash
# Check if MongoDB is running
# For local installation:
sudo systemctl status mongod  # Linux
brew services list | grep mongodb  # macOS

# Check connection string format
# Local: mongodb://localhost:27017/starbucks
# Atlas: mongodb+srv://username:password@cluster.mongodb.net/starbucks
\`\`\`

#### 3. Module Not Found Errors
\`\`\`bash
# Clear npm cache
npm cache clean --force

# Delete node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
\`\`\`

#### 4. CORS Issues
- Ensure `CLIENT_URL` in server `.env` matches your frontend URL
- Check that proxy is configured in `client/package.json`

#### 5. Stripe Integration Issues
- Verify API keys are correct and for the right environment (test/live)
- Check webhook endpoint is accessible
- Ensure webhook secret matches

### Environment-Specific Issues

#### Windows
- Use Git Bash or PowerShell for commands
- Ensure Windows Defender isn't blocking Node.js
- Use `npm run dev` instead of `npm run dev` if issues occur

#### macOS
- Install Xcode Command Line Tools: `xcode-select --install`
- Use Homebrew for package management

#### Linux
- Ensure you have build essentials: `sudo apt-get install build-essential`
- Check file permissions for uploaded files

### Performance Optimization

#### Development
\`\`\`bash
# Increase Node.js memory limit
export NODE_OPTIONS="--max-old-space-size=4096"

# Use faster package manager
npm install -g yarn
yarn install  # instead of npm install
\`\`\`

#### Database
- Create indexes for frequently queried fields
- Use MongoDB Compass to monitor performance
- Consider connection pooling for production

### Logging and Debugging

#### Enable Debug Logs
\`\`\`bash
# Server debugging
DEBUG=app:* npm run dev

# MongoDB debugging
DEBUG=mongoose:* npm run dev
\`\`\`

#### Check Application Logs
- Server logs appear in terminal
- Browser console for frontend issues
- Network tab for API call issues

## Next Steps

After successful setup:
1. Explore the admin dashboard at `/dashboard`
2. Test the payment flow with Stripe test cards
3. Review the API documentation
4. Consider deployment to AWS or other cloud providers

For deployment instructions, see [AWS Deployment Guide](AWS_DEPLOYMENT.md).

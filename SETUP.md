# 🚀 Learning Management System - Setup Guide

Complete setup instructions for Phase 2 (Authentication System) of the LMS.

## 📋 Prerequisites

Before starting, ensure you have:

- **Node.js 18+** installed
- **MongoDB** running locally or MongoDB Atlas account
- **Git** for version control
- **Code editor** (VS Code recommended)

## 🔧 Installation Steps

### 1. Clone & Install Dependencies

```bash
# Navigate to project directory
cd learning-management-system

# Install root dependencies
npm install

# Install all dependencies (client + server)
npm run install:all
```

### 2. Environment Configuration

#### Server Environment Setup

Create `server/.env` file:

```env
# Server Configuration
NODE_ENV=development
PORT=5000
CLIENT_URL=http://localhost:3000

# Database Configuration
MONGODB_URI=mongodb://localhost:27017/learning-management-system

# JWT Configuration (CHANGE THESE IN PRODUCTION!)
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production-2024
JWT_EXPIRE=7d
JWT_REFRESH_SECRET=your-refresh-token-secret-change-this-in-production-2024
JWT_REFRESH_EXPIRE=30d

# Cloudinary Configuration (Optional - for file uploads)
CLOUDINARY_CLOUD_NAME=your-cloudinary-cloud-name
CLOUDINARY_API_KEY=your-cloudinary-api-key
CLOUDINARY_API_SECRET=your-cloudinary-api-secret

# Email Configuration (Optional - for notifications)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
FROM_EMAIL=noreply@yourdomain.com
FROM_NAME=Learning Management System

# Frontend URLs (for email templates)
FRONTEND_URL=http://localhost:3000
RESET_PASSWORD_URL=http://localhost:3000/reset-password
VERIFY_EMAIL_URL=http://localhost:3000/verify-email
```

#### Client Environment Setup

Create `client/.env` file:

```env
VITE_API_URL=http://localhost:5000/api
```

### 3. Database Setup

#### Option A: Local MongoDB

1. Install MongoDB Community Edition
2. Start MongoDB service:
   ```bash
   # Windows
   net start MongoDB
   
   # macOS (with Homebrew)
   brew services start mongodb-community
   
   # Linux (systemd)
   sudo systemctl start mongod
   ```

#### Option B: MongoDB Atlas (Cloud)

1. Create account at [MongoDB Atlas](https://cloud.mongodb.com)
2. Create a cluster
3. Get connection string
4. Update `MONGODB_URI` in `.env`

### 4. Email Configuration (Optional)

For email functionality (password reset, verification):

#### Gmail Setup:
1. Enable 2-factor authentication
2. Generate app password
3. Update email settings in `server/.env`

#### SendGrid/Other Services:
Update SMTP settings accordingly in `server/.env`

## 🚀 Running the Application

### Development Mode (Recommended)

```bash
# Run both client and server concurrently
npm run dev
```

This starts:
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000/api

### Separate Terminal Mode

```bash
# Terminal 1 - Server
npm run server:dev

# Terminal 2 - Client  
npm run client:dev
```

## 🧪 Testing the Authentication System

### 1. API Testing Script

```bash
# Run the automated test script
node test-auth.js
```

This tests all authentication endpoints automatically.

### 2. Manual Testing via Frontend

1. **Visit**: http://localhost:3000
2. **Register**: Create a new account
3. **Login**: Test login functionality
4. **Dashboard**: Access protected dashboard
5. **Password Reset**: Test forgot password flow
6. **Profile**: Update user profile

### 3. Testing Authentication Endpoints

#### Register User
```bash
POST http://localhost:5000/api/auth/register
Content-Type: application/json

{
  "firstName": "John",
  "lastName": "Doe", 
  "email": "john@example.com",
  "password": "Test123!@#",
  "role": "student"
}
```

#### Login User
```bash
POST http://localhost:5000/api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "Test123!@#"
}
```

#### Get Current User
```bash
GET http://localhost:5000/api/auth/me
Authorization: Bearer YOUR_JWT_TOKEN
```

## 🎯 Phase 2 Features Implemented

### ✅ Complete Authentication System

- **User Registration** with email verification
- **Secure Login** with JWT tokens
- **Password Reset** via email
- **Profile Management** with avatar upload
- **Role-based Access** (Student/Instructor/Admin)
- **Token Refresh** mechanism
- **Protected Routes** on frontend and backend

### ✅ Security Features

- **Password Hashing** with bcrypt (12 rounds)
- **Input Validation** with Zod and express-validator
- **Rate Limiting** for auth endpoints
- **CORS Protection** with proper headers
- **File Upload Security** with type/size validation
- **JWT Security** with proper expiration

### ✅ Frontend Components

- **Modern UI** with shadcn/ui components
- **Form Handling** with react-hook-form + Zod
- **Theme Support** (Light/Dark/System)
- **Responsive Design** for all devices
- **Error Handling** with user-friendly messages
- **Loading States** and smooth transitions

### ✅ Backend API

- **RESTful Endpoints** following best practices
- **Comprehensive Error Handling** with proper status codes
- **Database Models** with Mongoose validation
- **Email Integration** with HTML templates
- **File Upload** with Cloudinary support
- **API Documentation** ready endpoints

## 🐛 Troubleshooting

### Common Issues

#### 1. MongoDB Connection Error
```
Error: MongooseServerSelectionError
```
**Solution**: 
- Ensure MongoDB is running
- Check connection string in `.env`
- Verify network access for Atlas

#### 2. Email Not Sending
```
Error: Email could not be sent
```
**Solution**:
- Verify SMTP credentials
- Check app password for Gmail
- Ensure 2FA is enabled

#### 3. JWT Token Error
```
Error: Invalid token
```
**Solution**:
- Check JWT_SECRET in `.env`
- Verify token format in requests
- Ensure token hasn't expired

#### 4. CORS Error
```
Error: Access to fetch blocked by CORS
```
**Solution**:
- Verify CLIENT_URL in server `.env`
- Check if both servers are running
- Clear browser cache

### Development Tips

1. **Check Logs**: Monitor server console for errors
2. **Network Tab**: Use browser dev tools to inspect API calls
3. **Database**: Use MongoDB Compass to view data
4. **Postman**: Test API endpoints directly
5. **Environment**: Double-check all `.env` variables

## 📁 Project Structure Overview

```
learning-management-system/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/     # Reusable components
│   │   ├── pages/         # Page components
│   │   ├── context/       # React context
│   │   ├── services/      # API services
│   │   └── utils/         # Utilities
│   └── package.json
├── server/                # Node.js backend
│   ├── controllers/       # Route controllers
│   ├── models/           # Database models
│   ├── routes/           # API routes
│   ├── middleware/       # Custom middleware
│   ├── config/           # Configuration
│   └── package.json
├── test-auth.js          # API testing script
└── README.md
```

## 🔜 What's Next (Phase 3)

Phase 2 ✅ **COMPLETE** - Authentication System

**Coming in Phase 3**: Course Management
- Course CRUD operations
- File upload system
- Course enrollment
- Search and filtering
- Category management

## 🆘 Getting Help

If you encounter issues:

1. **Check logs** in terminal for error messages
2. **Review setup steps** to ensure nothing was missed
3. **Test API endpoints** using the provided test script
4. **Verify environment variables** are correctly set
5. **Check database connection** and permissions

## 🎉 Success Checklist

- [ ] MongoDB connected successfully
- [ ] Server running on port 5000
- [ ] Client running on port 3000
- [ ] User registration works
- [ ] Login/logout functions
- [ ] Protected routes accessible
- [ ] Password reset emails sent (if configured)
- [ ] Profile updates working
- [ ] Theme switching operational

Once all items are checked, your Phase 2 authentication system is fully operational! 🚀

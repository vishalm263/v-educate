# Learning Management System - Backend API

A production-ready Learning Management System built with Node.js, Express, MongoDB, and implementing JWT authentication with role-based access control.

## 🚀 Features

### Authentication & Authorization
- JWT-based authentication with refresh tokens
- Role-based access control (Student, Instructor, Admin)
- Email verification and password reset
- Secure password hashing with bcrypt
- Rate limiting for security

### Course Management
- Complete CRUD operations for courses
- Course categorization and tagging
- File upload (thumbnails, videos, documents)
- Course enrollment system
- Progress tracking
- Course reviews and ratings

### Learning Features
- Multiple lesson types (video, text, quiz, assignment)
- Video streaming with progress tracking
- Interactive quizzes with multiple question types
- Assignment submission system
- Progress analytics and reporting

### File Management
- Cloudinary integration for media storage
- Support for images, videos, and documents
- Automatic file optimization
- Secure file upload with validation

## 🛠 Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT (JSON Web Tokens)
- **File Storage**: Cloudinary
- **Email**: Nodemailer
- **Validation**: Express Validator
- **Security**: Helmet, CORS, Rate Limiting

## 📦 Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd learning-management-system/server
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Configuration**
   ```bash
   cp .env.example .env
   ```
   
   Fill in your environment variables:
   ```env
   NODE_ENV=development
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/learning-management-system
   JWT_SECRET=your-super-secret-jwt-key
   JWT_EXPIRE=7d
   CLOUDINARY_CLOUD_NAME=your-cloudinary-name
   CLOUDINARY_API_KEY=your-cloudinary-key
   CLOUDINARY_API_SECRET=your-cloudinary-secret
   ```

4. **Start the server**
   ```bash
   # Development
   npm run dev
   
   # Production
   npm start
   ```

## 🏗 Project Structure

```
server/
├── config/           # Configuration files
│   ├── database.js   # MongoDB connection
│   ├── cloudinary.js # Cloudinary setup
│   └── email.js      # Email configuration
├── controllers/      # Route controllers
│   ├── authController.js
│   ├── courseController.js
│   ├── lessonController.js
│   ├── userController.js
│   └── enrollmentController.js
├── middleware/       # Custom middleware
│   ├── auth.js       # Authentication middleware
│   ├── validation.js # Input validation
│   ├── upload.js     # File upload handling
│   └── errorHandler.js
├── models/           # Mongoose models
│   ├── User.js
│   ├── Course.js
│   ├── Lesson.js
│   ├── Enrollment.js
│   ├── Progress.js
│   ├── Quiz.js
│   └── Review.js
├── routes/           # API routes
│   ├── auth.js
│   ├── course.js
│   ├── lesson.js
│   ├── user.js
│   └── enrollment.js
├── utils/            # Utility functions
│   ├── generateToken.js
│   ├── sendEmail.js
│   └── validators.js
└── server.js         # Entry point
```

## 🔗 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user
- `PUT /api/auth/profile` - Update profile
- `PUT /api/auth/change-password` - Change password
- `POST /api/auth/forgot-password` - Request password reset
- `POST /api/auth/reset-password` - Reset password
- `POST /api/auth/verify-email` - Verify email
- `POST /api/auth/refresh-token` - Refresh JWT token

### Courses
- `GET /api/courses` - Get all courses (with filters)
- `GET /api/courses/:id` - Get single course
- `POST /api/courses` - Create course (Instructor)
- `PUT /api/courses/:id` - Update course (Instructor)
- `DELETE /api/courses/:id` - Delete course (Instructor)
- `POST /api/courses/:id/enroll` - Enroll in course
- `DELETE /api/courses/:id/enroll` - Unenroll from course
- `GET /api/courses/:id/reviews` - Get course reviews
- `POST /api/courses/:id/reviews` - Add course review

### Lessons
- `GET /api/lessons/course/:courseId` - Get course lessons
- `GET /api/lessons/:id` - Get single lesson
- `POST /api/lessons` - Create lesson (Instructor)
- `PUT /api/lessons/:id` - Update lesson (Instructor)
- `DELETE /api/lessons/:id` - Delete lesson (Instructor)

### Users
- `GET /api/users/profile` - Get user profile
- `PUT /api/users/profile` - Update user profile
- `GET /api/users/enrollments` - Get user enrollments
- `GET /api/users/progress/:courseId` - Get course progress

## 🔒 Security Features

- **JWT Authentication**: Secure token-based authentication
- **Password Hashing**: Bcrypt with salt rounds of 12
- **Rate Limiting**: Prevents brute force attacks
- **Input Validation**: Comprehensive validation using express-validator
- **CORS Protection**: Configured for specific origins
- **Security Headers**: Helmet.js for security headers
- **File Upload Security**: Type and size validation
- **Database Security**: Mongoose schema validation

## 📊 Database Models

### User Model
- Personal information (firstName, lastName, email)
- Authentication data (password, role)
- Profile data (bio, expertise, social links)
- Course relationships (enrolled, created)
- Account status and verification

### Course Model
- Course details (title, description, category, level)
- Instructor and pricing information
- Media (thumbnail, syllabus)
- Enrollment and rating data
- Publication status

### Lesson Model
- Lesson content by type (video, text, quiz, assignment)
- Course and module organization
- Progress tracking data
- Resource attachments

### Enrollment Model
- Student-course relationship
- Progress tracking
- Completion status
- Quiz attempts and assignment submissions

## 🚦 Error Handling

Comprehensive error handling with:
- Custom error classes
- MongoDB error handling
- JWT error handling
- File upload error handling
- Validation error formatting
- Development vs production error responses

## 📈 Performance

- Database indexing for optimal queries
- File upload optimization
- Pagination for large datasets
- Efficient aggregation pipelines
- Memory-efficient file processing

## 🧪 Development

### Available Scripts
- `npm run dev` - Start development server with nodemon
- `npm start` - Start production server
- `npm test` - Run test suite

### Development Guidelines
- Follow RESTful API conventions
- Use async/await for asynchronous operations
- Implement proper error handling
- Add comprehensive validation
- Write descriptive commit messages
- Follow ES6+ syntax

## 🚀 Deployment

1. **Set production environment variables**
2. **Configure MongoDB Atlas or production database**
3. **Set up Cloudinary production account**
4. **Configure email service (Gmail, SendGrid, etc.)**
5. **Deploy to platform (Heroku, AWS, DigitalOcean, etc.)**

### Environment Variables for Production
```env
NODE_ENV=production
PORT=5000
MONGODB_URI=mongodb+srv://...
JWT_SECRET=your-production-secret
CLOUDINARY_CLOUD_NAME=production-cloud
CLIENT_URL=https://yourdomain.com
```

## 📝 API Documentation

For detailed API documentation with request/response examples, visit the API documentation (to be generated with tools like Swagger/OpenAPI).

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## 📄 License

This project is licensed under the MIT License.

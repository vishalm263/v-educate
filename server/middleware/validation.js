import { body, param, query, validationResult } from 'express-validator'

// Middleware to handle validation errors
export const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req)
  
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array().map(error => ({
        field: error.path,
        message: error.msg,
        value: error.value
      }))
    })
  }
  
  next()
}

// User validation rules
export const validateUserRegistration = [
  body('firstName')
    .trim()
    .notEmpty()
    .withMessage('First name is required')
    .isLength({ min: 2, max: 50 })
    .withMessage('First name must be between 2 and 50 characters')
    .matches(/^[a-zA-Z\s]+$/)
    .withMessage('First name can only contain letters and spaces'),
    
  body('lastName')
    .trim()
    .notEmpty()
    .withMessage('Last name is required')
    .isLength({ min: 2, max: 50 })
    .withMessage('Last name must be between 2 and 50 characters')
    .matches(/^[a-zA-Z\s]+$/)
    .withMessage('Last name can only contain letters and spaces'),
    
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email is required')
    .isEmail()
    .withMessage('Please provide a valid email address')
    .normalizeEmail(),
    
  body('password')
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters long')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/)
    .withMessage('Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character'),
    
  body('role')
    .optional()
    .isIn(['student', 'instructor'])
    .withMessage('Role must be either student or instructor'),
    
  handleValidationErrors
]

export const validateUserLogin = [
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email is required')
    .isEmail()
    .withMessage('Please provide a valid email address')
    .normalizeEmail(),
    
  body('password')
    .notEmpty()
    .withMessage('Password is required'),
    
  handleValidationErrors
]

export const validatePasswordChange = [
  body('currentPassword')
    .notEmpty()
    .withMessage('Current password is required'),
    
  body('newPassword')
    .isLength({ min: 8 })
    .withMessage('New password must be at least 8 characters long')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/)
    .withMessage('New password must contain at least one uppercase letter, one lowercase letter, one number, and one special character'),
    
  handleValidationErrors
]

export const validateProfileUpdate = [
  body('firstName')
    .optional()
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('First name must be between 2 and 50 characters')
    .matches(/^[a-zA-Z\s]+$/)
    .withMessage('First name can only contain letters and spaces'),
    
  body('lastName')
    .optional()
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('Last name must be between 2 and 50 characters')
    .matches(/^[a-zA-Z\s]+$/)
    .withMessage('Last name can only contain letters and spaces'),
    
  body('profile.bio')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Bio cannot exceed 500 characters'),
    
  body('profile.expertise')
    .optional()
    .isArray()
    .withMessage('Expertise must be an array'),
    
  body('profile.expertise.*')
    .optional()
    .trim()
    .isLength({ min: 1, max: 50 })
    .withMessage('Each expertise item must be between 1 and 50 characters'),
    
  handleValidationErrors
]

// Course validation rules
export const validateCourseCreation = [
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Course title is required')
    .isLength({ min: 5, max: 100 })
    .withMessage('Course title must be between 5 and 100 characters'),
    
  body('description')
    .trim()
    .notEmpty()
    .withMessage('Course description is required')
    .isLength({ min: 20, max: 2000 })
    .withMessage('Course description must be between 20 and 2000 characters'),
    
  body('category')
    .notEmpty()
    .withMessage('Course category is required')
    .isIn([
      'Programming', 'Web Development', 'Mobile Development', 'Data Science',
      'Machine Learning', 'Artificial Intelligence', 'DevOps', 'Cloud Computing',
      'Cybersecurity', 'UI/UX Design', 'Digital Marketing', 'Business',
      'Photography', 'Music', 'Languages', 'Mathematics', 'Science', 'Other'
    ])
    .withMessage('Invalid course category'),
    
  body('level')
    .notEmpty()
    .withMessage('Course level is required')
    .isIn(['Beginner', 'Intermediate', 'Advanced'])
    .withMessage('Course level must be Beginner, Intermediate, or Advanced'),
    
  body('price')
    .isFloat({ min: 0 })
    .withMessage('Price must be a positive number'),
    
  body('tags')
    .optional()
    .isArray()
    .withMessage('Tags must be an array'),
    
  body('tags.*')
    .optional()
    .trim()
    .isLength({ min: 1, max: 30 })
    .withMessage('Each tag must be between 1 and 30 characters'),
    
  body('requirements')
    .optional()
    .isArray()
    .withMessage('Requirements must be an array'),
    
  body('objectives')
    .optional()
    .isArray()
    .withMessage('Objectives must be an array'),
    
  handleValidationErrors
]

export const validateCourseUpdate = [
  body('title')
    .optional()
    .trim()
    .isLength({ min: 5, max: 100 })
    .withMessage('Course title must be between 5 and 100 characters'),
    
  body('description')
    .optional()
    .trim()
    .isLength({ min: 20, max: 2000 })
    .withMessage('Course description must be between 20 and 2000 characters'),
    
  body('category')
    .optional()
    .isIn([
      'Programming', 'Web Development', 'Mobile Development', 'Data Science',
      'Machine Learning', 'Artificial Intelligence', 'DevOps', 'Cloud Computing',
      'Cybersecurity', 'UI/UX Design', 'Digital Marketing', 'Business',
      'Photography', 'Music', 'Languages', 'Mathematics', 'Science', 'Other'
    ])
    .withMessage('Invalid course category'),
    
  body('level')
    .optional()
    .isIn(['Beginner', 'Intermediate', 'Advanced'])
    .withMessage('Course level must be Beginner, Intermediate, or Advanced'),
    
  body('price')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Price must be a positive number'),
    
  handleValidationErrors
]

// Lesson validation rules
export const validateLessonCreation = [
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Lesson title is required')
    .isLength({ min: 3, max: 100 })
    .withMessage('Lesson title must be between 3 and 100 characters'),
    
  body('description')
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Lesson description cannot exceed 1000 characters'),
    
  body('type')
    .notEmpty()
    .withMessage('Lesson type is required')
    .isIn(['video', 'text', 'quiz', 'assignment'])
    .withMessage('Lesson type must be video, text, quiz, or assignment'),
    
  body('moduleIndex')
    .isInt({ min: 0 })
    .withMessage('Module index must be a non-negative integer'),
    
  body('lessonIndex')
    .isInt({ min: 0 })
    .withMessage('Lesson index must be a non-negative integer'),
    
  body('order')
    .isInt({ min: 1 })
    .withMessage('Lesson order must be a positive integer'),
    
  body('duration')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Duration must be a non-negative integer'),
    
  body('isPreview')
    .optional()
    .isBoolean()
    .withMessage('isPreview must be a boolean'),
    
  handleValidationErrors
]

// Review validation rules
export const validateReviewCreation = [
  body('rating')
    .isInt({ min: 1, max: 5 })
    .withMessage('Rating must be between 1 and 5'),
    
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Review title is required')
    .isLength({ min: 5, max: 100 })
    .withMessage('Review title must be between 5 and 100 characters'),
    
  body('comment')
    .trim()
    .notEmpty()
    .withMessage('Review comment is required')
    .isLength({ min: 10, max: 1000 })
    .withMessage('Review comment must be between 10 and 1000 characters'),
    
  body('pros')
    .optional()
    .isArray()
    .withMessage('Pros must be an array'),
    
  body('cons')
    .optional()
    .isArray()
    .withMessage('Cons must be an array'),
    
  handleValidationErrors
]

// Parameter validation
export const validateObjectId = (paramName) => [
  param(paramName)
    .isMongoId()
    .withMessage(`Invalid ${paramName} ID format`),
  handleValidationErrors
]

// Query validation
export const validatePagination = [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),
    
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100'),
    
  handleValidationErrors
]

export const validateCourseFilters = [
  query('category')
    .optional()
    .isIn([
      'Programming', 'Web Development', 'Mobile Development', 'Data Science',
      'Machine Learning', 'Artificial Intelligence', 'DevOps', 'Cloud Computing',
      'Cybersecurity', 'UI/UX Design', 'Digital Marketing', 'Business',
      'Photography', 'Music', 'Languages', 'Mathematics', 'Science', 'Other'
    ])
    .withMessage('Invalid category filter'),
    
  query('level')
    .optional()
    .isIn(['Beginner', 'Intermediate', 'Advanced'])
    .withMessage('Invalid level filter'),
    
  query('minPrice')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Minimum price must be a non-negative number'),
    
  query('maxPrice')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Maximum price must be a non-negative number'),
    
  query('search')
    .optional()
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('Search query must be between 1 and 100 characters'),
    
  handleValidationErrors
]

// Email validation
export const validateEmail = [
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email is required')
    .isEmail()
    .withMessage('Please provide a valid email address')
    .normalizeEmail(),
    
  handleValidationErrors
]

// File upload validation
export const validateFileUpload = (allowedTypes, maxSize) => {
  return (req, res, next) => {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No file uploaded'
      })
    }
    
    // Check file type
    if (allowedTypes && !allowedTypes.includes(req.file.mimetype)) {
      return res.status(400).json({
        success: false,
        message: `Invalid file type. Allowed types: ${allowedTypes.join(', ')}`
      })
    }
    
    // Check file size
    if (maxSize && req.file.size > maxSize) {
      return res.status(400).json({
        success: false,
        message: `File size too large. Maximum size: ${maxSize / (1024 * 1024)}MB`
      })
    }
    
    next()
  }
}

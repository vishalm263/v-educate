import jwt from 'jsonwebtoken'
import User from '../models/User.js'

// Protect routes - verify JWT token
export const protect = async (req, res, next) => {
  try {
    let token

    // Check for token in Authorization header
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1]
    }

    // Check if token exists
    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized to access this route'
      })
    }

    try {
      // Verify token
      const decoded = jwt.verify(token, process.env.JWT_SECRET)

      // Get user from token
      const user = await User.findById(decoded.id).select('-password')

      if (!user) {
        return res.status(401).json({
          success: false,
          message: 'User not found'
        })
      }

      // Check if user is active
      if (!user.isActive) {
        return res.status(401).json({
          success: false,
          message: 'User account is deactivated'
        })
      }

      // Add user to request object
      req.user = user
      next()
    } catch (error) {
      return res.status(401).json({
        success: false,
        message: 'Token is not valid'
      })
    }
  } catch (error) {
    console.error('Auth middleware error:', error)
    return res.status(500).json({
      success: false,
      message: 'Server error in authentication'
    })
  }
}

// Authorize specific roles
export const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'User not authenticated'
      })
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `User role '${req.user.role}' is not authorized to access this route`
      })
    }

    next()
  }
}

// Optional authentication - doesn't fail if no token
export const optionalAuth = async (req, res, next) => {
  try {
    let token

    // Check for token in Authorization header
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1]
    }

    if (token) {
      try {
        // Verify token
        const decoded = jwt.verify(token, process.env.JWT_SECRET)

        // Get user from token
        const user = await User.findById(decoded.id).select('-password')

        if (user && user.isActive) {
          req.user = user
        }
      } catch (error) {
        // Token invalid, but continue without user
        console.log('Invalid token in optional auth:', error.message)
      }
    }

    next()
  } catch (error) {
    console.error('Optional auth middleware error:', error)
    next()
  }
}

// Check if user owns the resource
export const checkOwnership = (resourceType) => {
  return async (req, res, next) => {
    try {
      const resourceId = req.params.id
      let resource

      switch (resourceType) {
        case 'course':
          const Course = (await import('../models/Course.js')).default
          resource = await Course.findById(resourceId)
          break
        case 'lesson':
          const Lesson = (await import('../models/Lesson.js')).default
          resource = await Lesson.findById(resourceId).populate('courseId')
          break
        default:
          return res.status(400).json({
            success: false,
            message: 'Invalid resource type'
          })
      }

      if (!resource) {
        return res.status(404).json({
          success: false,
          message: `${resourceType} not found`
        })
      }

      // Check ownership based on resource type
      let isOwner = false
      
      if (resourceType === 'course') {
        isOwner = resource.instructor.toString() === req.user._id.toString()
      } else if (resourceType === 'lesson') {
        isOwner = resource.courseId.instructor.toString() === req.user._id.toString()
      }

      if (!isOwner && req.user.role !== 'admin') {
        return res.status(403).json({
          success: false,
          message: 'Not authorized to access this resource'
        })
      }

      // Add resource to request for use in controller
      req.resource = resource
      next()
    } catch (error) {
      console.error('Ownership check error:', error)
      return res.status(500).json({
        success: false,
        message: 'Server error checking ownership'
      })
    }
  }
}

// Check enrollment for course access
export const checkEnrollment = async (req, res, next) => {
  try {
    const courseId = req.params.courseId || req.params.id
    const userId = req.user._id

    const Enrollment = (await import('../models/Enrollment.js')).default
    const enrollment = await Enrollment.findOne({
      student: userId,
      course: courseId,
      status: { $in: ['active', 'completed'] }
    })

    if (!enrollment) {
      return res.status(403).json({
        success: false,
        message: 'You are not enrolled in this course'
      })
    }

    // Add enrollment to request for use in controller
    req.enrollment = enrollment
    next()
  } catch (error) {
    console.error('Enrollment check error:', error)
    return res.status(500).json({
      success: false,
      message: 'Server error checking enrollment'
    })
  }
}

// Rate limiting for sensitive operations
export const sensitiveOperationLimit = (req, res, next) => {
  // This would integrate with redis in production
  // For now, we'll just pass through
  next()
}

// Middleware to update last login
export const updateLastLogin = async (req, res, next) => {
  try {
    if (req.user) {
      await User.findByIdAndUpdate(req.user._id, {
        lastLogin: new Date()
      })
    }
    next()
  } catch (error) {
    console.error('Update last login error:', error)
    next()
  }
}

import User from '../models/User.js'
import Course from '../models/Course.js'
import Enrollment from '../models/Enrollment.js'
import { uploadToCloudinary, deleteFromCloudinary } from '../config/cloudinary.js'

// @desc    Get user profile by ID
// @route   GET /api/users/:id
// @access  Public
export const getUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
      .select('-email -isActive -lastLogin')
      .populate('createdCourses', 'title description thumbnail rating enrollmentCount')

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      })
    }

    // If user is an instructor, include course statistics
    let stats = {}
    if (user.role === 'instructor') {
      const courses = await Course.find({ instructor: user._id })
      stats = {
        totalCourses: courses.length,
        totalStudents: courses.reduce((sum, course) => sum + course.enrollmentCount, 0),
        averageRating: courses.length > 0 
          ? courses.reduce((sum, course) => sum + course.rating.average, 0) / courses.length 
          : 0
      }
    }

    res.json({
      success: true,
      data: {
        user: user.toJSON(),
        stats
      }
    })
  } catch (error) {
    console.error('Get user profile error:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to get user profile'
    })
  }
}

// @desc    Get all users (Admin only)
// @route   GET /api/users
// @access  Private/Admin
export const getUsers = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1
    const limit = parseInt(req.query.limit) || 10
    const skip = (page - 1) * limit

    // Build query
    const query = {}
    if (req.query.role) query.role = req.query.role
    if (req.query.isActive !== undefined) query.isActive = req.query.isActive === 'true'
    if (req.query.isEmailVerified !== undefined) query.isEmailVerified = req.query.isEmailVerified === 'true'

    // Search functionality
    if (req.query.search) {
      const searchRegex = new RegExp(req.query.search, 'i')
      query.$or = [
        { firstName: searchRegex },
        { lastName: searchRegex },
        { email: searchRegex }
      ]
    }

    const users = await User.find(query)
      .select('-password')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)

    const total = await User.countDocuments(query)

    res.json({
      success: true,
      data: {
        users,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit)
        }
      }
    })
  } catch (error) {
    console.error('Get users error:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to get users'
    })
  }
}

// @desc    Update user (Admin only)
// @route   PUT /api/users/:id
// @access  Private/Admin
export const updateUser = async (req, res) => {
  try {
    const updates = {}
    const allowedFields = ['firstName', 'lastName', 'role', 'isActive', 'profile']

    // Only include allowed fields
    allowedFields.forEach(field => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field]
      }
    })

    const user = await User.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true, runValidators: true }
    )

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      })
    }

    res.json({
      success: true,
      message: 'User updated successfully',
      data: {
        user: user.toJSON()
      }
    })
  } catch (error) {
    console.error('Update user error:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to update user',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    })
  }
}

// @desc    Delete user (Admin only)
// @route   DELETE /api/users/:id
// @access  Private/Admin
export const deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id)

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      })
    }

    // Prevent admin from deleting themselves
    if (user._id.toString() === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: 'You cannot delete your own account'
      })
    }

    // Delete user's avatar from Cloudinary
    if (user.avatar && user.avatar.public_id) {
      await deleteFromCloudinary(user.avatar.public_id)
    }

    // Handle instructor deletion
    if (user.role === 'instructor') {
      // You might want to transfer courses to another instructor
      // For now, we'll unpublish their courses
      await Course.updateMany(
        { instructor: user._id },
        { isPublished: false }
      )
    }

    // Delete user enrollments
    await Enrollment.deleteMany({ student: user._id })

    // Delete the user
    await User.findByIdAndDelete(req.params.id)

    res.json({
      success: true,
      message: 'User deleted successfully'
    })
  } catch (error) {
    console.error('Delete user error:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to delete user'
    })
  }
}

// @desc    Get user enrollments
// @route   GET /api/users/:id/enrollments
// @access  Private (Own enrollments or Admin)
export const getUserEnrollments = async (req, res) => {
  try {
    const userId = req.params.id

    // Check if user is accessing their own enrollments or is admin
    if (userId !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to access these enrollments'
      })
    }

    const page = parseInt(req.query.page) || 1
    const limit = parseInt(req.query.limit) || 10
    const status = req.query.status

    const enrollments = await Enrollment.getUserEnrollments(userId, status)
      .skip((page - 1) * limit)
      .limit(limit)

    const total = await Enrollment.countDocuments({
      student: userId,
      ...(status && { status })
    })

    res.json({
      success: true,
      data: {
        enrollments,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit)
        }
      }
    })
  } catch (error) {
    console.error('Get user enrollments error:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to get user enrollments'
    })
  }
}

// @desc    Get user created courses (Instructors)
// @route   GET /api/users/:id/courses
// @access  Private (Own courses or Admin)
export const getUserCourses = async (req, res) => {
  try {
    const userId = req.params.id

    // Check if user is accessing their own courses or is admin
    if (userId !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to access these courses'
      })
    }

    const page = parseInt(req.query.page) || 1
    const limit = parseInt(req.query.limit) || 10
    const skip = (page - 1) * limit

    const query = { instructor: userId }
    if (req.query.isPublished !== undefined) {
      query.isPublished = req.query.isPublished === 'true'
    }

    const courses = await Course.find(query)
      .populate('instructor', 'firstName lastName')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)

    const total = await Course.countDocuments(query)

    res.json({
      success: true,
      data: {
        courses,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit)
        }
      }
    })
  } catch (error) {
    console.error('Get user courses error:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to get user courses'
    })
  }
}

// @desc    Get user statistics
// @route   GET /api/users/:id/stats
// @access  Private (Own stats or Admin)
export const getUserStats = async (req, res) => {
  try {
    const userId = req.params.id

    // Check if user is accessing their own stats or is admin
    if (userId !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to access these statistics'
      })
    }

    const user = await User.findById(userId)
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      })
    }

    let stats = {}

    if (user.role === 'student') {
      // Student statistics
      const enrollments = await Enrollment.find({ student: userId })
      const completedCourses = enrollments.filter(e => e.status === 'completed')
      const totalProgress = enrollments.reduce((sum, e) => sum + e.progress, 0)
      const averageProgress = enrollments.length > 0 ? totalProgress / enrollments.length : 0

      stats = {
        enrolledCourses: enrollments.length,
        completedCourses: completedCourses.length,
        averageProgress: Math.round(averageProgress),
        totalTimeSpent: enrollments.reduce((sum, e) => sum + e.totalTimeSpent, 0),
        certificatesEarned: completedCourses.length
      }
    } else if (user.role === 'instructor') {
      // Instructor statistics
      const courses = await Course.find({ instructor: userId })
      const publishedCourses = courses.filter(c => c.isPublished)
      const totalStudents = courses.reduce((sum, c) => sum + c.enrollmentCount, 0)
      const totalRevenue = courses.reduce((sum, c) => sum + (c.price * c.enrollmentCount), 0)
      const averageRating = courses.length > 0 
        ? courses.reduce((sum, c) => sum + c.rating.average, 0) / courses.length 
        : 0

      stats = {
        totalCourses: courses.length,
        publishedCourses: publishedCourses.length,
        totalStudents,
        totalRevenue,
        averageRating: Math.round(averageRating * 10) / 10
      }
    }

    res.json({
      success: true,
      data: {
        stats,
        user: {
          role: user.role,
          createdAt: user.createdAt,
          lastLogin: user.lastLogin
        }
      }
    })
  } catch (error) {
    console.error('Get user stats error:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to get user statistics'
    })
  }
}

// @desc    Toggle user active status (Admin only)
// @route   PATCH /api/users/:id/toggle-status
// @access  Private/Admin
export const toggleUserStatus = async (req, res) => {
  try {
    const user = await User.findById(req.params.id)

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      })
    }

    // Prevent admin from deactivating themselves
    if (user._id.toString() === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: 'You cannot deactivate your own account'
      })
    }

    user.isActive = !user.isActive
    await user.save()

    res.json({
      success: true,
      message: `User ${user.isActive ? 'activated' : 'deactivated'} successfully`,
      data: {
        user: user.toJSON()
      }
    })
  } catch (error) {
    console.error('Toggle user status error:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to toggle user status'
    })
  }
}

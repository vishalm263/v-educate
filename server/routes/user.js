import express from 'express'
import {
  getUserProfile,
  getUsers,
  updateUser,
  deleteUser,
  getUserEnrollments,
  getUserCourses,
  getUserStats,
  toggleUserStatus
} from '../controllers/userController.js'
import {
  validateObjectId,
  validatePagination,
  validateProfileUpdate
} from '../middleware/validation.js'
import { protect, authorize } from '../middleware/auth.js'

const router = express.Router()

// Public routes
router.get('/:id', validateObjectId('id'), getUserProfile)

// Protected routes - User
router.get('/:id/enrollments', protect, validateObjectId('id'), validatePagination, getUserEnrollments)
router.get('/:id/courses', protect, validateObjectId('id'), validatePagination, getUserCourses)
router.get('/:id/stats', protect, validateObjectId('id'), getUserStats)

// Protected routes - Admin only
router.get('/', protect, authorize('admin'), validatePagination, getUsers)
router.put('/:id', protect, authorize('admin'), validateObjectId('id'), validateProfileUpdate, updateUser)
router.delete('/:id', protect, authorize('admin'), validateObjectId('id'), deleteUser)
router.patch('/:id/toggle-status', protect, authorize('admin'), validateObjectId('id'), toggleUserStatus)

export default router

import express from 'express'
import {
  enrollInCourse,
  unenrollFromCourse,
  getMyEnrollments,
  getEnrollmentById,
  updateEnrollmentProgress,
  getCourseEnrollments
} from '../controllers/enrollmentController.js'
import {
  validateObjectId,
  validatePagination
} from '../middleware/validation.js'
import { 
  protect, 
  authorize, 
  checkOwnership 
} from '../middleware/auth.js'

const router = express.Router()

// Protected routes - Student
router.post('/course/:courseId', protect, validateObjectId('courseId'), enrollInCourse)
router.delete('/course/:courseId', protect, validateObjectId('courseId'), unenrollFromCourse)
router.get('/my-enrollments', protect, validatePagination, getMyEnrollments)
router.get('/:id', protect, validateObjectId('id'), getEnrollmentById)
router.put('/:id/progress', protect, validateObjectId('id'), updateEnrollmentProgress)

// Protected routes - Instructor/Admin
router.get('/course/:courseId', protect, authorize('instructor', 'admin'), validateObjectId('courseId'), validatePagination, getCourseEnrollments)

export default router

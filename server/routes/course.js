import express from 'express'
import {
  getCourses,
  getCourseById,
  createCourse,
  updateCourse,
  deleteCourse,
  uploadCourseThumbnail,
  enrollCourse,
  unenrollCourse,
  getEnrolledCourses,
  getCreatedCourses,
  getCourseReviews,
  addCourseReview,
  updateCourseReview,
  deleteCourseReview,
  getCourseCategories,
  searchCourses,
  publishCourse,
  unpublishCourse,
  getCourseStats
} from '../controllers/courseController.js'
import {
  validateCourseCreation,
  validateCourseUpdate,
  validateReviewCreation,
  validateObjectId,
  validatePagination,
  validateCourseFilters
} from '../middleware/validation.js'
import { 
  protect, 
  authorize, 
  checkOwnership, 
  checkEnrollment,
  optionalAuth 
} from '../middleware/auth.js'
import { uploadThumbnail, handleUploadError } from '../middleware/upload.js'

const router = express.Router()

// Public routes
router.get('/', validatePagination, validateCourseFilters, optionalAuth, getCourses)
router.get('/categories', getCourseCategories)
router.get('/search', validatePagination, optionalAuth, searchCourses)
router.get('/:id', validateObjectId('id'), optionalAuth, getCourseById)
router.get('/:id/reviews', validateObjectId('id'), validatePagination, getCourseReviews)

// Protected routes - Student
router.post('/:id/enroll', protect, validateObjectId('id'), enrollCourse)
router.delete('/:id/enroll', protect, validateObjectId('id'), unenrollCourse)
router.get('/enrolled/my-courses', protect, getEnrolledCourses)
router.post('/:id/reviews', protect, checkEnrollment, validateObjectId('id'), validateReviewCreation, addCourseReview)
router.put('/:courseId/reviews/:reviewId', protect, validateObjectId('courseId'), validateObjectId('reviewId'), updateCourseReview)
router.delete('/:courseId/reviews/:reviewId', protect, validateObjectId('courseId'), validateObjectId('reviewId'), deleteCourseReview)

// Protected routes - Instructor
router.post('/', protect, authorize('instructor', 'admin'), validateCourseCreation, createCourse)
router.put('/:id', protect, checkOwnership('course'), validateCourseUpdate, updateCourse)
router.delete('/:id', protect, checkOwnership('course'), deleteCourse)
router.post('/:id/thumbnail', protect, checkOwnership('course'), uploadThumbnail, handleUploadError, uploadCourseThumbnail)
router.get('/created/my-courses', protect, authorize('instructor', 'admin'), getCreatedCourses)
router.put('/:id/publish', protect, checkOwnership('course'), publishCourse)
router.put('/:id/unpublish', protect, checkOwnership('course'), unpublishCourse)
router.get('/:id/stats', protect, checkOwnership('course'), getCourseStats)

export default router

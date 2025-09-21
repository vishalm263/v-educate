import express from 'express'
import {
  getLessonsByCourse,
  getLessonById,
  createLesson,
  updateLesson,
  deleteLesson,
  uploadLessonVideo,
  updateLessonProgress
} from '../controllers/lessonController.js'
import {
  validateLessonCreation,
  validateObjectId,
  validatePagination
} from '../middleware/validation.js'
import { 
  protect, 
  authorize, 
  checkOwnership, 
  checkEnrollment 
} from '../middleware/auth.js'
import { uploadVideo, handleUploadError } from '../middleware/upload.js'

const router = express.Router()

// Public routes (for preview lessons)
router.get('/course/:courseId', validateObjectId('courseId'), validatePagination, getLessonsByCourse)

// Protected routes - Student (enrolled)
router.get('/:id', protect, validateObjectId('id'), getLessonById)
router.put('/:id/progress', protect, validateObjectId('id'), updateLessonProgress)

// Protected routes - Instructor
router.post('/', protect, authorize('instructor', 'admin'), validateLessonCreation, createLesson)
router.put('/:id', protect, checkOwnership('lesson'), validateLessonCreation, updateLesson)
router.delete('/:id', protect, checkOwnership('lesson'), deleteLesson)
router.post('/:id/video', protect, checkOwnership('lesson'), uploadVideo, handleUploadError, uploadLessonVideo)

export default router

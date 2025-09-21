import express from 'express'
import {
  register,
  login,
  getCurrentUser,
  updateProfile,
  changePassword,
  forgotPassword,
  resetPassword,
  verifyEmail,
  resendVerification,
  refreshToken,
  logout
} from '../controllers/authController.js'
import {
  validateUserRegistration,
  validateUserLogin,
  validatePasswordChange,
  validateProfileUpdate,
  validateEmail
} from '../middleware/validation.js'
import { protect, updateLastLogin } from '../middleware/auth.js'
import { uploadAvatar, handleUploadError } from '../middleware/upload.js'

const router = express.Router()

// Public routes
router.post('/register', validateUserRegistration, register)
router.post('/login', validateUserLogin, login)
router.post('/forgot-password', validateEmail, forgotPassword)
router.post('/reset-password', resetPassword)
router.post('/verify-email', verifyEmail)
router.post('/resend-verification', validateEmail, resendVerification)
router.post('/refresh-token', refreshToken)

// Protected routes
router.get('/me', protect, updateLastLogin, getCurrentUser)
router.put('/profile', protect, validateProfileUpdate, updateProfile)
router.put('/avatar', protect, uploadAvatar, handleUploadError, updateProfile)
router.put('/change-password', protect, validatePasswordChange, changePassword)
router.post('/logout', protect, logout)

export default router

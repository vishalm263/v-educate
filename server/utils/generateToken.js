import jwt from 'jsonwebtoken'

// Generate JWT token
export const generateToken = (payload, expiresIn = process.env.JWT_EXPIRE || '7d') => {
  return jwt.sign(payload, process.env.JWT_SECRET, {
    expiresIn
  })
}

// Generate refresh token
export const generateRefreshToken = (payload) => {
  return jwt.sign(
    payload, 
    process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET,
    {
      expiresIn: process.env.JWT_REFRESH_EXPIRE || '30d'
    }
  )
}

// Verify token
export const verifyToken = (token, secret = process.env.JWT_SECRET) => {
  try {
    return jwt.verify(token, secret)
  } catch (error) {
    throw new Error('Invalid token')
  }
}

// Generate tokens for user
export const generateTokensForUser = (user) => {
  const payload = {
    id: user._id,
    email: user.email,
    role: user.role
  }

  const accessToken = generateToken(payload)
  const refreshToken = generateRefreshToken({ id: user._id })

  return {
    accessToken,
    refreshToken
  }
}

// Generate email verification token
export const generateEmailVerificationToken = () => {
  return jwt.sign(
    { type: 'email_verification' },
    process.env.JWT_SECRET,
    { expiresIn: '24h' }
  )
}

// Generate password reset token
export const generatePasswordResetToken = (userId) => {
  return jwt.sign(
    { 
      id: userId, 
      type: 'password_reset',
      timestamp: Date.now()
    },
    process.env.JWT_SECRET,
    { expiresIn: '10m' }
  )
}

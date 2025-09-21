import nodemailer from 'nodemailer'

// Create reusable transporter object using SMTP transport
const createTransporter = () => {
  return nodemailer.createTransporter({
    host: process.env.SMTP_HOST,
    port: process.env.SMTP_PORT,
    secure: false, // true for 465, false for other ports
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  })
}

// Send email
export const sendEmail = async (options) => {
  try {
    const transporter = createTransporter()

    const mailOptions = {
      from: `${process.env.FROM_NAME} <${process.env.FROM_EMAIL}>`,
      to: options.email,
      subject: options.subject,
      html: options.html,
    }

    const info = await transporter.sendMail(mailOptions)
    console.log('Email sent: ', info.messageId)
    return info
  } catch (error) {
    console.error('Email sending failed:', error)
    throw new Error('Email could not be sent')
  }
}

// Email templates
export const emailTemplates = {
  // Welcome email template
  welcome: (firstName) => ({
    subject: 'Welcome to Learning Management System',
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>Welcome to LMS</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #3b82f6; color: white; padding: 20px; text-align: center; }
          .content { padding: 20px; }
          .button { display: inline-block; background: #3b82f6; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Welcome to LMS</h1>
          </div>
          <div class="content">
            <h2>Hello ${firstName}!</h2>
            <p>Welcome to our Learning Management System. We're excited to have you on board!</p>
            <p>You can now access all our courses and start your learning journey.</p>
            <p><a href="${process.env.FRONTEND_URL}/courses" class="button">Browse Courses</a></p>
            <p>Best regards,<br>LMS Team</p>
          </div>
        </div>
      </body>
      </html>
    `
  }),

  // Email verification template
  verifyEmail: (firstName, verificationToken) => ({
    subject: 'Verify Your Email Address',
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>Verify Email</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #3b82f6; color: white; padding: 20px; text-align: center; }
          .content { padding: 20px; }
          .button { display: inline-block; background: #3b82f6; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Verify Your Email</h1>
          </div>
          <div class="content">
            <h2>Hello ${firstName}!</h2>
            <p>Please verify your email address by clicking the button below:</p>
            <p><a href="${process.env.VERIFY_EMAIL_URL}?token=${verificationToken}" class="button">Verify Email</a></p>
            <p>If you didn't create an account, please ignore this email.</p>
            <p>Best regards,<br>LMS Team</p>
          </div>
        </div>
      </body>
      </html>
    `
  }),

  // Password reset template
  resetPassword: (firstName, resetToken) => ({
    subject: 'Password Reset Request',
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>Reset Password</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #3b82f6; color: white; padding: 20px; text-align: center; }
          .content { padding: 20px; }
          .button { display: inline-block; background: #3b82f6; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Reset Your Password</h1>
          </div>
          <div class="content">
            <h2>Hello ${firstName}!</h2>
            <p>You requested a password reset. Click the button below to reset your password:</p>
            <p><a href="${process.env.RESET_PASSWORD_URL}?token=${resetToken}" class="button">Reset Password</a></p>
            <p>This link will expire in 10 minutes.</p>
            <p>If you didn't request this, please ignore this email.</p>
            <p>Best regards,<br>LMS Team</p>
          </div>
        </div>
      </body>
      </html>
    `
  }),

  // Course enrollment confirmation
  courseEnrollment: (firstName, courseName) => ({
    subject: `You've enrolled in ${courseName}`,
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>Course Enrollment</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #3b82f6; color: white; padding: 20px; text-align: center; }
          .content { padding: 20px; }
          .button { display: inline-block; background: #3b82f6; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Course Enrollment Confirmed</h1>
          </div>
          <div class="content">
            <h2>Hello ${firstName}!</h2>
            <p>Congratulations! You've successfully enrolled in <strong>${courseName}</strong>.</p>
            <p>You can now access all course materials and start learning.</p>
            <p><a href="${process.env.FRONTEND_URL}/dashboard" class="button">Go to Dashboard</a></p>
            <p>Best regards,<br>LMS Team</p>
          </div>
        </div>
      </body>
      </html>
    `
  })
}

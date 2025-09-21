import mongoose from 'mongoose'

const enrollmentSchema = new mongoose.Schema({
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Student is required']
  },
  course: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course',
    required: [true, 'Course is required']
  },
  enrolledAt: {
    type: Date,
    default: Date.now
  },
  completedAt: {
    type: Date
  },
  progress: {
    type: Number,
    default: 0,
    min: 0,
    max: 100
  },
  lastAccessedAt: {
    type: Date,
    default: Date.now
  },
  currentLesson: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Lesson'
  },
  completedLessons: [{
    lesson: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Lesson'
    },
    completedAt: {
      type: Date,
      default: Date.now
    },
    timeSpent: {
      type: Number, // in minutes
      default: 0
    }
  }],
  quizAttempts: [{
    lesson: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Lesson'
    },
    attemptNumber: {
      type: Number,
      required: true
    },
    score: {
      type: Number,
      required: true,
      min: 0,
      max: 100
    },
    totalQuestions: {
      type: Number,
      required: true
    },
    correctAnswers: {
      type: Number,
      required: true
    },
    timeSpent: {
      type: Number, // in minutes
      required: true
    },
    answers: [{
      questionId: String,
      answer: String,
      isCorrect: Boolean,
      points: Number
    }],
    completedAt: {
      type: Date,
      default: Date.now
    }
  }],
  assignmentSubmissions: [{
    lesson: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Lesson'
    },
    submissionText: String,
    files: [{
      name: String,
      public_id: String,
      url: String,
      type: String,
      size: Number
    }],
    submittedAt: {
      type: Date,
      default: Date.now
    },
    grade: {
      score: Number,
      maxScore: Number,
      feedback: String,
      gradedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      },
      gradedAt: Date
    },
    status: {
      type: String,
      enum: ['submitted', 'graded', 'returned', 'resubmitted'],
      default: 'submitted'
    }
  }],
  totalTimeSpent: {
    type: Number, // in minutes
    default: 0
  },
  status: {
    type: String,
    enum: ['active', 'completed', 'dropped', 'paused'],
    default: 'active'
  },
  certificate: {
    issued: {
      type: Boolean,
      default: false
    },
    issuedAt: Date,
    certificateId: String,
    publicUrl: String
  }
}, {
  timestamps: true
})

// Composite index to ensure unique enrollment per student per course
enrollmentSchema.index({ student: 1, course: 1 }, { unique: true })

// Other indexes for performance
enrollmentSchema.index({ student: 1 })
enrollmentSchema.index({ course: 1 })
enrollmentSchema.index({ status: 1 })
enrollmentSchema.index({ enrolledAt: -1 })
enrollmentSchema.index({ progress: -1 })

// Virtual for completion percentage
enrollmentSchema.virtual('completionPercentage').get(function() {
  return Math.round(this.progress)
})

// Virtual for total quiz score
enrollmentSchema.virtual('averageQuizScore').get(function() {
  if (this.quizAttempts.length === 0) return 0
  
  const totalScore = this.quizAttempts.reduce((sum, attempt) => sum + attempt.score, 0)
  return Math.round(totalScore / this.quizAttempts.length)
})

// Method to check if lesson is completed
enrollmentSchema.methods.isLessonCompleted = function(lessonId) {
  return this.completedLessons.some(
    completed => completed.lesson.toString() === lessonId.toString()
  )
}

// Method to mark lesson as completed
enrollmentSchema.methods.completeLesson = function(lessonId, timeSpent = 0) {
  if (!this.isLessonCompleted(lessonId)) {
    this.completedLessons.push({
      lesson: lessonId,
      completedAt: new Date(),
      timeSpent
    })
    this.totalTimeSpent += timeSpent
    this.lastAccessedAt = new Date()
  }
}

// Method to add quiz attempt
enrollmentSchema.methods.addQuizAttempt = function(lessonId, attemptData) {
  const existingAttempts = this.quizAttempts.filter(
    attempt => attempt.lesson.toString() === lessonId.toString()
  )
  
  this.quizAttempts.push({
    lesson: lessonId,
    attemptNumber: existingAttempts.length + 1,
    ...attemptData,
    completedAt: new Date()
  })
  
  this.totalTimeSpent += attemptData.timeSpent
  this.lastAccessedAt = new Date()
}

// Method to get best quiz score for a lesson
enrollmentSchema.methods.getBestQuizScore = function(lessonId) {
  const attempts = this.quizAttempts.filter(
    attempt => attempt.lesson.toString() === lessonId.toString()
  )
  
  if (attempts.length === 0) return 0
  return Math.max(...attempts.map(attempt => attempt.score))
}

// Method to add assignment submission
enrollmentSchema.methods.submitAssignment = function(lessonId, submissionData) {
  // Remove any existing submission for this lesson
  this.assignmentSubmissions = this.assignmentSubmissions.filter(
    submission => submission.lesson.toString() !== lessonId.toString()
  )
  
  this.assignmentSubmissions.push({
    lesson: lessonId,
    ...submissionData,
    submittedAt: new Date()
  })
  
  this.lastAccessedAt = new Date()
}

// Method to calculate and update progress
enrollmentSchema.methods.updateProgress = async function() {
  try {
    // Get course with lessons count
    await this.populate('course')
    
    if (!this.course || !this.course.lessonsCount) {
      this.progress = 0
      return
    }
    
    const totalLessons = this.course.lessonsCount
    const completedLessons = this.completedLessons.length
    
    this.progress = Math.round((completedLessons / totalLessons) * 100)
    
    // Mark as completed if 100% progress
    if (this.progress >= 100 && this.status === 'active') {
      this.status = 'completed'
      this.completedAt = new Date()
    }
    
  } catch (error) {
    console.error('Error updating progress:', error)
  }
}

// Static method to get enrollment with populated data
enrollmentSchema.statics.getWithDetails = function(studentId, courseId) {
  return this.findOne({ student: studentId, course: courseId })
    .populate('student', 'firstName lastName email avatar')
    .populate('course', 'title description instructor thumbnail')
    .populate('currentLesson', 'title type order')
    .populate('completedLessons.lesson', 'title type order')
}

// Static method to get user enrollments
enrollmentSchema.statics.getUserEnrollments = function(studentId, status = null) {
  const query = { student: studentId }
  if (status) query.status = status
  
  return this.find(query)
    .populate('course', 'title description thumbnail instructor rating price')
    .populate('course.instructor', 'firstName lastName')
    .sort({ enrolledAt: -1 })
}

// Static method to get course enrollments
enrollmentSchema.statics.getCourseEnrollments = function(courseId, status = null) {
  const query = { course: courseId }
  if (status) query.status = status
  
  return this.find(query)
    .populate('student', 'firstName lastName email avatar')
    .sort({ enrolledAt: -1 })
}

export default mongoose.model('Enrollment', enrollmentSchema)

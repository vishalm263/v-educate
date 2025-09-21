import mongoose from 'mongoose'

const progressSchema = new mongoose.Schema({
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
  lesson: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Lesson',
    required: [true, 'Lesson is required']
  },
  status: {
    type: String,
    enum: ['not-started', 'in-progress', 'completed'],
    default: 'not-started'
  },
  startedAt: {
    type: Date
  },
  completedAt: {
    type: Date
  },
  timeSpent: {
    type: Number, // in seconds
    default: 0
  },
  lastPosition: {
    type: Number, // for video lessons - last watched position in seconds
    default: 0
  },
  attempts: {
    type: Number,
    default: 0
  },
  score: {
    type: Number, // for quiz lessons
    min: 0,
    max: 100
  },
  notes: {
    type: String,
    maxlength: [1000, 'Notes cannot exceed 1000 characters']
  },
  bookmarked: {
    type: Boolean,
    default: false
  },
  rating: {
    type: Number,
    min: 1,
    max: 5
  },
  feedback: {
    type: String,
    maxlength: [500, 'Feedback cannot exceed 500 characters']
  }
}, {
  timestamps: true
})

// Composite index to ensure unique progress per student per lesson
progressSchema.index({ student: 1, course: 1, lesson: 1 }, { unique: true })

// Other indexes for performance
progressSchema.index({ student: 1, course: 1 })
progressSchema.index({ course: 1 })
progressSchema.index({ lesson: 1 })
progressSchema.index({ status: 1 })
progressSchema.index({ completedAt: -1 })

// Virtual for completion percentage (for video lessons)
progressSchema.virtual('completionPercentage').get(function() {
  if (!this.lesson || !this.lesson.duration) return 0
  return Math.min(Math.round((this.timeSpent / (this.lesson.duration * 60)) * 100), 100)
})

// Method to start lesson
progressSchema.methods.startLesson = function() {
  if (this.status === 'not-started') {
    this.status = 'in-progress'
    this.startedAt = new Date()
  }
}

// Method to complete lesson
progressSchema.methods.completeLesson = function() {
  this.status = 'completed'
  this.completedAt = new Date()
  if (!this.startedAt) {
    this.startedAt = new Date()
  }
}

// Method to update time spent and position
progressSchema.methods.updateProgress = function(timeSpent, position = null) {
  this.timeSpent = Math.max(this.timeSpent, timeSpent)
  if (position !== null) {
    this.lastPosition = position
  }
  
  // Auto-start if not started
  if (this.status === 'not-started') {
    this.startLesson()
  }
  
  this.updatedAt = new Date()
}

// Method to add attempt (for quiz lessons)
progressSchema.methods.addAttempt = function(score = null) {
  this.attempts += 1
  if (score !== null) {
    this.score = Math.max(this.score || 0, score)
  }
  
  // Auto-start if not started
  if (this.status === 'not-started') {
    this.startLesson()
  }
  
  this.updatedAt = new Date()
}

// Static method to get or create progress
progressSchema.statics.getOrCreate = async function(studentId, courseId, lessonId) {
  let progress = await this.findOne({
    student: studentId,
    course: courseId,
    lesson: lessonId
  })
  
  if (!progress) {
    progress = new this({
      student: studentId,
      course: courseId,
      lesson: lessonId
    })
    await progress.save()
  }
  
  return progress
}

// Static method to get course progress for student
progressSchema.statics.getCourseProgress = function(studentId, courseId) {
  return this.find({ student: studentId, course: courseId })
    .populate('lesson', 'title type order duration')
    .sort({ 'lesson.order': 1 })
}

// Static method to get overall course progress statistics
progressSchema.statics.getCourseStats = async function(studentId, courseId) {
  const progressData = await this.find({ student: studentId, course: courseId })
  
  const totalLessons = progressData.length
  const completedLessons = progressData.filter(p => p.status === 'completed').length
  const inProgressLessons = progressData.filter(p => p.status === 'in-progress').length
  const totalTimeSpent = progressData.reduce((sum, p) => sum + p.timeSpent, 0)
  
  const completionPercentage = totalLessons > 0 
    ? Math.round((completedLessons / totalLessons) * 100) 
    : 0
  
  return {
    totalLessons,
    completedLessons,
    inProgressLessons,
    notStartedLessons: totalLessons - completedLessons - inProgressLessons,
    completionPercentage,
    totalTimeSpent,
    averageTimePerLesson: totalLessons > 0 ? Math.round(totalTimeSpent / totalLessons) : 0
  }
}

// Static method to get student progress across all courses
progressSchema.statics.getStudentOverallProgress = async function(studentId) {
  const pipeline = [
    { $match: { student: new mongoose.Types.ObjectId(studentId) } },
    {
      $group: {
        _id: '$course',
        totalLessons: { $sum: 1 },
        completedLessons: {
          $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] }
        },
        inProgressLessons: {
          $sum: { $cond: [{ $eq: ['$status', 'in-progress'] }, 1, 0] }
        },
        totalTimeSpent: { $sum: '$timeSpent' },
        lastActivity: { $max: '$updatedAt' }
      }
    },
    {
      $addFields: {
        completionPercentage: {
          $round: [
            { $multiply: [{ $divide: ['$completedLessons', '$totalLessons'] }, 100] }
          ]
        }
      }
    },
    {
      $lookup: {
        from: 'courses',
        localField: '_id',
        foreignField: '_id',
        as: 'course'
      }
    },
    { $unwind: '$course' },
    { $sort: { lastActivity: -1 } }
  ]
  
  return this.aggregate(pipeline)
}

// Static method to get lesson completion rate
progressSchema.statics.getLessonCompletionRate = async function(lessonId) {
  const results = await this.aggregate([
    { $match: { lesson: new mongoose.Types.ObjectId(lessonId) } },
    {
      $group: {
        _id: null,
        totalStudents: { $sum: 1 },
        completedStudents: {
          $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] }
        },
        averageTimeSpent: { $avg: '$timeSpent' },
        averageScore: { $avg: '$score' }
      }
    },
    {
      $addFields: {
        completionRate: {
          $round: [
            { $multiply: [{ $divide: ['$completedStudents', '$totalStudents'] }, 100] }
          ]
        }
      }
    }
  ])
  
  return results[0] || {
    totalStudents: 0,
    completedStudents: 0,
    completionRate: 0,
    averageTimeSpent: 0,
    averageScore: 0
  }
}

export default mongoose.model('Progress', progressSchema)

import mongoose from 'mongoose'

const courseSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Course title is required'],
    trim: true,
    maxlength: [100, 'Course title cannot exceed 100 characters']
  },
  description: {
    type: String,
    required: [true, 'Course description is required'],
    maxlength: [2000, 'Course description cannot exceed 2000 characters']
  },
  instructor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Course instructor is required']
  },
  category: {
    type: String,
    required: [true, 'Course category is required'],
    enum: [
      'Programming',
      'Web Development',
      'Mobile Development',
      'Data Science',
      'Machine Learning',
      'Artificial Intelligence',
      'DevOps',
      'Cloud Computing',
      'Cybersecurity',
      'UI/UX Design',
      'Digital Marketing',
      'Business',
      'Photography',
      'Music',
      'Languages',
      'Mathematics',
      'Science',
      'Other'
    ]
  },
  level: {
    type: String,
    required: [true, 'Course level is required'],
    enum: ['Beginner', 'Intermediate', 'Advanced']
  },
  price: {
    type: Number,
    required: [true, 'Course price is required'],
    min: [0, 'Price cannot be negative']
  },
  thumbnail: {
    public_id: {
      type: String
    },
    url: {
      type: String
    }
  },
  tags: [{
    type: String,
    trim: true
  }],
  requirements: [{
    type: String,
    trim: true
  }],
  objectives: [{
    type: String,
    trim: true
  }],
  syllabus: [{
    module: {
      type: String,
      required: true,
      trim: true
    },
    lessons: [{
      title: {
        type: String,
        required: true,
        trim: true
      },
      description: String,
      duration: Number, // in minutes
      isPreview: {
        type: Boolean,
        default: false
      }
    }]
  }],
  enrolledStudents: [{
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    enrolledAt: {
      type: Date,
      default: Date.now
    },
    progress: {
      type: Number,
      default: 0,
      min: 0,
      max: 100
    }
  }],
  rating: {
    average: {
      type: Number,
      default: 0,
      min: 0,
      max: 5
    },
    count: {
      type: Number,
      default: 0
    }
  },
  totalDuration: {
    type: Number,
    default: 0 // in minutes
  },
  lessonsCount: {
    type: Number,
    default: 0
  },
  enrollmentCount: {
    type: Number,
    default: 0
  },
  isPublished: {
    type: Boolean,
    default: false
  },
  publishedAt: Date
}, {
  timestamps: true
})

// Indexes for performance
courseSchema.index({ instructor: 1 })
courseSchema.index({ category: 1 })
courseSchema.index({ level: 1 })
courseSchema.index({ price: 1 })
courseSchema.index({ 'rating.average': -1 })
courseSchema.index({ enrollmentCount: -1 })
courseSchema.index({ isPublished: 1 })
courseSchema.index({ createdAt: -1 })
courseSchema.index({ title: 'text', description: 'text', tags: 'text' })

// Virtual for reviews
courseSchema.virtual('reviews', {
  ref: 'Review',
  localField: '_id',
  foreignField: 'course'
})

// Virtual for lessons
courseSchema.virtual('lessons', {
  ref: 'Lesson',
  localField: '_id',
  foreignField: 'courseId'
})

// Calculate total duration and lessons count
courseSchema.pre('save', function(next) {
  if (this.isModified('syllabus')) {
    let totalDuration = 0
    let lessonsCount = 0

    this.syllabus.forEach(module => {
      module.lessons.forEach(lesson => {
        if (lesson.duration) {
          totalDuration += lesson.duration
        }
        lessonsCount++
      })
    })

    this.totalDuration = totalDuration
    this.lessonsCount = lessonsCount
  }
  next()
})

// Update enrollment count when enrolledStudents changes
courseSchema.pre('save', function(next) {
  if (this.isModified('enrolledStudents')) {
    this.enrollmentCount = this.enrolledStudents.length
  }
  next()
})

// Method to check if user is enrolled
courseSchema.methods.isUserEnrolled = function(userId) {
  return this.enrolledStudents.some(
    enrollment => enrollment.student.toString() === userId.toString()
  )
}

// Method to get user enrollment
courseSchema.methods.getUserEnrollment = function(userId) {
  return this.enrolledStudents.find(
    enrollment => enrollment.student.toString() === userId.toString()
  )
}

// Method to add student enrollment
courseSchema.methods.addEnrollment = function(userId) {
  if (!this.isUserEnrolled(userId)) {
    this.enrolledStudents.push({
      student: userId,
      enrolledAt: new Date(),
      progress: 0
    })
  }
}

// Method to remove student enrollment
courseSchema.methods.removeEnrollment = function(userId) {
  this.enrolledStudents = this.enrolledStudents.filter(
    enrollment => enrollment.student.toString() !== userId.toString()
  )
}

// Method to update student progress
courseSchema.methods.updateProgress = function(userId, progress) {
  const enrollment = this.getUserEnrollment(userId)
  if (enrollment) {
    enrollment.progress = Math.min(Math.max(progress, 0), 100)
  }
}

export default mongoose.model('Course', courseSchema)

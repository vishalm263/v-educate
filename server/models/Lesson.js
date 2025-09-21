import mongoose from 'mongoose'

const lessonSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Lesson title is required'],
    trim: true,
    maxlength: [100, 'Lesson title cannot exceed 100 characters']
  },
  description: {
    type: String,
    maxlength: [1000, 'Lesson description cannot exceed 1000 characters']
  },
  courseId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course',
    required: [true, 'Course ID is required']
  },
  moduleIndex: {
    type: Number,
    required: [true, 'Module index is required'],
    min: 0
  },
  lessonIndex: {
    type: Number,
    required: [true, 'Lesson index is required'],
    min: 0
  },
  type: {
    type: String,
    required: [true, 'Lesson type is required'],
    enum: ['video', 'text', 'quiz', 'assignment']
  },
  content: {
    // For video lessons
    video: {
      public_id: String,
      url: String,
      duration: Number, // in seconds
      format: String
    },
    // For text lessons
    text: {
      body: String, // Rich text content
      readingTime: Number // estimated reading time in minutes
    },
    // For quiz lessons
    quiz: {
      questions: [{
        question: {
          type: String,
          required: true
        },
        type: {
          type: String,
          enum: ['multiple-choice', 'true-false', 'fill-blank'],
          required: true
        },
        options: [String], // For multiple choice
        correctAnswer: String,
        explanation: String,
        points: {
          type: Number,
          default: 1
        }
      }],
      timeLimit: Number, // in minutes
      passingScore: {
        type: Number,
        default: 70,
        min: 0,
        max: 100
      },
      attempts: {
        type: Number,
        default: 3,
        min: 1
      }
    },
    // For assignment lessons
    assignment: {
      instructions: String,
      attachments: [{
        name: String,
        public_id: String,
        url: String,
        type: String
      }],
      submissionFormat: {
        type: String,
        enum: ['text', 'file', 'both'],
        default: 'text'
      },
      maxFileSize: {
        type: Number,
        default: 10 // in MB
      },
      allowedFileTypes: [String],
      dueDate: Date,
      maxPoints: {
        type: Number,
        default: 100
      },
      rubric: [{
        criteria: String,
        maxPoints: Number,
        description: String
      }]
    }
  },
  isPreview: {
    type: Boolean,
    default: false
  },
  duration: {
    type: Number, // in minutes
    default: 0
  },
  order: {
    type: Number,
    required: [true, 'Lesson order is required']
  },
  resources: [{
    title: String,
    type: {
      type: String,
      enum: ['pdf', 'doc', 'link', 'image', 'other']
    },
    url: String,
    public_id: String,
    size: Number // in bytes
  }],
  notes: {
    type: String,
    maxlength: [2000, 'Notes cannot exceed 2000 characters']
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
})

// Indexes for performance
lessonSchema.index({ courseId: 1, order: 1 })
lessonSchema.index({ courseId: 1, moduleIndex: 1, lessonIndex: 1 })
lessonSchema.index({ type: 1 })
lessonSchema.index({ isActive: 1 })

// Virtual for course
lessonSchema.virtual('course', {
  ref: 'Course',
  localField: 'courseId',
  foreignField: '_id',
  justOne: true
})

// Method to get lesson content based on type
lessonSchema.methods.getContent = function() {
  switch (this.type) {
    case 'video':
      return this.content.video
    case 'text':
      return this.content.text
    case 'quiz':
      return this.content.quiz
    case 'assignment':
      return this.content.assignment
    default:
      return null
  }
}

// Method to check if lesson is accessible (for preview)
lessonSchema.methods.isAccessible = function(isEnrolled = false) {
  return this.isPreview || isEnrolled
}

// Method to get sanitized quiz (without correct answers)
lessonSchema.methods.getSanitizedQuiz = function() {
  if (this.type !== 'quiz') return null

  const quiz = this.content.quiz.toObject()
  quiz.questions = quiz.questions.map(q => ({
    _id: q._id,
    question: q.question,
    type: q.type,
    options: q.options,
    points: q.points
  }))
  
  return quiz
}

// Static method to get lessons by course with proper ordering
lessonSchema.statics.getByCourse = function(courseId) {
  return this.find({ courseId, isActive: true })
    .sort({ moduleIndex: 1, lessonIndex: 1, order: 1 })
    .populate('courseId', 'title')
}

// Static method to get next lesson
lessonSchema.statics.getNextLesson = function(courseId, currentOrder) {
  return this.findOne({
    courseId,
    order: { $gt: currentOrder },
    isActive: true
  }).sort({ order: 1 })
}

// Static method to get previous lesson
lessonSchema.statics.getPreviousLesson = function(courseId, currentOrder) {
  return this.findOne({
    courseId,
    order: { $lt: currentOrder },
    isActive: true
  }).sort({ order: -1 })
}

export default mongoose.model('Lesson', lessonSchema)

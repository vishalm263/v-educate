import mongoose from 'mongoose'

const quizSchema = new mongoose.Schema({
  lesson: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Lesson',
    required: [true, 'Lesson is required']
  },
  course: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course',
    required: [true, 'Course is required']
  },
  title: {
    type: String,
    required: [true, 'Quiz title is required'],
    trim: true,
    maxlength: [100, 'Quiz title cannot exceed 100 characters']
  },
  description: {
    type: String,
    maxlength: [500, 'Quiz description cannot exceed 500 characters']
  },
  instructions: {
    type: String,
    maxlength: [1000, 'Quiz instructions cannot exceed 1000 characters']
  },
  questions: [{
    question: {
      type: String,
      required: [true, 'Question text is required'],
      trim: true
    },
    type: {
      type: String,
      required: [true, 'Question type is required'],
      enum: ['multiple-choice', 'true-false', 'fill-blank', 'essay']
    },
    options: [{
      text: {
        type: String,
        required: true
      },
      isCorrect: {
        type: Boolean,
        default: false
      }
    }],
    correctAnswer: String, // For fill-blank and essay questions
    explanation: {
      type: String,
      maxlength: [500, 'Explanation cannot exceed 500 characters']
    },
    points: {
      type: Number,
      required: [true, 'Points are required'],
      min: [1, 'Points must be at least 1'],
      default: 1
    },
    difficulty: {
      type: String,
      enum: ['easy', 'medium', 'hard'],
      default: 'medium'
    },
    tags: [String],
    order: {
      type: Number,
      required: true
    }
  }],
  settings: {
    timeLimit: {
      type: Number, // in minutes
      min: [1, 'Time limit must be at least 1 minute']
    },
    attempts: {
      type: Number,
      default: 3,
      min: [1, 'Must allow at least 1 attempt'],
      max: [10, 'Cannot allow more than 10 attempts']
    },
    passingScore: {
      type: Number,
      default: 70,
      min: [0, 'Passing score cannot be negative'],
      max: [100, 'Passing score cannot exceed 100']
    },
    shuffleQuestions: {
      type: Boolean,
      default: false
    },
    shuffleOptions: {
      type: Boolean,
      default: false
    },
    showResults: {
      type: String,
      enum: ['immediately', 'after-submission', 'after-due-date', 'never'],
      default: 'after-submission'
    },
    showCorrectAnswers: {
      type: Boolean,
      default: true
    },
    allowReview: {
      type: Boolean,
      default: true
    }
  },
  dueDate: {
    type: Date
  },
  availableFrom: {
    type: Date,
    default: Date.now
  },
  availableUntil: {
    type: Date
  },
  totalPoints: {
    type: Number,
    default: 0
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
})

// Indexes for performance
quizSchema.index({ lesson: 1 })
quizSchema.index({ course: 1 })
quizSchema.index({ isActive: 1 })
quizSchema.index({ availableFrom: 1, availableUntil: 1 })

// Calculate total points before saving
quizSchema.pre('save', function(next) {
  if (this.isModified('questions')) {
    this.totalPoints = this.questions.reduce((sum, question) => sum + question.points, 0)
  }
  next()
})

// Virtual for question count
quizSchema.virtual('questionCount').get(function() {
  return this.questions.length
})

// Virtual for average points per question
quizSchema.virtual('averagePointsPerQuestion').get(function() {
  return this.questions.length > 0 ? this.totalPoints / this.questions.length : 0
})

// Method to check if quiz is available
quizSchema.methods.isAvailable = function() {
  const now = new Date()
  return this.isActive && 
         now >= this.availableFrom && 
         (!this.availableUntil || now <= this.availableUntil)
}

// Method to get sanitized quiz (without correct answers)
quizSchema.methods.getSanitizedQuiz = function(shuffle = false) {
  const quiz = this.toObject()
  
  // Remove correct answers from questions
  quiz.questions = quiz.questions.map(q => {
    const sanitizedQuestion = {
      _id: q._id,
      question: q.question,
      type: q.type,
      points: q.points,
      order: q.order
    }
    
    if (q.type === 'multiple-choice' || q.type === 'true-false') {
      sanitizedQuestion.options = q.options.map(opt => ({
        _id: opt._id,
        text: opt.text
      }))
      
      // Shuffle options if enabled
      if (shuffle && this.settings.shuffleOptions) {
        sanitizedQuestion.options = this.shuffleArray(sanitizedQuestion.options)
      }
    }
    
    return sanitizedQuestion
  })
  
  // Shuffle questions if enabled
  if (shuffle && this.settings.shuffleQuestions) {
    quiz.questions = this.shuffleArray(quiz.questions)
  }
  
  return quiz
}

// Method to shuffle array
quizSchema.methods.shuffleArray = function(array) {
  const shuffled = [...array]
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
  }
  return shuffled
}

// Method to grade quiz submission
quizSchema.methods.gradeSubmission = function(answers) {
  let totalScore = 0
  let correctAnswers = 0
  const gradedAnswers = []
  
  this.questions.forEach(question => {
    const answer = answers.find(a => a.questionId === question._id.toString())
    if (!answer) return
    
    let isCorrect = false
    let points = 0
    
    switch (question.type) {
      case 'multiple-choice':
      case 'true-false':
        const correctOption = question.options.find(opt => opt.isCorrect)
        isCorrect = correctOption && answer.answer === correctOption._id.toString()
        break
      
      case 'fill-blank':
        // Case-insensitive comparison, trim whitespace
        isCorrect = question.correctAnswer && 
          answer.answer.toLowerCase().trim() === question.correctAnswer.toLowerCase().trim()
        break
      
      case 'essay':
        // Essay questions need manual grading
        isCorrect = false
        break
    }
    
    if (isCorrect) {
      points = question.points
      correctAnswers++
    }
    
    totalScore += points
    
    gradedAnswers.push({
      questionId: question._id,
      answer: answer.answer,
      isCorrect,
      points,
      correctAnswer: this.getCorrectAnswer(question),
      explanation: question.explanation
    })
  })
  
  const percentage = this.totalPoints > 0 ? Math.round((totalScore / this.totalPoints) * 100) : 0
  const passed = percentage >= this.settings.passingScore
  
  return {
    totalScore,
    totalPossible: this.totalPoints,
    percentage,
    correctAnswers,
    totalQuestions: this.questions.length,
    passed,
    answers: gradedAnswers
  }
}

// Method to get correct answer for a question
quizSchema.methods.getCorrectAnswer = function(question) {
  switch (question.type) {
    case 'multiple-choice':
    case 'true-false':
      const correctOption = question.options.find(opt => opt.isCorrect)
      return correctOption ? correctOption.text : null
    
    case 'fill-blank':
      return question.correctAnswer
    
    case 'essay':
      return 'Manual grading required'
    
    default:
      return null
  }
}

// Static method to get quiz with attempts for a student
quizSchema.statics.getQuizWithAttempts = async function(quizId, studentId) {
  const QuizAttempt = mongoose.model('QuizAttempt')
  
  const quiz = await this.findById(quizId)
  if (!quiz) return null
  
  const attempts = await QuizAttempt.find({
    quiz: quizId,
    student: studentId
  }).sort({ attemptNumber: -1 })
  
  return {
    quiz,
    attempts,
    attemptsRemaining: Math.max(0, quiz.settings.attempts - attempts.length),
    canAttempt: attempts.length < quiz.settings.attempts && quiz.isAvailable()
  }
}

export default mongoose.model('Quiz', quizSchema)

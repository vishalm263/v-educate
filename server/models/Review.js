import mongoose from 'mongoose'

const reviewSchema = new mongoose.Schema({
  course: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course',
    required: [true, 'Course is required']
  },
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Student is required']
  },
  rating: {
    type: Number,
    required: [true, 'Rating is required'],
    min: [1, 'Rating must be at least 1'],
    max: [5, 'Rating cannot exceed 5']
  },
  title: {
    type: String,
    required: [true, 'Review title is required'],
    trim: true,
    maxlength: [100, 'Review title cannot exceed 100 characters']
  },
  comment: {
    type: String,
    required: [true, 'Review comment is required'],
    trim: true,
    maxlength: [1000, 'Review comment cannot exceed 1000 characters']
  },
  pros: [{
    type: String,
    trim: true,
    maxlength: [200, 'Pro cannot exceed 200 characters']
  }],
  cons: [{
    type: String,
    trim: true,
    maxlength: [200, 'Con cannot exceed 200 characters']
  }],
  helpfulVotes: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    votedAt: {
      type: Date,
      default: Date.now
    }
  }],
  reportedBy: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    reason: {
      type: String,
      enum: ['spam', 'inappropriate', 'fake', 'other']
    },
    reportedAt: {
      type: Date,
      default: Date.now
    }
  }],
  status: {
    type: String,
    enum: ['active', 'hidden', 'pending', 'flagged'],
    default: 'active'
  },
  isVerifiedPurchase: {
    type: Boolean,
    default: false
  },
  completionPercentage: {
    type: Number,
    min: 0,
    max: 100,
    default: 0
  }
}, {
  timestamps: true
})

// Composite index to ensure one review per student per course
reviewSchema.index({ course: 1, student: 1 }, { unique: true })

// Other indexes for performance
reviewSchema.index({ course: 1, status: 1 })
reviewSchema.index({ student: 1 })
reviewSchema.index({ rating: -1 })
reviewSchema.index({ createdAt: -1 })
reviewSchema.index({ 'helpfulVotes.user': 1 })

// Virtual for helpful votes count
reviewSchema.virtual('helpfulCount').get(function() {
  return this.helpfulVotes.length
})

// Virtual for report count
reviewSchema.virtual('reportCount').get(function() {
  return this.reportedBy.length
})

// Method to check if user found this review helpful
reviewSchema.methods.isHelpfulByUser = function(userId) {
  return this.helpfulVotes.some(vote => vote.user.toString() === userId.toString())
}

// Method to toggle helpful vote
reviewSchema.methods.toggleHelpfulVote = function(userId) {
  const existingVoteIndex = this.helpfulVotes.findIndex(
    vote => vote.user.toString() === userId.toString()
  )
  
  if (existingVoteIndex > -1) {
    // Remove vote
    this.helpfulVotes.splice(existingVoteIndex, 1)
    return false
  } else {
    // Add vote
    this.helpfulVotes.push({ user: userId })
    return true
  }
}

// Method to report review
reviewSchema.methods.reportReview = function(userId, reason) {
  const existingReport = this.reportedBy.find(
    report => report.user.toString() === userId.toString()
  )
  
  if (!existingReport) {
    this.reportedBy.push({ user: userId, reason })
    
    // Auto-flag if multiple reports
    if (this.reportedBy.length >= 3) {
      this.status = 'flagged'
    }
  }
}

// Method to verify purchase (check if user is enrolled)
reviewSchema.methods.verifyPurchase = async function() {
  const Enrollment = mongoose.model('Enrollment')
  
  const enrollment = await Enrollment.findOne({
    student: this.student,
    course: this.course
  })
  
  if (enrollment) {
    this.isVerifiedPurchase = true
    // Calculate completion percentage at time of review
    this.completionPercentage = enrollment.progress || 0
  }
}

// Static method to get course reviews with pagination
reviewSchema.statics.getCourseReviews = function(courseId, options = {}) {
  const {
    page = 1,
    limit = 10,
    sortBy = 'createdAt',
    sortOrder = -1,
    rating = null,
    status = 'active'
  } = options
  
  const query = { course: courseId, status }
  if (rating) query.rating = rating
  
  const skip = (page - 1) * limit
  
  return this.find(query)
    .populate('student', 'firstName lastName avatar')
    .sort({ [sortBy]: sortOrder })
    .skip(skip)
    .limit(limit)
}

// Static method to get review statistics for a course
reviewSchema.statics.getCourseReviewStats = async function(courseId) {
  const pipeline = [
    { $match: { course: new mongoose.Types.ObjectId(courseId), status: 'active' } },
    {
      $group: {
        _id: null,
        totalReviews: { $sum: 1 },
        averageRating: { $avg: '$rating' },
        ratings: {
          $push: '$rating'
        }
      }
    },
    {
      $addFields: {
        ratingDistribution: {
          5: {
            $size: {
              $filter: {
                input: '$ratings',
                cond: { $eq: ['$$this', 5] }
              }
            }
          },
          4: {
            $size: {
              $filter: {
                input: '$ratings',
                cond: { $eq: ['$$this', 4] }
              }
            }
          },
          3: {
            $size: {
              $filter: {
                input: '$ratings',
                cond: { $eq: ['$$this', 3] }
              }
            }
          },
          2: {
            $size: {
              $filter: {
                input: '$ratings',
                cond: { $eq: ['$$this', 2] }
              }
            }
          },
          1: {
            $size: {
              $filter: {
                input: '$ratings',
                cond: { $eq: ['$$this', 1] }
              }
            }
          }
        }
      }
    },
    {
      $project: {
        totalReviews: 1,
        averageRating: { $round: ['$averageRating', 1] },
        ratingDistribution: 1
      }
    }
  ]
  
  const result = await this.aggregate(pipeline)
  
  return result[0] || {
    totalReviews: 0,
    averageRating: 0,
    ratingDistribution: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 }
  }
}

// Static method to update course rating
reviewSchema.statics.updateCourseRating = async function(courseId) {
  const Course = mongoose.model('Course')
  const stats = await this.getCourseReviewStats(courseId)
  
  await Course.findByIdAndUpdate(courseId, {
    'rating.average': stats.averageRating,
    'rating.count': stats.totalReviews
  })
}

// Post-save middleware to update course rating
reviewSchema.post('save', async function() {
  await this.constructor.updateCourseRating(this.course)
})

// Post-remove middleware to update course rating
reviewSchema.post('remove', async function() {
  await this.constructor.updateCourseRating(this.course)
})

// Pre-save middleware to verify purchase
reviewSchema.pre('save', async function(next) {
  if (this.isNew) {
    await this.verifyPurchase()
  }
  next()
})

export default mongoose.model('Review', reviewSchema)

import api from './api'

export const courseService = {
  // Get all courses with filters and pagination
  getCourses: async (params = {}) => {
    const response = await api.get('/courses', { params })
    return response
  },

  // Get single course by ID
  getCourseById: async (courseId) => {
    const response = await api.get(`/courses/${courseId}`)
    return response
  },

  // Create new course (instructor only)
  createCourse: async (courseData) => {
    const response = await api.post('/courses', courseData)
    return response
  },

  // Update course (instructor only)
  updateCourse: async (courseId, courseData) => {
    const response = await api.put(`/courses/${courseId}`, courseData)
    return response
  },

  // Delete course (instructor only)
  deleteCourse: async (courseId) => {
    const response = await api.delete(`/courses/${courseId}`)
    return response
  },

  // Upload course thumbnail
  uploadThumbnail: async (courseId, file) => {
    const formData = new FormData()
    formData.append('thumbnail', file)
    
    const response = await api.post(`/courses/${courseId}/thumbnail`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    })
    return response
  },

  // Enroll in course
  enrollCourse: async (courseId) => {
    const response = await api.post(`/courses/${courseId}/enroll`)
    return response
  },

  // Unenroll from course
  unenrollCourse: async (courseId) => {
    const response = await api.delete(`/courses/${courseId}/enroll`)
    return response
  },

  // Get enrolled courses for current user
  getEnrolledCourses: async () => {
    const response = await api.get('/courses/enrolled')
    return response
  },

  // Get courses created by current user (instructor)
  getCreatedCourses: async () => {
    const response = await api.get('/courses/created')
    return response
  },

  // Add review to course
  addReview: async (courseId, reviewData) => {
    const response = await api.post(`/courses/${courseId}/reviews`, reviewData)
    return response
  },

  // Get course reviews
  getCourseReviews: async (courseId, params = {}) => {
    const response = await api.get(`/courses/${courseId}/reviews`, { params })
    return response
  },

  // Update course review
  updateReview: async (courseId, reviewId, reviewData) => {
    const response = await api.put(`/courses/${courseId}/reviews/${reviewId}`, reviewData)
    return response
  },

  // Delete course review
  deleteReview: async (courseId, reviewId) => {
    const response = await api.delete(`/courses/${courseId}/reviews/${reviewId}`)
    return response
  },

  // Get course categories
  getCategories: async () => {
    const response = await api.get('/courses/categories')
    return response
  },

  // Search courses
  searchCourses: async (query, filters = {}) => {
    const params = { q: query, ...filters }
    const response = await api.get('/courses/search', { params })
    return response
  }
}

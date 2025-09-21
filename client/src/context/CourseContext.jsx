import React, { createContext, useContext, useReducer } from 'react'
import { courseService } from '../services/courseService'

const CourseContext = createContext()

const courseReducer = (state, action) => {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, loading: action.payload }
    case 'SET_COURSES':
      return {
        ...state,
        courses: action.payload,
        loading: false,
        error: null
      }
    case 'SET_CURRENT_COURSE':
      return {
        ...state,
        currentCourse: action.payload,
        loading: false,
        error: null
      }
    case 'ADD_COURSE':
      return {
        ...state,
        courses: [...state.courses, action.payload],
        loading: false,
        error: null
      }
    case 'UPDATE_COURSE':
      return {
        ...state,
        courses: state.courses.map(course =>
          course._id === action.payload._id ? action.payload : course
        ),
        currentCourse: state.currentCourse?._id === action.payload._id 
          ? action.payload 
          : state.currentCourse,
        loading: false,
        error: null
      }
    case 'DELETE_COURSE':
      return {
        ...state,
        courses: state.courses.filter(course => course._id !== action.payload),
        currentCourse: state.currentCourse?._id === action.payload 
          ? null 
          : state.currentCourse,
        loading: false,
        error: null
      }
    case 'SET_FILTERS':
      return {
        ...state,
        filters: { ...state.filters, ...action.payload }
      }
    case 'SET_PAGINATION':
      return {
        ...state,
        pagination: { ...state.pagination, ...action.payload }
      }
    case 'SET_ERROR':
      return {
        ...state,
        error: action.payload,
        loading: false
      }
    case 'CLEAR_ERROR':
      return {
        ...state,
        error: null
      }
    default:
      return state
  }
}

const initialState = {
  courses: [],
  currentCourse: null,
  loading: false,
  error: null,
  filters: {
    category: '',
    level: '',
    priceRange: '',
    search: ''
  },
  pagination: {
    page: 1,
    limit: 12,
    total: 0,
    totalPages: 0
  }
}

export const CourseProvider = ({ children }) => {
  const [state, dispatch] = useReducer(courseReducer, initialState)

  const getCourses = async (filters = {}, page = 1, limit = 12) => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true })
      
      const queryParams = {
        page,
        limit,
        ...filters
      }
      
      const response = await courseService.getCourses(queryParams)
      
      dispatch({ type: 'SET_COURSES', payload: response.data.courses })
      dispatch({
        type: 'SET_PAGINATION',
        payload: {
          page: response.data.pagination.page,
          limit: response.data.pagination.limit,
          total: response.data.pagination.total,
          totalPages: response.data.pagination.totalPages
        }
      })
      
      return response
    } catch (error) {
      dispatch({
        type: 'SET_ERROR',
        payload: error.response?.data?.message || 'Failed to fetch courses'
      })
      throw error
    }
  }

  const getCourseById = async (courseId) => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true })
      const response = await courseService.getCourseById(courseId)
      
      dispatch({ type: 'SET_CURRENT_COURSE', payload: response.data.course })
      
      return response
    } catch (error) {
      dispatch({
        type: 'SET_ERROR',
        payload: error.response?.data?.message || 'Failed to fetch course'
      })
      throw error
    }
  }

  const createCourse = async (courseData) => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true })
      const response = await courseService.createCourse(courseData)
      
      dispatch({ type: 'ADD_COURSE', payload: response.data.course })
      
      return response
    } catch (error) {
      dispatch({
        type: 'SET_ERROR',
        payload: error.response?.data?.message || 'Failed to create course'
      })
      throw error
    }
  }

  const updateCourse = async (courseId, courseData) => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true })
      const response = await courseService.updateCourse(courseId, courseData)
      
      dispatch({ type: 'UPDATE_COURSE', payload: response.data.course })
      
      return response
    } catch (error) {
      dispatch({
        type: 'SET_ERROR',
        payload: error.response?.data?.message || 'Failed to update course'
      })
      throw error
    }
  }

  const deleteCourse = async (courseId) => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true })
      await courseService.deleteCourse(courseId)
      
      dispatch({ type: 'DELETE_COURSE', payload: courseId })
    } catch (error) {
      dispatch({
        type: 'SET_ERROR',
        payload: error.response?.data?.message || 'Failed to delete course'
      })
      throw error
    }
  }

  const setFilters = (filters) => {
    dispatch({ type: 'SET_FILTERS', payload: filters })
  }

  const clearError = () => {
    dispatch({ type: 'CLEAR_ERROR' })
  }

  const value = {
    ...state,
    getCourses,
    getCourseById,
    createCourse,
    updateCourse,
    deleteCourse,
    setFilters,
    clearError
  }

  return <CourseContext.Provider value={value}>{children}</CourseContext.Provider>
}

export const useCourses = () => {
  const context = useContext(CourseContext)
  if (!context) {
    throw new Error('useCourses must be used within CourseProvider')
  }
  return context
}

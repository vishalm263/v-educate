import React, { createContext, useContext, useReducer, useEffect } from 'react'

const ThemeContext = createContext()

const themeReducer = (state, action) => {
  switch (action.type) {
    case 'SET_THEME':
      return { ...state, theme: action.payload }
    case 'TOGGLE_THEME':
      return { ...state, theme: state.theme === 'light' ? 'dark' : 'light' }
    case 'SET_SYSTEM_THEME':
      return { ...state, systemTheme: action.payload }
    default:
      return state
  }
}

const initialState = {
  theme: localStorage.getItem('theme') || 'system',
  systemTheme: 'light'
}

export const ThemeProvider = ({ children }) => {
  const [state, dispatch] = useReducer(themeReducer, initialState)

  // Listen for system theme changes
  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
    
    const handleChange = (e) => {
      dispatch({
        type: 'SET_SYSTEM_THEME',
        payload: e.matches ? 'dark' : 'light'
      })
    }

    // Set initial system theme
    dispatch({
      type: 'SET_SYSTEM_THEME',
      payload: mediaQuery.matches ? 'dark' : 'light'
    })

    mediaQuery.addEventListener('change', handleChange)
    return () => mediaQuery.removeEventListener('change', handleChange)
  }, [])

  // Apply theme to document
  useEffect(() => {
    const root = window.document.documentElement
    root.classList.remove('light', 'dark')

    let appliedTheme = state.theme
    if (state.theme === 'system') {
      appliedTheme = state.systemTheme
    }

    root.classList.add(appliedTheme)
  }, [state.theme, state.systemTheme])

  const setTheme = (theme) => {
    localStorage.setItem('theme', theme)
    dispatch({ type: 'SET_THEME', payload: theme })
  }

  const toggleTheme = () => {
    const newTheme = state.theme === 'light' ? 'dark' : 'light'
    localStorage.setItem('theme', newTheme)
    dispatch({ type: 'TOGGLE_THEME' })
  }

  const value = {
    ...state,
    setTheme,
    toggleTheme,
    actualTheme: state.theme === 'system' ? state.systemTheme : state.theme
  }

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

export const useTheme = () => {
  const context = useContext(ThemeContext)
  if (!context) {
    throw new Error('useTheme must be used within ThemeProvider')
  }
  return context
}

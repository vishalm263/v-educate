import React from 'react'
import { useAuth } from '../../context/AuthContext'
import Navbar from './Navbar'
import Footer from './Footer'

const Layout = ({ children }) => {
  const { user } = useAuth()

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar />
      <main className="flex-1">
        {children}
      </main>
      <Footer />
    </div>
  )
}

export default Layout

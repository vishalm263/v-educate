// Authentication API Testing Script
// Run this with: node test-auth.js

const BASE_URL = 'http://localhost:5000/api'

// Test data
const testUser = {
  firstName: 'John',
  lastName: 'Doe',
  email: 'john.doe@test.com',
  password: 'Test123!@#',
  role: 'student'
}

const testInstructor = {
  firstName: 'Jane',
  lastName: 'Smith',
  email: 'jane.smith@test.com',
  password: 'Test123!@#',
  role: 'instructor'
}

// Test functions
async function testRegister() {
  console.log('🧪 Testing User Registration...')
  
  try {
    const response = await fetch(`${BASE_URL}/auth/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(testUser)
    })
    
    const data = await response.json()
    
    if (response.ok) {
      console.log('✅ Registration successful')
      console.log('User:', data.data.user.firstName, data.data.user.email)
      console.log('Token:', data.data.token.substring(0, 20) + '...')
      return data.data.token
    } else {
      console.log('❌ Registration failed:', data.message)
      return null
    }
  } catch (error) {
    console.log('❌ Registration error:', error.message)
    return null
  }
}

async function testLogin() {
  console.log('\n🧪 Testing User Login...')
  
  try {
    const response = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        email: testUser.email,
        password: testUser.password
      })
    })
    
    const data = await response.json()
    
    if (response.ok) {
      console.log('✅ Login successful')
      console.log('User:', data.data.user.firstName, data.data.user.email)
      console.log('Token:', data.data.token.substring(0, 20) + '...')
      return data.data.token
    } else {
      console.log('❌ Login failed:', data.message)
      return null
    }
  } catch (error) {
    console.log('❌ Login error:', error.message)
    return null
  }
}

async function testGetCurrentUser(token) {
  console.log('\n🧪 Testing Get Current User...')
  
  try {
    const response = await fetch(`${BASE_URL}/auth/me`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    })
    
    const data = await response.json()
    
    if (response.ok) {
      console.log('✅ Get current user successful')
      console.log('User:', data.data.user.firstName, data.data.user.email, data.data.user.role)
    } else {
      console.log('❌ Get current user failed:', data.message)
    }
  } catch (error) {
    console.log('❌ Get current user error:', error.message)
  }
}

async function testForgotPassword() {
  console.log('\n🧪 Testing Forgot Password...')
  
  try {
    const response = await fetch(`${BASE_URL}/auth/forgot-password`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        email: testUser.email
      })
    })
    
    const data = await response.json()
    
    if (response.ok) {
      console.log('✅ Forgot password successful')
      console.log('Message:', data.message)
    } else {
      console.log('❌ Forgot password failed:', data.message)
    }
  } catch (error) {
    console.log('❌ Forgot password error:', error.message)
  }
}

async function testInvalidLogin() {
  console.log('\n🧪 Testing Invalid Login...')
  
  try {
    const response = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        email: testUser.email,
        password: 'wrongpassword'
      })
    })
    
    const data = await response.json()
    
    if (!response.ok) {
      console.log('✅ Invalid login properly rejected')
      console.log('Error message:', data.message)
    } else {
      console.log('❌ Invalid login was accepted (should fail)')
    }
  } catch (error) {
    console.log('❌ Invalid login test error:', error.message)
  }
}

async function testHealthCheck() {
  console.log('🧪 Testing API Health Check...')
  
  try {
    const response = await fetch(`${BASE_URL}/health`)
    const data = await response.json()
    
    if (response.ok) {
      console.log('✅ API is healthy')
      console.log('Message:', data.message)
      console.log('Timestamp:', data.timestamp)
    } else {
      console.log('❌ API health check failed')
    }
  } catch (error) {
    console.log('❌ Cannot connect to API:', error.message)
    console.log('Make sure the server is running on http://localhost:5000')
    return false
  }
  
  return true
}

// Main test runner
async function runTests() {
  console.log('🚀 Starting Authentication API Tests\n')
  console.log('='.repeat(50))
  
  // Check if API is available
  const apiHealthy = await testHealthCheck()
  if (!apiHealthy) return
  
  console.log('\n' + '='.repeat(50))
  
  // Test registration
  const registrationToken = await testRegister()
  
  // Test login
  const loginToken = await testLogin()
  
  // Test protected route
  if (loginToken) {
    await testGetCurrentUser(loginToken)
  }
  
  // Test forgot password
  await testForgotPassword()
  
  // Test invalid login
  await testInvalidLogin()
  
  console.log('\n' + '='.repeat(50))
  console.log('🏁 Testing Complete!')
  console.log('\n📝 Next Steps:')
  console.log('1. Check your email for verification link (if email is configured)')
  console.log('2. Test the frontend by visiting http://localhost:3000')
  console.log('3. Try registering and logging in through the web interface')
  console.log('4. Test password reset functionality')
}

// Run the tests
runTests().catch(console.error)

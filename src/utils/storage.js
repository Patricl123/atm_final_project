// Storage keys
const STORAGE_KEYS = {
  USERS: 'atm_users',
  CURRENT_USER: 'atm_current_user',
  PIN_ATTEMPTS: 'atm_pin_attempts',
  PIN_BLOCKED_UNTIL: 'atm_pin_blocked_until'
}

// ===== Users Management =====

/**
 * Get all users from localStorage
 * @returns {Array} Array of user objects
 */
export const getUsers = () => {
  try {
    const users = localStorage.getItem(STORAGE_KEYS.USERS)
    return users ? JSON.parse(users) : []
  } catch (error) {
    console.error('Error reading users from localStorage:', error)
    return []
  }
}

/**
 * Save users array to localStorage
 * @param {Array} users - Array of user objects
 */
export const saveUsers = (users) => {
  try {
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users))
  } catch (error) {
    console.error('Error saving users to localStorage:', error)
  }
}

/**
 * Get user by ID
 * @param {string} id - User ID
 * @returns {Object|null} User object or null
 */
export const getUserById = (id) => {
  const users = getUsers()
  return users.find(user => user.id === id) || null
}

/**
 * Get user by PIN
 * @param {string} pin - User PIN
 * @returns {Object|null} User object or null
 */
export const getUserByPin = (pin) => {
  const users = getUsers()
  return users.find(user => user.pin === pin) || null
}

/**
 * Update user data
 * @param {string} id - User ID
 * @param {Object} updates - Object with fields to update
 * @returns {Object|null} Updated user or null
 */
export const updateUser = (id, updates) => {
  const users = getUsers()
  const index = users.findIndex(user => user.id === id)
  
  if (index === -1) return null
  
  users[index] = { ...users[index], ...updates }
  saveUsers(users)
  return users[index]
}

// ===== Current User Session =====

/**
 * Get current logged in user
 * @returns {Object|null} Current user object or null
 */
export const getCurrentUser = () => {
  try {
    const user = localStorage.getItem(STORAGE_KEYS.CURRENT_USER)
    return user ? JSON.parse(user) : null
  } catch (error) {
    console.error('Error reading current user:', error)
    return null
  }
}

/**
 * Set current logged in user
 * @param {Object} user - User object to set as current
 */
export const setCurrentUser = (user) => {
  try {
    localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(user))
  } catch (error) {
    console.error('Error setting current user:', error)
  }
}

/**
 * Clear current user session (logout)
 */
export const clearCurrentUser = () => {
  try {
    localStorage.removeItem(STORAGE_KEYS.CURRENT_USER)
  } catch (error) {
    console.error('Error clearing current user:', error)
  }
}

// ===== Transactions =====

/**
 * Add transaction to user's history
 * @param {string} userId - User ID
 * @param {Object} transaction - Transaction object { type, amount, date, description }
 * @returns {Object|null} Updated user or null
 */
export const addTransaction = (userId, transaction) => {
  const users = getUsers()
  const index = users.findIndex(user => user.id === userId)
  
  if (index === -1) return null
  
  const newTransaction = {
    id: `txn_${Date.now()}`,
    date: new Date().toISOString(),
    ...transaction
  }
  
  users[index].transactions = [newTransaction, ...(users[index].transactions || [])]
  saveUsers(users)
  
  // Update current user if it's the same user
  const currentUser = getCurrentUser()
  if (currentUser && currentUser.id === userId) {
    setCurrentUser(users[index])
  }
  
  return users[index]
}

// ===== Demo Data =====

/**
 * Seed demo data if no users exist
 */
export const seedDemoData = () => {
  const existingUsers = getUsers()
  
  if (existingUsers.length > 0) {
    console.log('Users already exist, skipping seed')
    return
  }
  
  const demoUsers = [
    {
      id: 'admin_001',
      name: 'Admin User',
      pin: '9999',
      balance: 0,
      isAdmin: true,
      transactions: [],
      createdAt: new Date().toISOString()
    },
    {
      id: 'user_001',
      name: 'John Doe',
      pin: '1234',
      balance: 5000.00,
      isAdmin: false,
      transactions: [
        {
          id: 'txn_demo_1',
          type: 'deposit',
          amount: 2000.00,
          date: new Date(Date.now() - 86400000 * 5).toISOString(),
          description: 'Initial deposit'
        },
        {
          id: 'txn_demo_2',
          type: 'deposit',
          amount: 3500.00,
          date: new Date(Date.now() - 86400000 * 3).toISOString(),
          description: 'Salary deposit'
        },
        {
          id: 'txn_demo_3',
          type: 'withdraw',
          amount: 500.00,
          date: new Date(Date.now() - 86400000).toISOString(),
          description: 'ATM withdrawal'
        }
      ],
      createdAt: new Date(Date.now() - 86400000 * 30).toISOString()
    },
    {
      id: 'user_002',
      name: 'Jane Smith',
      pin: '5678',
      balance: 12500.50,
      isAdmin: false,
      transactions: [
        {
          id: 'txn_demo_4',
          type: 'deposit',
          amount: 10000.00,
          date: new Date(Date.now() - 86400000 * 10).toISOString(),
          description: 'Wire transfer'
        },
        {
          id: 'txn_demo_5',
          type: 'deposit',
          amount: 3000.00,
          date: new Date(Date.now() - 86400000 * 5).toISOString(),
          description: 'Check deposit'
        },
        {
          id: 'txn_demo_6',
          type: 'withdraw',
          amount: 499.50,
          date: new Date(Date.now() - 86400000 * 2).toISOString(),
          description: 'ATM withdrawal'
        }
      ],
      createdAt: new Date(Date.now() - 86400000 * 60).toISOString()
    }
  ]
  
  saveUsers(demoUsers)
  console.log('Demo data seeded successfully')
}

// ===== Utility Functions =====

/**
 * Clear all ATM data from localStorage
 */
export const clearAllData = () => {
  localStorage.removeItem(STORAGE_KEYS.USERS)
  localStorage.removeItem(STORAGE_KEYS.CURRENT_USER)
}

/**
 * Check if user is admin
 * @param {Object} user - User object
 * @returns {boolean}
 */
export const isAdmin = (user) => {
  return user && user.isAdmin === true
}

/**
 * Delete user by ID
 * @param {string} id - User ID
 * @returns {boolean} True if user was deleted, false otherwise
 */
export const deleteUser = (id) => {
  const users = getUsers()
  const index = users.findIndex(user => user.id === id)
  
  if (index === -1) return false
  
  users.splice(index, 1)
  saveUsers(users)
  
  // Clear current user if it's the deleted user
  const currentUser = getCurrentUser()
  if (currentUser && currentUser.id === id) {
    clearCurrentUser()
  }
  
  return true
}

/**
 * Create a new user
 * @param {Object} userData - User data { name, pin, balance }
 * @returns {Object|null} Created user or null
 */
export const createUser = (userData) => {
  const users = getUsers()
  
  // Generate user ID
  const userCount = users.filter(u => !u.isAdmin).length
  const newId = `user_${String(userCount + 1).padStart(3, '0')}`
  
  const newUser = {
    id: newId,
    name: userData.name,
    pin: userData.pin,
    balance: userData.balance || 0,
    isAdmin: false,
    transactions: [],
    createdAt: new Date().toISOString()
  }
  
  users.push(newUser)
  saveUsers(users)
  
  return newUser
}

// ===== PIN Attempts & Blocking =====

/**
 * Get PIN attempt count
 * @returns {number} Number of failed attempts
 */
export const getPinAttempts = () => {
  try {
    const attempts = localStorage.getItem(STORAGE_KEYS.PIN_ATTEMPTS)
    return attempts ? parseInt(attempts, 10) : 0
  } catch (error) {
    console.error('Error reading PIN attempts:', error)
    return 0
  }
}

/**
 * Increment PIN attempt count
 * @returns {number} New attempt count
 */
export const incrementPinAttempts = () => {
  const attempts = getPinAttempts() + 1
  try {
    localStorage.setItem(STORAGE_KEYS.PIN_ATTEMPTS, attempts.toString())
    
    // If 3 or more attempts, block for 30 seconds
    if (attempts >= 3) {
      const blockedUntil = Date.now() + 30000 // 30 seconds
      localStorage.setItem(STORAGE_KEYS.PIN_BLOCKED_UNTIL, blockedUntil.toString())
    }
    
    return attempts
  } catch (error) {
    console.error('Error incrementing PIN attempts:', error)
    return attempts
  }
}

/**
 * Reset PIN attempt count
 */
export const resetPinAttempts = () => {
  try {
    localStorage.removeItem(STORAGE_KEYS.PIN_ATTEMPTS)
    localStorage.removeItem(STORAGE_KEYS.PIN_BLOCKED_UNTIL)
  } catch (error) {
    console.error('Error resetting PIN attempts:', error)
  }
}

/**
 * Check if PIN input is blocked
 * @returns {Object} { blocked: boolean, remainingSeconds: number }
 */
export const isPinBlocked = () => {
  try {
    const blockedUntil = localStorage.getItem(STORAGE_KEYS.PIN_BLOCKED_UNTIL)
    if (!blockedUntil) {
      return { blocked: false, remainingSeconds: 0 }
    }
    
    const blockedUntilTime = parseInt(blockedUntil, 10)
    const now = Date.now()
    
    if (now >= blockedUntilTime) {
      // Block expired, reset
      resetPinAttempts()
      return { blocked: false, remainingSeconds: 0 }
    }
    
    const remainingSeconds = Math.ceil((blockedUntilTime - now) / 1000)
    return { blocked: true, remainingSeconds }
  } catch (error) {
    console.error('Error checking PIN block:', error)
    return { blocked: false, remainingSeconds: 0 }
  }
}
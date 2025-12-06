import { useCallback, useEffect, useState } from 'react'

/**
 * Custom hook for syncing state with localStorage
 * @param {string} key - localStorage key
 * @param {any} initialValue - Initial value if key doesn't exist
 * @returns {[any, Function, Function]} [storedValue, setValue, removeValue]
 */
function useLocalStorage(key, initialValue) {
  // Get initial value from localStorage or use provided initialValue
  const [storedValue, setStoredValue] = useState(() => {
    try {
      const item = window.localStorage.getItem(key)
      return item ? JSON.parse(item) : initialValue
    } catch (error) {
      console.error(`Error reading localStorage key "${key}":`, error)
      return initialValue
    }
  })

  // Update localStorage when state changes
  const setValue = useCallback((value) => {
    try {
      // Allow value to be a function for same API as useState
      const valueToStore = value instanceof Function ? value(storedValue) : value
      setStoredValue(valueToStore)
      window.localStorage.setItem(key, JSON.stringify(valueToStore))
      
      // Dispatch custom event for cross-tab sync
      window.dispatchEvent(new CustomEvent('local-storage-change', {
        detail: { key, value: valueToStore }
      }))
    } catch (error) {
      console.error(`Error setting localStorage key "${key}":`, error)
    }
  }, [key, storedValue])

  // Remove value from localStorage
  const removeValue = useCallback(() => {
    try {
      setStoredValue(initialValue)
      window.localStorage.removeItem(key)
      
      window.dispatchEvent(new CustomEvent('local-storage-change', {
        detail: { key, value: null }
      }))
    } catch (error) {
      console.error(`Error removing localStorage key "${key}":`, error)
    }
  }, [key, initialValue])

  // Listen for changes in other tabs/windows
  useEffect(() => {
    const handleStorageChange = (event) => {
      if (event.key === key && event.newValue !== null) {
        try {
          setStoredValue(JSON.parse(event.newValue))
        } catch (error) {
          console.error(`Error parsing localStorage change for key "${key}":`, error)
        }
      } else if (event.key === key && event.newValue === null) {
        setStoredValue(initialValue)
      }
    }

    // Listen for storage events from other tabs
    window.addEventListener('storage', handleStorageChange)
    
    return () => {
      window.removeEventListener('storage', handleStorageChange)
    }
  }, [key, initialValue])

  return [storedValue, setValue, removeValue]
}

export default useLocalStorage

/**
 * Hook for managing current user session
 * @returns {Object} { user, login, logout, isLoggedIn }
 */
export function useCurrentUser() {
  const [user, setUser, removeUser] = useLocalStorage('atm_current_user', null)
  
  const login = useCallback((userData) => {
    setUser(userData)
  }, [setUser])
  
  const logout = useCallback(() => {
    removeUser()
  }, [removeUser])
  
  return {
    user,
    login,
    logout,
    isLoggedIn: user !== null
  }
}

/**
 * Hook for managing users list
 * @returns {Object} { users, addUser, updateUser, deleteUser, getUserByPin }
 */
export function useUsers() {
  const [users, setUsers] = useLocalStorage('atm_users', [])
  
  const addUser = useCallback((newUser) => {
    setUsers(prev => [...prev, {
      ...newUser,
      id: `user_${Date.now()}`,
      createdAt: new Date().toISOString(),
      transactions: []
    }])
  }, [setUsers])
  
  const updateUser = useCallback((userId, updates) => {
    setUsers(prev => prev.map(user => 
      user.id === userId ? { ...user, ...updates } : user
    ))
  }, [setUsers])
  
  const deleteUser = useCallback((userId) => {
    setUsers(prev => prev.filter(user => user.id !== userId))
  }, [setUsers])
  
  const getUserByPin = useCallback((pin) => {
    return users.find(user => user.pin === pin) || null
  }, [users])
  
  return {
    users,
    addUser,
    updateUser,
    deleteUser,
    getUserByPin
  }
}
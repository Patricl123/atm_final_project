import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import Screen from '../components/Screen'
import Keypad from '../components/Keypad'
import { getUsers, setCurrentUser, isPinBlocked, incrementPinAttempts, resetPinAttempts } from '../utils/storage'
import '../styles/atm-layout.scss'

function Login() {
  const [pin, setPin] = useState('')
  const [hint, setHint] = useState('Enter your 4-digit PIN')
  const [error, setError] = useState('')
  const [blocked, setBlocked] = useState(false)
  const [remainingSeconds, setRemainingSeconds] = useState(0)
  const navigate = useNavigate()
  
  // Check block status on mount and periodically
  useEffect(() => {
    const checkBlock = () => {
      const blockStatus = isPinBlocked()
      setBlocked(blockStatus.blocked)
      setRemainingSeconds(blockStatus.remainingSeconds)
    }
    
    checkBlock()
    const interval = setInterval(checkBlock, 1000)
    
    return () => clearInterval(interval)
  }, [])
  
  const handleKey = (key) => {
    // Check if blocked
    const blockStatus = isPinBlocked()
    if (blockStatus.blocked) {
      setBlocked(true)
      setRemainingSeconds(blockStatus.remainingSeconds)
      setError(`Too many attempts. Please wait ${blockStatus.remainingSeconds} seconds.`)
      return
    }
    
    // Clear error when user starts typing
    if (error) {
      setError('')
    }
    
    switch (key) {
      case 'CLEAR':
        setPin('')
        setHint('Enter your 4-digit PIN')
        setError('')
        break
      case 'CANCEL':
        setPin('')
        setHint('Transaction cancelled. Enter your PIN')
        setError('')
        break
      case 'ENTER':
        if (pin.length === 4) {
          // Validate PIN format (only digits, exactly 4)
          if (!/^\d{4}$/.test(pin)) {
            setError('PIN must contain only digits')
            setPin('')
            setHint('Enter your 4-digit PIN')
            return
          }
          
          // Check for admin PIN (9999)
          if (pin === '9999') {
            // Find admin user or create session for admin access
            const users = getUsers()
            const adminUser = users.find(u => u.isAdmin === true)
            
            if (adminUser) {
              setCurrentUser(adminUser)
            } else {
              // Create temporary admin session
              const tempAdmin = {
                id: 'admin_temp',
                name: 'Admin',
                pin: '9999',
                isAdmin: true,
                balance: 0
              }
              setCurrentUser(tempAdmin)
            }
            resetPinAttempts()
            navigate('/admin')
            return
          }
          
          // Search for user with matching PIN
          const users = getUsers()
          const user = users.find(u => u.pin === pin)
          
          if (user) {
            // User found - set current user and redirect
            setCurrentUser(user)
            resetPinAttempts()
            navigate('/atm')
          } else {
            // User not found - increment attempts and show error
            const attempts = incrementPinAttempts()
            const newBlockStatus = isPinBlocked()
            
            if (newBlockStatus.blocked) {
              setBlocked(true)
              setRemainingSeconds(newBlockStatus.remainingSeconds)
              setError(`Too many attempts. Please wait ${newBlockStatus.remainingSeconds} seconds.`)
            } else {
              const remainingAttempts = 3 - attempts
              setError(`Invalid PIN. ${remainingAttempts} attempt${remainingAttempts !== 1 ? 's' : ''} remaining.`)
            }
            setPin('')
            setHint('Enter your 4-digit PIN')
          }
        } else {
          setHint('Please enter 4 digits')
        }
        break
      default:
        // Number keys only
        if (!/^\d$/.test(key)) {
          return
        }
        
        // Limit PIN to 4 digits
        if (pin.length < 4) {
          setPin(prev => prev + key)
          if (pin.length === 3) {
            setHint('Press ENTER to confirm')
          }
        }
        break
    }
  }
  
  return (
    <div className="atm">
      {/* ATM Header */}
      <div className="atm__header">
        <div className="atm__logo">BANK ATM</div>
        <div className="atm__indicator"></div>
        <div className="atm__card-slot"></div>
      </div>

      {/* ATM Body */}
      <div className="atm__body">
        {/* Left Side Buttons */}
        <div className="atm__left-panel">
          <button className="atm__side-btn"></button>
          <button className="atm__side-btn"></button>
          <button className="atm__side-btn"></button>
          <button className="atm__side-btn"></button>
        </div>

        {/* Main Area: Screen + Keypad */}
        <div className="atm__main">
          <div className="atm__screen-area">
            <Screen 
              pin={blocked ? '' : pin} 
              hint={blocked ? `Blocked. Please wait ${remainingSeconds} seconds.` : (error || hint)}
            />
          </div>
          <div className="atm__keypad-area" style={{ opacity: blocked ? 0.5 : 1, pointerEvents: blocked ? 'none' : 'auto' }}>
            <Keypad onKey={handleKey} />
          </div>
        </div>

        {/* Right Side Buttons */}
        <div className="atm__right-panel">
          <button className="atm__side-btn"></button>
          <button className="atm__side-btn"></button>
          <button className="atm__side-btn"></button>
          <button className="atm__side-btn"></button>
        </div>
      </div>

      {/* Cash Dispenser & Receipt Slot */}
      <div className="atm__cash-dispenser"></div>
      <div className="atm__receipt-slot"></div>
    </div>
  )
}

export default Login
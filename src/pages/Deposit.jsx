import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Screen from '../components/Screen'
import Keypad from '../components/Keypad'
import { getCurrentUser, updateUser, addTransaction, setCurrentUser } from '../utils/storage'
import '../styles/atm-layout.scss'

function Deposit() {
  const [user, setUser] = useState(null)
  const [amount, setAmount] = useState('')
  const [hint, setHint] = useState('Enter deposit amount')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [isProcessing, setIsProcessing] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    const currentUser = getCurrentUser()
    if (!currentUser) {
      navigate('/login')
      return
    }
    setUser(currentUser)
  }, [navigate])

  const handleKey = (key) => {
    // Disable input during processing
    if (isProcessing) {
      return
    }
    
    if (success) {
      // After success, any key goes back to menu
      if (key === 'ENTER' || key === 'CANCEL') {
        navigate('/atm')
      }
      return
    }

    // Clear error when user starts typing
    if (error) {
      setError('')
    }

    switch (key) {
      case 'CLEAR':
        setAmount('')
        setHint('Enter deposit amount')
        setError('')
        break
      case 'CANCEL':
        navigate('/atm')
        break
      case 'ENTER':
        if (!amount || amount.trim().length === 0) {
          setError('Please enter an amount')
          setHint('Enter deposit amount')
          return
        }
        
        const depositAmount = parseFloat(amount)
        
        // Validation
        if (isNaN(depositAmount)) {
          setError('Invalid amount. Please enter a valid number.')
          setAmount('')
          setHint('Enter deposit amount')
          return
        }
        
        if (depositAmount <= 0) {
          setError('Amount must be greater than 0')
          setAmount('')
          setHint('Enter deposit amount')
          return
        }
        
        // Check for negative values (shouldn't happen with parseFloat, but just in case)
        if (depositAmount < 0) {
          setError('Amount cannot be negative')
          setAmount('')
          setHint('Enter deposit amount')
          return
        }
        
        // Check maximum reasonable amount (e.g., 1 million)
        if (depositAmount > 1000000) {
          setError('Amount exceeds maximum limit ($1,000,000)')
          setAmount('')
          setHint('Enter deposit amount')
          return
        }
        
        // Process transaction
        setIsProcessing(true)
        setHint('Processing...')
        
        // Simulate processing delay
        setTimeout(() => {
          try {
            // Update balance
            const newBalance = (user.balance || 0) + depositAmount
            const updatedUser = updateUser(user.id, { balance: newBalance })
            
            if (updatedUser) {
              // Add transaction
              addTransaction(user.id, {
                type: 'deposit',
                amount: depositAmount,
                description: 'ATM deposit'
              })
              
              // Update current user
              const freshUser = getCurrentUser()
              setUser(freshUser)
              
              setSuccess(`Deposit successful! New balance: $${newBalance.toFixed(2)}`)
              setAmount('')
              setHint('Press ENTER to return to menu')
              setIsProcessing(false)
            } else {
              setError('Transaction failed. Please try again.')
              setAmount('')
              setHint('Enter deposit amount')
              setIsProcessing(false)
            }
          } catch (err) {
            setError('Transaction failed. Please try again.')
            setAmount('')
            setHint('Enter deposit amount')
            setIsProcessing(false)
          }
        }, 1000)
        break
      default:
        // Only allow digits and decimal point
        if (!/^[\d.]$/.test(key)) {
          return
        }
        
        // Number keys and decimal point
        if (key === '.' && amount.includes('.')) {
          // Already has decimal point
          return
        }
        if (key === '.' && amount.length === 0) {
          // Can't start with decimal point
          return
        }
        
        // Limit to reasonable length (e.g., 999999.99 = 9 characters)
        if (amount.length < 10) {
          setAmount(prev => prev + key)
          if (amount.length === 0) {
            setHint('Press ENTER to confirm')
          }
        }
        break
    }
  }

  if (!user) {
    return null
  }

  return (
    <div className="atm">
      <div className="atm__header">
        <div className="atm__logo">BANK ATM</div>
        <div className="atm__indicator"></div>
        <div className="atm__card-slot"></div>
      </div>

      <div className="atm__body">
        <div className="atm__left-panel">
          <button className="atm__side-btn"></button>
          <button className="atm__side-btn"></button>
          <button className="atm__side-btn"></button>
          <button className="atm__side-btn"></button>
        </div>

        <div className="atm__main">
          <div className="atm__screen-area" style={{ position: 'relative' }}>
            <Screen 
              pin={amount}
              hint={isProcessing ? 'Processing transaction...' : (success || error || hint)}
            />
            {isProcessing && (
              <div style={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
                color: '#00ff00',
                fontSize: '0.9rem',
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                zIndex: 100
              }}>
                <div style={{
                  width: '20px',
                  height: '20px',
                  border: '2px solid #00ff00',
                  borderTop: '2px solid transparent',
                  borderRadius: '50%',
                  animation: 'spin 1s linear infinite'
                }}></div>
                Processing...
              </div>
            )}
          </div>
          <div className="atm__keypad-area" style={{ opacity: isProcessing ? 0.5 : 1, pointerEvents: isProcessing ? 'none' : 'auto' }}>
            <Keypad onKey={handleKey} />
          </div>
        </div>

        <div className="atm__right-panel">
          <button className="atm__side-btn"></button>
          <button className="atm__side-btn"></button>
          <button className="atm__side-btn"></button>
          <button className="atm__side-btn"></button>
        </div>
      </div>

      <div className="atm__cash-dispenser"></div>
      <div className="atm__receipt-slot"></div>
    </div>
  )
}

export default Deposit
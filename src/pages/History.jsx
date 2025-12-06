import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Screen from '../components/Screen'
import Keypad from '../components/Keypad'
import { getCurrentUser } from '../utils/storage'
import '../styles/atm-layout.scss'

function History() {
  const [user, setUser] = useState(null)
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
    switch (key) {
      case 'ENTER':
      case 'CANCEL':
        navigate('/atm')
        break
      default:
        break
    }
  }

  if (!user) {
    return null
  }

  // Get transactions in reverse chronological order (newest first)
  const transactions = (user.transactions || []).sort((a, b) => {
    const dateA = new Date(a.date || 0)
    const dateB = new Date(b.date || 0)
    return dateB - dateA
  })

  // Format transaction for display
  const formatTransaction = (txn) => {
    const date = new Date(txn.date)
    const dateStr = date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric'
    })
    const timeStr = date.toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit' 
    })
    const type = txn.type === 'deposit' ? 'Deposit' : 'Withdraw'
    const amount = `$${txn.amount?.toFixed(2) || '0.00'}`
    return `${dateStr} ${timeStr} - ${type}: ${amount}`
  }

  // Create menu items for transactions
  const menuItems = []
  
  if (transactions.length === 0) {
    menuItems.push('No transactions found')
  } else {
    transactions.slice(0, 10).forEach((txn) => {
      menuItems.push(formatTransaction(txn))
    })
    if (transactions.length > 10) {
      menuItems.push(`... and ${transactions.length - 10} more`)
    }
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
          <div className="atm__screen-area">
            <Screen 
              pin=""
              hint="Transaction History"
              menuItems={menuItems}
            />
          </div>
          <div className="atm__keypad-area">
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

export default History
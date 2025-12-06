import { useState } from 'react'
import Screen from './Screen'
import Keypad from './Keypad'
import { updateUser, addTransaction, getUsers, saveUsers } from '../utils/storage'
import '../styles/atm-layout.scss'

function AdminUserCard({ user, onUserUpdate, onClose }) {
  const [view, setView] = useState('card') // 'card', 'balance', 'history', 'deposit'
  const [depositAmount, setDepositAmount] = useState('')
  const [hint, setHint] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const handleKey = (key) => {
    if (view === 'deposit') {
      handleDepositKey(key)
    } else {
      handleViewKey(key)
    }
  }

  const handleViewKey = (key) => {
    switch (key) {
      case 'ENTER':
      case 'CANCEL':
        if (view === 'card') {
          onClose()
        } else {
          setView('card')
          setError('')
          setSuccess('')
        }
        break
      default:
        break
    }
  }

  const handleDepositKey = (key) => {
    if (success) {
      if (key === 'ENTER' || key === 'CANCEL') {
        setView('card')
        setSuccess('')
        setDepositAmount('')
        onUserUpdate()
      }
      return
    }

    if (error) {
      setError('')
    }

    switch (key) {
      case 'CLEAR':
        setDepositAmount('')
        setHint('Enter deposit amount')
        setError('')
        break
      case 'CANCEL':
        setView('card')
        setDepositAmount('')
        setError('')
        setSuccess('')
        break
      case 'ENTER':
        if (depositAmount && depositAmount.length > 0) {
          const amount = parseFloat(depositAmount)
          
          if (isNaN(amount) || amount <= 0) {
            setError('Amount must be greater than 0')
            setDepositAmount('')
            setHint('Enter deposit amount')
          } else {
            // Update balance
            const newBalance = (user.balance || 0) + amount
            const updatedUser = updateUser(user.id, { balance: newBalance })
            
            if (updatedUser) {
              // Add transaction
              addTransaction(user.id, {
                type: 'deposit',
                amount: amount,
                description: 'Admin deposit'
              })
              
              setSuccess(`Deposit successful! New balance: $${newBalance.toFixed(2)}`)
              setDepositAmount('')
              setHint('Press ENTER to return')
              onUserUpdate()
            } else {
              setError('Transaction failed. Please try again.')
              setDepositAmount('')
            }
          }
        } else {
          setHint('Please enter an amount')
        }
        break
      default:
        if (key === '.' && depositAmount.includes('.')) {
          return
        }
        if (key === '.' && depositAmount.length === 0) {
          return
        }
        if (depositAmount.length < 10) {
          setDepositAmount(prev => prev + key)
          if (depositAmount.length === 0) {
            setHint('Press ENTER to confirm')
          }
        }
        break
    }
  }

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

  const transactions = (user.transactions || []).sort((a, b) => {
    const dateA = new Date(a.date || 0)
    const dateB = new Date(b.date || 0)
    return dateB - dateA
  })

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

  if (view === 'balance') {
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
                hint={`${user.name}'s Balance: $${(user.balance || 0).toFixed(2)}`}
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

  if (view === 'history') {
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
                hint={`${user.name}'s History`}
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

  if (view === 'deposit') {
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
                pin={depositAmount}
                hint={success || error || hint || `Admin Deposit for ${user.name}`}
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

  // Card view
  return (
    <div className="admin-user-card" style={{
      background: 'rgba(0, 0, 0, 0.3)',
      border: '1px solid rgba(0, 255, 0, 0.3)',
      borderRadius: '8px',
      padding: '15px',
      marginBottom: '10px'
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
        <div>
          <h3 style={{ margin: 0, color: '#00ff00' }}>{user.name}</h3>
          <p style={{ margin: '5px 0', color: 'rgba(0, 255, 0, 0.7)', fontSize: '0.9rem' }}>
            ID: {user.id} | Balance: ${(user.balance || 0).toFixed(2)}
          </p>
        </div>
      </div>
      <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
        <button
          onClick={() => setView('balance')}
          style={{
            padding: '8px 15px',
            background: 'rgba(0, 255, 0, 0.2)',
            border: '1px solid rgba(0, 255, 0, 0.5)',
            color: '#00ff00',
            borderRadius: '4px',
            cursor: 'pointer'
          }}
        >
          View Balance
        </button>
        <button
          onClick={() => setView('history')}
          style={{
            padding: '8px 15px',
            background: 'rgba(0, 255, 0, 0.2)',
            border: '1px solid rgba(0, 255, 0, 0.5)',
            color: '#00ff00',
            borderRadius: '4px',
            cursor: 'pointer'
          }}
        >
          View History
        </button>
        <button
          onClick={() => {
            setView('deposit')
            setDepositAmount('')
            setHint('Enter deposit amount')
            setError('')
            setSuccess('')
          }}
          style={{
            padding: '8px 15px',
            background: 'rgba(0, 255, 0, 0.2)',
            border: '1px solid rgba(0, 255, 0, 0.5)',
            color: '#00ff00',
            borderRadius: '4px',
            cursor: 'pointer'
          }}
        >
          Admin Deposit
        </button>
      </div>
    </div>
  )
}

export default AdminUserCard
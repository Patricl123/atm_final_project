import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Screen from '../components/Screen'
import Keypad from '../components/Keypad'
import { getCurrentUser, clearCurrentUser } from '../utils/storage'
import '../styles/atm-layout.scss'

function ATMMenu() {
  const [user, setUser] = useState(null)
  const [selectedOption, setSelectedOption] = useState(null)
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
      case '1':
        navigate('/atm/balance')
        break
      case '2':
        navigate('/atm/withdraw')
        break
      case '3':
        navigate('/atm/deposit')
        break
      case '4':
        navigate('/atm/history')
        break
      case '5':
      case 'CANCEL':
        // Logout
        clearCurrentUser()
        navigate('/login')
        break
      case 'ENTER':
        // If option selected, navigate
        if (selectedOption) {
          switch (selectedOption) {
            case '1':
              navigate('/atm/balance')
              break
            case '2':
              navigate('/atm/withdraw')
              break
            case '3':
              navigate('/atm/deposit')
              break
            case '4':
              navigate('/atm/history')
              break
            case '5':
              clearCurrentUser()
              navigate('/login')
              break
          }
        }
        break
      default:
        // Number keys for selection
        if (/^[1-5]$/.test(key)) {
          setSelectedOption(key)
        }
        break
    }
  }

  if (!user) {
    return null
  }

  const menuItems = [
    'Check Balance',
    'Withdraw Cash',
    'Deposit',
    'Transaction History',
    'Exit'
  ]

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
              hint={selectedOption ? `Selected: ${menuItems[parseInt(selectedOption) - 1]}. Press ENTER to confirm.` : 'Select an option'}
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

export default ATMMenu
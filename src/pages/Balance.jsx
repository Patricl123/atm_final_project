import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Screen from '../components/Screen'
import Keypad from '../components/Keypad'
import { getCurrentUser } from '../utils/storage'
import '../styles/atm-layout.scss'

function Balance() {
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

  const formattedBalance = user.balance?.toFixed(2) || '0.00'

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
              hint={`Your current balance: $${formattedBalance}`}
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

export default Balance
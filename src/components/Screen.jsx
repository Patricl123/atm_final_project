import '../styles/screen.scss'

function Screen({ pin = '', hint = 'Enter your PIN', menuItems = [] }) {
  // Mask PIN as asterisks
  const maskedPin = '*'.repeat(pin.length)
  
  return (
    <div className="screen">
      <div className="screen__content">
        <h2 className="screen__title">BANK ATM</h2>
        
        {/* PIN Display */}
        <div className="screen__pin-display">
          <div className="screen__pin-label">PIN:</div>
          <div className="screen__pin-value">
            {maskedPin || '____'}
            <span className="screen__cursor"></span>
          </div>
        </div>
        
        {/* Hint Line */}
        <p className="screen__hint">{hint}</p>
        
        {/* Menu Placeholder */}
        {menuItems.length > 0 && (
          <ul className="screen__menu">
            {menuItems.map((item, index) => (
              <li key={index}>{index + 1}. {item}</li>
            ))}
          </ul>
        )}
        
        {/* Default Menu when no items */}
        {menuItems.length === 0 && (
          <div className="screen__menu-placeholder">
            <p>1. Check Balance</p>
            <p>2. Withdraw Cash</p>
            <p>3. Deposit</p>
            <p>4. Transaction History</p>
            <p>5. Exit</p>
          </div>
        )}
      </div>
    </div>
  )
}

export default Screen
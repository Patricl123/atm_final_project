import '../styles/keypad.scss'

function Keypad({ onKey }) {
  const handleClick = (key) => {
    if (onKey) {
      onKey(key)
    }
  }
  
  return (
    <div className="keypad">
      {/* Row 1 */}
      <button 
        className="keypad__btn keypad__btn--number" 
        onClick={() => handleClick('1')}
      >
        1
      </button>
      <button 
        className="keypad__btn keypad__btn--number" 
        onClick={() => handleClick('2')}
      >
        2
      </button>
      <button 
        className="keypad__btn keypad__btn--number" 
        onClick={() => handleClick('3')}
      >
        3
      </button>
      <button 
        className="keypad__btn keypad__btn--function keypad__btn--cancel" 
        onClick={() => handleClick('CANCEL')}
      >
        CANCEL
      </button>
      
      {/* Row 2 */}
      <button 
        className="keypad__btn keypad__btn--number" 
        onClick={() => handleClick('4')}
      >
        4
      </button>
      <button 
        className="keypad__btn keypad__btn--number" 
        onClick={() => handleClick('5')}
      >
        5
      </button>
      <button 
        className="keypad__btn keypad__btn--number" 
        onClick={() => handleClick('6')}
      >
        6
      </button>
      <button 
        className="keypad__btn keypad__btn--function keypad__btn--clear" 
        onClick={() => handleClick('CLEAR')}
      >
        CLEAR
      </button>
      
      {/* Row 3 */}
      <button 
        className="keypad__btn keypad__btn--number" 
        onClick={() => handleClick('7')}
      >
        7
      </button>
      <button 
        className="keypad__btn keypad__btn--number" 
        onClick={() => handleClick('8')}
      >
        8
      </button>
      <button 
        className="keypad__btn keypad__btn--number" 
        onClick={() => handleClick('9')}
      >
        9
      </button>
      <button 
        className="keypad__btn keypad__btn--enter" 
        onClick={() => handleClick('ENTER')}
      >
        ENTER
      </button>
      
      {/* Row 4 */}
      <button className="keypad__btn keypad__btn--blank" disabled></button>
      <button 
        className="keypad__btn keypad__btn--number" 
        onClick={() => handleClick('0')}
      >
        0
      </button>
      <button className="keypad__btn keypad__btn--blank" disabled></button>
    </div>
  )
}

export default Keypad
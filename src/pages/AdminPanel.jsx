import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import AdminUserCard from '../components/AdminUserCard'
import { getUsers, createUser, updateUser, deleteUser, getCurrentUser, isAdmin } from '../utils/storage'

function AdminPanel() {
  const [users, setUsers] = useState([])
  const [selectedUser, setSelectedUser] = useState(null)
  const [view, setView] = useState('list') // 'list', 'create', 'edit', 'delete'
  const [formData, setFormData] = useState({ name: '', pin: '', balance: '' })
  const [hint, setHint] = useState('')
  const [error, setError] = useState('')
  const navigate = useNavigate()

  useEffect(() => {
    const currentUser = getCurrentUser()
    if (!currentUser || !isAdmin(currentUser)) {
      // Check if user entered admin PIN (9999)
      // For now, redirect to login - admin access should be via login with admin PIN
      navigate('/login')
      return
    }
    loadUsers()
  }, [navigate])

  const loadUsers = () => {
    const allUsers = getUsers()
    // Filter out admin users from the list
    const regularUsers = allUsers.filter(u => !u.isAdmin)
    setUsers(regularUsers)
  }


  const saveUser = () => {
    // Validate
    if (!formData.name.trim()) {
      setError('Name cannot be empty')
      return
    }
    
    if (formData.pin.length !== 4) {
      setError('PIN must be exactly 4 digits')
      return
    }
    
    // Check if PIN is already taken by another user
    const users = getUsers()
    const pinTaken = users.find(u => u.pin === formData.pin && u.id !== selectedUser?.id)
    if (pinTaken) {
      setError('PIN already taken by another user')
      return
    }
    
    if (view === 'create') {
      // Create new user
      const balance = parseFloat(formData.balance) || 0
      if (isNaN(balance) || balance < 0) {
        setError('Balance must be a valid number >= 0')
        return
      }
      
      const newUser = createUser({
        name: formData.name.trim(),
        pin: formData.pin,
        balance: balance
      })
      
      if (newUser) {
        loadUsers()
        setView('list')
        setFormData({ name: '', pin: '', balance: '' })
        setError('')
        setHint('User created successfully')
        setTimeout(() => setHint(''), 2000)
      } else {
        setError('Failed to create user')
      }
    } else if (view === 'edit') {
      // Update existing user
      const updates = {
        name: formData.name.trim(),
        pin: formData.pin
      }
      
      const updatedUser = updateUser(selectedUser.id, updates)
      
      if (updatedUser) {
        loadUsers()
        setView('list')
        setFormData({ name: '', pin: '', balance: '' })
        setSelectedUser(null)
        setError('')
        setHint('User updated successfully')
        setTimeout(() => setHint(''), 2000)
      } else {
        setError('Failed to update user')
      }
    }
  }

  const startCreate = () => {
    setView('create')
    setFormData({ name: '', pin: '', balance: '' })
    setError('')
    setHint('')
  }

  const startEdit = (user) => {
    setView('edit')
    setSelectedUser(user)
    setFormData({ name: user.name, pin: user.pin, balance: '' })
    setError('')
    setHint('')
  }

  const startDelete = (user) => {
    setView('delete')
    setSelectedUser(user)
    setError('')
    setHint('')
  }

  if (selectedUser && view === 'list') {
    return (
      <AdminUserCard 
        user={selectedUser} 
        onUserUpdate={loadUsers}
        onClose={() => {
          setSelectedUser(null)
          loadUsers()
        }}
      />
    )
  }

  if (view === 'create' || view === 'edit') {
    const title = view === 'create' ? 'Create User' : `Edit ${selectedUser?.name || 'User'}`
    
    const handleSubmit = (e) => {
      e.preventDefault()
      saveUser()
    }
    
    return (
      <div style={{ 
        padding: '20px', 
        background: '#000', 
        minHeight: '100vh',
        color: '#00ff00',
        fontFamily: 'monospace'
      }}>
        <h1 style={{ marginBottom: '20px' }}>{title}</h1>
        
        {error && (
          <div style={{ 
            padding: '10px', 
            background: 'rgba(255, 0, 0, 0.2)', 
            border: '1px solid rgba(255, 0, 0, 0.5)',
            borderRadius: '4px',
            marginBottom: '20px',
            color: '#ff0000'
          }}>
            {error}
          </div>
        )}
        
        {hint && (
          <div style={{ 
            padding: '10px', 
            background: 'rgba(0, 255, 0, 0.1)', 
            border: '1px solid rgba(0, 255, 0, 0.3)',
            borderRadius: '4px',
            marginBottom: '20px'
          }}>
            {hint}
          </div>
        )}
        
        <form onSubmit={handleSubmit} style={{ maxWidth: '500px' }}>
          <div style={{ marginBottom: '15px' }}>
            <label style={{ display: 'block', marginBottom: '5px' }}>Name:</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
              style={{
                width: '100%',
                padding: '10px',
                background: 'rgba(0, 0, 0, 0.5)',
                border: '1px solid rgba(0, 255, 0, 0.5)',
                borderRadius: '4px',
                color: '#00ff00',
                fontFamily: 'monospace',
                fontSize: '1rem'
              }}
              required
            />
          </div>
          
          <div style={{ marginBottom: '15px' }}>
            <label style={{ display: 'block', marginBottom: '5px' }}>PIN (4 digits):</label>
            <input
              type="text"
              value={formData.pin}
              onChange={(e) => {
                const value = e.target.value.replace(/\D/g, '').slice(0, 4)
                setFormData(prev => ({ ...prev, pin: value }))
              }}
              maxLength={4}
              style={{
                width: '100%',
                padding: '10px',
                background: 'rgba(0, 0, 0, 0.5)',
                border: '1px solid rgba(0, 255, 0, 0.5)',
                borderRadius: '4px',
                color: '#00ff00',
                fontFamily: 'monospace',
                fontSize: '1rem'
              }}
              required
            />
          </div>
          
          {view === 'create' && (
            <div style={{ marginBottom: '15px' }}>
              <label style={{ display: 'block', marginBottom: '5px' }}>Initial Balance:</label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={formData.balance}
                onChange={(e) => setFormData(prev => ({ ...prev, balance: e.target.value }))}
                style={{
                  width: '100%',
                  padding: '10px',
                  background: 'rgba(0, 0, 0, 0.5)',
                  border: '1px solid rgba(0, 255, 0, 0.5)',
                  borderRadius: '4px',
                  color: '#00ff00',
                  fontFamily: 'monospace',
                  fontSize: '1rem'
                }}
                required
              />
            </div>
          )}
          
          <div style={{ display: 'flex', gap: '10px' }}>
            <button
              type="submit"
              style={{
                padding: '10px 20px',
                background: 'rgba(0, 255, 0, 0.2)',
                border: '1px solid rgba(0, 255, 0, 0.5)',
                color: '#00ff00',
                borderRadius: '4px',
                cursor: 'pointer',
                fontFamily: 'monospace'
              }}
            >
              Save
            </button>
            <button
              type="button"
              onClick={() => {
                setView('list')
                setFormData({ name: '', pin: '', balance: '' })
                setError('')
                setHint('')
                setSelectedUser(null)
              }}
              style={{
                padding: '10px 20px',
                background: 'rgba(255, 0, 0, 0.2)',
                border: '1px solid rgba(255, 0, 0, 0.5)',
                color: '#ff0000',
                borderRadius: '4px',
                cursor: 'pointer',
                fontFamily: 'monospace'
              }}
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    )
  }

  if (view === 'delete') {
    const handleDeleteConfirm = () => {
      if (deleteUser(selectedUser.id)) {
        loadUsers()
        setView('list')
        setSelectedUser(null)
        setError('')
        setHint('User deleted successfully')
        setTimeout(() => setHint(''), 2000)
      } else {
        setError('Failed to delete user')
      }
    }
    
    return (
      <div style={{ 
        padding: '20px', 
        background: '#000', 
        minHeight: '100vh',
        color: '#00ff00',
        fontFamily: 'monospace'
      }}>
        <h1 style={{ marginBottom: '20px' }}>Delete User</h1>
        
        {error && (
          <div style={{ 
            padding: '10px', 
            background: 'rgba(255, 0, 0, 0.2)', 
            border: '1px solid rgba(255, 0, 0, 0.5)',
            borderRadius: '4px',
            marginBottom: '20px',
            color: '#ff0000'
          }}>
            {error}
          </div>
        )}
        
        <div style={{ 
          padding: '20px', 
          background: 'rgba(255, 0, 0, 0.1)', 
          border: '1px solid rgba(255, 0, 0, 0.3)',
          borderRadius: '8px',
          marginBottom: '20px'
        }}>
          <p style={{ fontSize: '1.2rem', marginBottom: '10px' }}>
            Are you sure you want to delete user <strong>{selectedUser?.name}</strong>?
          </p>
          <p style={{ color: 'rgba(255, 0, 0, 0.7)' }}>
            This action cannot be undone.
          </p>
        </div>
        
        <div style={{ display: 'flex', gap: '10px' }}>
          <button
            onClick={handleDeleteConfirm}
            style={{
              padding: '10px 20px',
              background: 'rgba(255, 0, 0, 0.2)',
              border: '1px solid rgba(255, 0, 0, 0.5)',
              color: '#ff0000',
              borderRadius: '4px',
              cursor: 'pointer',
              fontFamily: 'monospace'
            }}
          >
            Confirm Delete
          </button>
          <button
            onClick={() => {
              setView('list')
              setSelectedUser(null)
              setError('')
              setHint('')
            }}
            style={{
              padding: '10px 20px',
              background: 'rgba(0, 255, 0, 0.2)',
              border: '1px solid rgba(0, 255, 0, 0.5)',
              color: '#00ff00',
              borderRadius: '4px',
              cursor: 'pointer',
              fontFamily: 'monospace'
            }}
          >
            Cancel
          </button>
        </div>
      </div>
    )
  }

  // List view
  return (
    <div style={{ 
      padding: '20px', 
      background: '#000', 
      minHeight: '100vh',
      color: '#00ff00',
      fontFamily: 'monospace'
    }}>
      <div style={{ marginBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1 style={{ margin: 0 }}>Admin Panel</h1>
        <button
          onClick={() => navigate('/login')}
          style={{
            padding: '10px 20px',
            background: 'rgba(255, 0, 0, 0.2)',
            border: '1px solid rgba(255, 0, 0, 0.5)',
            color: '#ff0000',
            borderRadius: '4px',
            cursor: 'pointer'
          }}
        >
          Logout
        </button>
      </div>

      <div style={{ marginBottom: '20px', display: 'flex', gap: '10px' }}>
        <button
          onClick={startCreate}
          style={{
            padding: '10px 20px',
            background: 'rgba(0, 255, 0, 0.2)',
            border: '1px solid rgba(0, 255, 0, 0.5)',
            color: '#00ff00',
            borderRadius: '4px',
            cursor: 'pointer'
          }}
        >
          Create User
        </button>
      </div>

      {hint && (
        <div style={{ 
          padding: '10px', 
          background: 'rgba(0, 255, 0, 0.1)', 
          border: '1px solid rgba(0, 255, 0, 0.3)',
          borderRadius: '4px',
          marginBottom: '20px'
        }}>
          {hint}
        </div>
      )}

      <div>
        <h2 style={{ marginBottom: '15px' }}>Users ({users.length})</h2>
        {users.length === 0 ? (
          <p>No users found</p>
        ) : (
          users.map(user => (
            <div 
              key={user.id} 
              style={{
                background: 'rgba(0, 0, 0, 0.3)',
                border: '1px solid rgba(0, 255, 0, 0.3)',
                borderRadius: '8px',
                padding: '15px',
                marginBottom: '10px'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                <div>
                  <h3 style={{ margin: 0, color: '#00ff00' }}>{user.name}</h3>
                  <p style={{ margin: '5px 0', color: 'rgba(0, 255, 0, 0.7)', fontSize: '0.9rem' }}>
                    ID: {user.id} | PIN: {user.pin} | Balance: ${(user.balance || 0).toFixed(2)}
                  </p>
                </div>
              </div>
              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                <button
                  onClick={() => setSelectedUser(user)}
                  style={{
                    padding: '8px 15px',
                    background: 'rgba(0, 255, 0, 0.2)',
                    border: '1px solid rgba(0, 255, 0, 0.5)',
                    color: '#00ff00',
                    borderRadius: '4px',
                    cursor: 'pointer'
                  }}
                >
                  View Details
                </button>
                <button
                  onClick={() => startEdit(user)}
                  style={{
                    padding: '8px 15px',
                    background: 'rgba(255, 255, 0, 0.2)',
                    border: '1px solid rgba(255, 255, 0, 0.5)',
                    color: '#ffff00',
                    borderRadius: '4px',
                    cursor: 'pointer'
                  }}
                >
                  Edit
                </button>
                <button
                  onClick={() => startDelete(user)}
                  style={{
                    padding: '8px 15px',
                    background: 'rgba(255, 0, 0, 0.2)',
                    border: '1px solid rgba(255, 0, 0, 0.5)',
                    color: '#ff0000',
                    borderRadius: '4px',
                    cursor: 'pointer'
                  }}
                >
                  Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}

export default AdminPanel
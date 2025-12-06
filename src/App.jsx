import { Routes, Route, Navigate } from 'react-router-dom'
import Login from './pages/Login'
import ATMMenu from './pages/ATMMenu'
import Balance from './pages/Balance'
import Withdraw from './pages/Withdraw'
import Deposit from './pages/Deposit'
import History from './pages/History'
import AdminPanel from './pages/AdminPanel'
import { getCurrentUser, isAdmin } from './utils/storage'

// Protected Route Component
function ProtectedRoute({ children }) {
  const currentUser = getCurrentUser()
  
  if (!currentUser) {
    return <Navigate to="/login" replace />
  }
  
  return children
}

// Admin Protected Route Component
function AdminProtectedRoute({ children }) {
  const currentUser = getCurrentUser()
  
  if (!currentUser) {
    return <Navigate to="/login" replace />
  }
  
  // Check if user is admin (by isAdmin flag or PIN 9999)
  if (!isAdmin(currentUser) && currentUser.pin !== '9999') {
    return <Navigate to="/login" replace />
  }
  
  return children
}

function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route 
        path="/atm" 
        element={
          <ProtectedRoute>
            <ATMMenu />
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/atm/balance" 
        element={
          <ProtectedRoute>
            <Balance />
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/atm/withdraw" 
        element={
          <ProtectedRoute>
            <Withdraw />
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/atm/deposit" 
        element={
          <ProtectedRoute>
            <Deposit />
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/atm/history" 
        element={
          <ProtectedRoute>
            <History />
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/admin" 
        element={
          <AdminProtectedRoute>
            <AdminPanel />
          </AdminProtectedRoute>
        } 
      />
      <Route path="/" element={<Navigate to="/login" replace />} />
    </Routes>
  )
}

export default App

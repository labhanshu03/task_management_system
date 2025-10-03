import { Routes, Route, Navigate, Link } from 'react-router-dom'
import { AuthProvider, useAuth } from './auth/AuthContext'
import LoginPage from './auth/LoginPage'
import Dashboard from './tasks/Dashboard'
import TaskDetailsPage from './tasks/TaskDetailsPage'
import UsersAdminPage from './users/UsersAdminPage'
import './index.css'

function ProtectedRoute({ children, roles }) {
  const { user } = useAuth()
  if (!user) return <Navigate to="/login" replace />
  if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />
  return children
}

function Nav() {
  const { user, logout } = useAuth()
  return (
    <div className="flex items-center justify-between p-4 bg-gray-900 text-white">
      <Link to="/" className="font-semibold">Task Manager</Link>
      <div className="flex items-center gap-4">
        {user ? (
          <>
            {user.role === 'admin' && (
              <Link to="/admin/users" className="px-3 py-1 rounded bg-gray-700 hover:bg-gray-600">Users</Link>
            )}
            <span>{user.name} ({user.role})</span>
            <button onClick={logout} className="px-3 py-1 rounded bg-red-600 hover:bg-red-700">Logout</button>
          </>
        ) : (
          <Link to="/login" className="px-3 py-1 rounded bg-blue-600 hover:bg-blue-700">Login</Link>
        )}
      </div>
    </div>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <Nav />
      <div className="p-4 max-w-6xl mx-auto">
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
          <Route path="/tasks/:id" element={<ProtectedRoute><TaskDetailsPage /></ProtectedRoute>} />
          <Route path="/admin/users" element={<ProtectedRoute roles={['admin']}><UsersAdminPage /></ProtectedRoute>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </AuthProvider>
  )
}

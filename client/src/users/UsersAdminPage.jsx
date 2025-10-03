import { useEffect, useState } from 'react'
import { useAuth } from '../auth/AuthContext'

export default function UsersAdminPage() {
  const { API_URL, token } = useAuth()
  const [users, setUsers] = useState([])
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState('user')

  const load = async () => {
    const res = await fetch(`${API_URL}/users`, { headers: { Authorization: `Bearer ${token}` } })
    if (res.ok) setUsers(await res.json())
  }

  useEffect(() => { load() }, [])

  const createUser = async (e) => {
    e.preventDefault()
    const res = await fetch(`${API_URL}/users`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ name, email, password, role })
    })
    if (res.ok) {
      setName(''); setEmail(''); setPassword(''); setRole('user')
      load()
    }
  }

  const del = async (id) => {
    if (!confirm('Delete this user?')) return
    const res = await fetch(`${API_URL}/users/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } })
    if (res.ok) load()
  }

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold">Manage Users</h1>

      <form onSubmit={createUser} className="grid grid-cols-4 gap-3 items-end">
        <div>
          <label className="block text-sm mb-1">Name</label>
          <input className="w-full border rounded px-3 py-2" value={name} onChange={e=>setName(e.target.value)} />
        </div>
        <div>
          <label className="block text-sm mb-1">Email</label>
          <input className="w-full border rounded px-3 py-2" value={email} onChange={e=>setEmail(e.target.value)} />
        </div>
        <div>
          <label className="block text-sm mb-1">Password</label>
          <input type="password" className="w-full border rounded px-3 py-2" value={password} onChange={e=>setPassword(e.target.value)} />
        </div>
        <div>
          <label className="block text-sm mb-1">Role</label>
          <select className="w-full border rounded px-3 py-2" value={role} onChange={e=>setRole(e.target.value)}>
            <option value="user">User</option>
            <option value="admin">Admin</option>
          </select>
        </div>
        <div>
          <button className="px-3 py-2 rounded bg-blue-600 text-white">Create</button>
        </div>
      </form>

      <table className="w-full text-left border">
        <thead>
          <tr className="bg-gray-100">
            <th className="p-2 border">Name</th>
            <th className="p-2 border">Email</th>
            <th className="p-2 border">Role</th>
            <th className="p-2 border"></th>
          </tr>
        </thead>
        <tbody>
          {users.map(u => (
            <tr key={u._id}>
              <td className="p-2 border">{u.name}</td>
              <td className="p-2 border">{u.email}</td>
              <td className="p-2 border">{u.role}</td>
              <td className="p-2 border text-right"><button onClick={()=>del(u._id)} className="px-2 py-1 rounded bg-red-600 text-white">Delete</button></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}



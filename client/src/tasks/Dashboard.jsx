import { useEffect, useMemo, useState } from 'react'
import { useAuth } from '../auth/AuthContext'
import TaskForm from './TaskForm'
import { Link } from 'react-router-dom'

const priorityColor = {
  low: 'bg-green-100 border-green-300',
  medium: 'bg-yellow-100 border-yellow-300',
  high: 'bg-red-100 border-red-300',
}

export default function Dashboard() {
  const { user, token, API_URL } = useAuth()
  const [page, setPage] = useState(1)
  const [limit] = useState(6)
  const [status, setStatus] = useState('')
  const [priority, setPriority] = useState('')
  const [data, setData] = useState({ items: [], total: 0, pages: 0 })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const query = useMemo(() => {
    const params = new URLSearchParams()
    params.set('page', String(page))
    params.set('limit', String(limit))
    if (status) params.set('status', status)
    if (priority) params.set('priority', priority)
    if (user.role === 'admin') params.set('mine', 'true')
    return params.toString()
  }, [page, limit, status, priority, user.role])

  async function fetchTasks() {
    setLoading(true)
    setError('')
    try {
      const res = await fetch(`${API_URL}/tasks?${query}`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      if (!res.ok) throw new Error('Failed to load tasks')
      const json = await res.json()
      setData(json)
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchTasks() }, [query])

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-xl font-semibold">{user.role === 'admin' ? 'Tasks you assigned' : 'Your tasks'}</h1>
        {user.role === 'admin' && (
          <TaskForm onSaved={fetchTasks} />
        )}
      </div>

      <div className="flex gap-3 mb-4">
        <select value={status} onChange={e=>{setStatus(e.target.value); setPage(1)}} className="border rounded px-2 py-1">
          <option value="">All Status</option>
          <option value="pending">Pending</option>
          <option value="in_progress">In Progress</option>
          <option value="completed">Completed</option>
        </select>
        <select value={priority} onChange={e=>{setPriority(e.target.value); setPage(1)}} className="border rounded px-2 py-1">
          <option value="">All Priority</option>
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
        </select>
      </div>

      {loading ? (
        <div>Loading...</div>
      ) : error ? (
        <div className="text-red-600">{error}</div>
      ) : (
        <TaskList data={data} onPage={setPage} onChange={fetchTasks} />
      )}
    </div>
  )
}

function TaskList({ data, onPage, onChange }) {
  const { user, token, API_URL } = useAuth()

  const updateStatus = async (id, status) => {
    const res = await fetch(`${API_URL}/tasks/${id}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ status }),
    })
    if (res.ok) onChange()
  }

  const deleteTask = async (id) => {
    if (!confirm('Delete this task?')) return
    const res = await fetch(`${API_URL}/tasks/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    })
    if (res.ok) onChange()
  }

  return (
    <div>
      <div className="grid md:grid-cols-3 gap-4">
        {data.items.map(task => (
          <div key={task._id} className={`border rounded p-3 ${priorityColor[task.priority]}`}>
            <div className="flex items-start justify-between">
              <div>
                <h3 className="font-semibold">{task.title}</h3>
                <div className="text-sm text-gray-600">
                  Due: {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : '—'}
                </div>
                {/* description intentionally hidden in list */}
                <div className="text-xs mt-2 text-gray-700">
                  Assignees: {Array.isArray(task.assignees) ? task.assignees.map(a=>a.name || a).join(', ') : '—'}
                </div>
              </div>
              <span className="text-xs px-2 py-1 rounded bg-gray-800 text-white">
                {(() => {
                  const list = task.statuses || []
                  if (list.length === 0) return 'pending'
                  if (user.role !== 'admin') {
                    const me = list.find(s => s.user?.toString?.() === user.id || s.user?._id === user.id)
                    return me?.status || 'pending'
                  }
                  if (list.length > 0 && list.every(s => s.status === 'completed')) return 'completed'
                  if (list.some(s => s.status === 'in_progress')) return 'in_progress'
                  return 'pending'
                })()}
              </span>
            </div>

            <div className="flex items-center gap-2 mt-3">
              <Link to={`/tasks/${task._id}`} className="px-2 py-1 text-sm rounded bg-indigo-600 text-white">Details</Link>
              {user.role !== 'admin' && (
                <>
                  <label className="text-sm">Your status:</label>
                  <select
                    className="border rounded px-2 py-1 text-sm"
                    value={(task.statuses?.find(s => (s.user === user.id) || (s.user?._id === user.id))?.status) || 'pending'}
                    onChange={(e)=>updateStatus(task._id, e.target.value)}
                  >
                    <option value="pending">Pending</option>
                    <option value="in_progress">In Progress</option>
                    <option value="completed">Completed</option>
                  </select>
                </>
              )}
              {user.role === 'admin' && (
                <>
                  <TaskForm initial={task} onSaved={onChange} />
                  <button onClick={()=>deleteTask(task._id)} className="px-2 py-1 text-sm rounded bg-red-600 text-white">Delete</button>
                </>
              )}
            </div>
          </div>
        ))}
      </div>

      {data.pages > 1 && (
        <div className="flex items-center justify-center gap-2 mt-4">
          {Array.from({ length: data.pages }, (_, i) => i + 1).map(p => (
            <button key={p} onClick={()=>onPage(p)} className={`px-3 py-1 rounded border ${p===data.page? 'bg-gray-900 text-white' : 'bg-white'}`}>{p}</button>
          ))}
        </div>
      )}
    </div>
  )
}



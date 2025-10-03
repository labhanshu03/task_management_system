import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'

export default function TaskDetailsPage() {
  const { id } = useParams()
  const { token, API_URL } = useAuth()
  const [task, setTask] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch(`${API_URL}/tasks/${id}`, { headers: { Authorization: `Bearer ${token}` } })
        if (!res.ok) throw new Error('Failed to load')
        setTask(await res.json())
      } catch (e) {
        setError(e.message)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [id, API_URL, token])

  if (loading) return <div>Loading...</div>
  if (error) return <div className="text-red-600">{error}</div>
  if (!task) return <div>Not found</div>

  return (
    <div className="space-y-3">
      <div>
        <Link to="/" className="text-blue-600">← Back</Link>
      </div>
      <h1 className="text-2xl font-semibold">{task.title}</h1>
      <div>{task.description || 'No description'}</div>
      <div>Due: {task.dueDate ? new Date(task.dueDate).toLocaleString() : '—'}</div>
      <div>Priority: {task.priority}</div>
      <div>Assignees: {task.assignees?.map(a=>a.name).join(', ') || '—'}</div>
      <div>
        <div className="font-semibold mb-1">Statuses</div>
        <ul className="list-disc pl-6">
          {task.statuses?.map(s => (
            <li key={s.user._id}>{s.user.name} - {s.status}</li>
          ))}
        </ul>
      </div>
    </div>
  )
}



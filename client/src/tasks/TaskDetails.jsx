import { useEffect, useState } from 'react'
import { useAuth } from '../auth/AuthContext'

export default function TaskDetails({ id }) {
  const { token, API_URL } = useAuth()
  const [open, setOpen] = useState(false)
  const [task, setTask] = useState(null)
  const [loading, setLoading] = useState(false)

  useEffect(()=>{ if (!open) return; load() }, [open])

  async function load() {
    setLoading(true)
    const res = await fetch(`${API_URL}/tasks/${id}`, { headers: { Authorization: `Bearer ${token}` } })
    if (res.ok) setTask(await res.json())
    setLoading(false)
  }

  return (
    <>
      <button onClick={()=>setOpen(true)} className="px-2 py-1 text-sm rounded bg-indigo-600 text-white">Details</button>
      {open && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded p-4 w-full max-w-xl">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-lg font-semibold">Task Details</h2>
              <button onClick={()=>setOpen(false)} className="text-gray-500">✕</button>
            </div>
            {loading ? (
              <div>Loading...</div>
            ) : task ? (
              <div className="space-y-2">
                <div className="text-xl font-semibold">{task.title}</div>
                <div className="text-gray-700">{task.description || 'No description'}</div>
                <div className="text-sm">Due: {task.dueDate ? new Date(task.dueDate).toLocaleString() : '—'}</div>
                <div className="text-sm">Priority: {task.priority}</div>
                <div className="text-sm">Assignees: {task.assignees?.map(a=>a.name).join(', ') || '—'}</div>
                <div className="mt-2">
                  <div className="font-semibold mb-1">Statuses</div>
                  <ul className="list-disc pl-6 text-sm">
                    {task.statuses?.map(s => (
                      <li key={s.user._id}>{s.user.name} - {s.status}</li>
                    ))}
                  </ul>
                </div>
              </div>
            ) : (
              <div>Not found</div>
            )}
          </div>
        </div>
      )}
    </>
  )
}



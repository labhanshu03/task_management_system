import { useEffect, useState } from 'react'
import { useAuth } from '../auth/AuthContext'

export default function TaskForm({ initial, onSaved }) {
  const isEdit = Boolean(initial)
  const { token, API_URL } = useAuth()
  const [title, setTitle] = useState(initial?.title || '')
  const [description, setDescription] = useState(initial?.description || '')
  const [dueDate, setDueDate] = useState(initial?.dueDate ? initial.dueDate.slice(0,10) : '')
  const [priority, setPriority] = useState(initial?.priority || 'medium')
  const [assignees, setAssignees] = useState(() => (initial?.assignees?.map(a=>a._id) || []))
  const [users, setUsers] = useState([])
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    const loadUsers = async () => {
      try {
        const res = await fetch(`${API_URL}/users`, { headers: { Authorization: `Bearer ${token}` } })
        if (!res.ok) return
        const list = await res.json()
        setUsers(list)
      } catch {}
    }
    loadUsers()
  }, [API_URL, token])

  const save = async () => {
    setLoading(true)
    const body = { title, description, dueDate, priority, assignees }
    const url = isEdit ? `${API_URL}/tasks/${initial._id}` : `${API_URL}/tasks`
    const method = isEdit ? 'PATCH' : 'POST'
    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify(body),
    })
    setLoading(false)
    if (res.ok) {
      setOpen(false)
      setTitle('')
      setDescription('')
      setDueDate('')
      setPriority('medium')
      setAssignees([])
      onSaved && onSaved()
    }
  }

  return (
    <div>
      <button onClick={()=>setOpen(true)} className="px-3 py-1 rounded bg-blue-600 text-white">{isEdit? 'Edit' : 'New Task'}</button>
      {open && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded p-4 w-full max-w-lg">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-lg font-semibold">{isEdit? 'Edit Task' : 'Create Task'}</h2>
              <button onClick={()=>setOpen(false)} className="text-gray-500">✕</button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="block text-sm mb-1">Title</label>
                <input className="w-full border rounded px-3 py-2" value={title} onChange={e=>setTitle(e.target.value)} />
              </div>
              <div>
                <label className="block text-sm mb-1">Description</label>
                <textarea className="w-full border rounded px-3 py-2" value={description} onChange={e=>setDescription(e.target.value)} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm mb-1">Due Date</label>
                  <input type="date" className="w-full border rounded px-3 py-2" value={dueDate} onChange={e=>setDueDate(e.target.value)} />
                </div>
                <div>
                  <label className="block text-sm mb-1">Priority</label>
                  <select className="w-full border rounded px-3 py-2" value={priority} onChange={e=>setPriority(e.target.value)}>
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm mb-1">Assign To (multiple)</label>
                <div className="grid grid-cols-1 gap-2 max-h-40 overflow-auto border rounded p-2">
                  {users.map(u => {
                    const checked = assignees.includes(u._id)
                    return (
                      <label key={u._id} className="flex items-center gap-2 text-sm">
                        <input type="checkbox" checked={checked} onChange={(e)=>{
                          if (e.target.checked) setAssignees(prev=>[...prev, u._id])
                          else setAssignees(prev=>prev.filter(id=>id!==u._id))
                        }} />
                        <span>{u.name} ({u.email})</span>
                      </label>
                    )
                  })}
                </div>
              </div>
              <div className="flex items-center justify-end gap-2 pt-2">
                <button onClick={()=>setOpen(false)} className="px-3 py-1 rounded border">Cancel</button>
                <button onClick={save} disabled={loading || !title} className="px-3 py-1 rounded bg-blue-600 text-white disabled:opacity-60">{loading? 'Saving...' : 'Save'}</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}



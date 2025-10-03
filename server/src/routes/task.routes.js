import { Router } from 'express';
import { Task } from '../models/Task.js';
import { requireAuth, requireAdmin } from '../middleware/auth.js';

const router = Router();

// GET /api/tasks - list with pagination and role filter
router.get('/', requireAuth, async (req, res) => {
  const page = Number(req.query.page || 1);
  const limit = Math.min(Number(req.query.limit || 10), 50);
  const skip = (page - 1) * limit;
  const status = req.query.status;
  const priority = req.query.priority;

  const filter = {};
  if (status) {
    if (req.user.role === 'user') {
      filter.statuses = { $elemMatch: { user: req.user.id, status } };
    } else {
      filter.statuses = { $elemMatch: { status } };
    }
  }
  if (priority) filter.priority = priority;

  // Users: only tasks assigned to them. Admin: tasks they assigned (if mine=true) else all
  if (req.user.role === 'user') {
    filter.assignees = req.user.id;
  } else if (req.user.role === 'admin' && req.query.mine === 'true') {
    filter.assignedBy = req.user.id;
  }

  const [items, total] = await Promise.all([
    Task.find(filter)
      .populate('assignees', 'name email')
      .populate('assignedBy', 'name email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Task.countDocuments(filter),
  ]);

  res.json({ items, page, limit, total, pages: Math.ceil(total / limit) });
});

// POST /api/tasks - create (admin only)
router.post('/', requireAuth, requireAdmin, async (req, res) => {
  const { title, description, dueDate, priority } = req.body;
  // accept assignees from either 'assignees' (array) or legacy 'assignedTo'
  let incoming = req.body.assignees ?? req.body.assignedTo ?? [];
  if (!Array.isArray(incoming)) incoming = incoming ? [incoming] : [];
  // de-duplicate
  const assignees = [...new Set(incoming.filter(Boolean))];
  if (!title) return res.status(400).json({ message: 'Title is required' });
  const list = Array.isArray(assignees) ? assignees : assignees ? [assignees] : [];
  let task = await Task.create({
    title,
    description,
    dueDate: dueDate ? new Date(dueDate) : undefined,
    priority: priority || 'medium',
    assignees: assignees,
    statuses: assignees.map(u => ({ user: u, status: 'pending' })),
    assignedBy: req.user.id,
  });
  task = await Task.findById(task._id)
    .populate('assignees', 'name email')
    .lean();
  res.status(201).json(task);
});

// PATCH /api/tasks/:id - update details (admin only)
router.patch('/:id', requireAuth, requireAdmin, async (req, res) => {
  const { id } = req.params;
  const { title, description, dueDate, priority } = req.body;
  const update = {};
  if (title !== undefined) update.title = title;
  if (description !== undefined) update.description = description;
  if (dueDate !== undefined) update.dueDate = dueDate ? new Date(dueDate) : null;
  if (priority !== undefined) update.priority = priority;
  if (req.body.assignees !== undefined || req.body.assignedTo !== undefined) {
    let incoming = req.body.assignees ?? req.body.assignedTo ?? [];
    if (!Array.isArray(incoming)) incoming = incoming ? [incoming] : [];
    const list = [...new Set(incoming.filter(Boolean))];
    update.assignees = list;
    update.statuses = list.map(u => ({ user: u, status: 'pending' }));
  }
  const task = await Task.findByIdAndUpdate(id, update, { new: true })
    .populate('assignees', 'name email');
  if (!task) return res.status(404).json({ message: 'Not found' });
  res.json(task);
});

// DELETE /api/tasks/:id - delete (admin only)
router.delete('/:id', requireAuth, requireAdmin, async (req, res) => {
  const { id } = req.params;
  const task = await Task.findByIdAndDelete(id);
  if (!task) return res.status(404).json({ message: 'Not found' });
  res.json({ ok: true });
});

// PATCH /api/tasks/:id/status - status update (user or admin)
router.patch('/:id/status', requireAuth, async (req, res) => {
  const { id } = req.params;
  const { status } = req.body; // pending, in_progress, completed
  if (!['pending', 'in_progress', 'completed'].includes(status)) {
    return res.status(400).json({ message: 'Invalid status' });
  }
  const task = await Task.findById(id);
  if (!task) return res.status(404).json({ message: 'Not found' });
  // user can change only their own assigned tasks; admin can change any
  if (req.user.role !== 'admin' && !task.assignees.map(String).includes(req.user.id)) {
    return res.status(403).json({ message: 'Forbidden' });
  }
  // update or insert per-user status
  const idx = task.statuses.findIndex(s => s.user.toString() === req.user.id);
  if (idx >= 0) task.statuses[idx].status = status;
  else task.statuses.push({ user: req.user.id, status });
  await task.save();
  res.json(task);
});

// GET /api/tasks/:id - details
router.get('/:id', requireAuth, async (req, res) => {
  const task = await Task.findById(req.params.id)
    .populate('assignees', 'name email')
    .populate('assignedBy', 'name email')
    .populate('statuses.user', 'name email')
    .lean();
  if (!task) return res.status(404).json({ message: 'Not found' });
  // users can see only if assignee; admins can view any
  if (req.user.role !== 'admin' && !task.assignees.map(a=>a._id.toString()).includes(req.user.id)) {
    return res.status(403).json({ message: 'Forbidden' });
  }
  res.json(task);
});

export default router;



import { Router } from 'express';
import { User } from '../models/User.js';
import { requireAuth, requireAdmin } from '../middleware/auth.js';

const router = Router();

// Minimal users list for assignment (admin only)
router.get('/', requireAuth, requireAdmin, async (_req, res) => {
  const users = await User.find({}, 'name email role').lean();
  res.json(users);
});

// Create user (admin)
router.post('/', requireAuth, requireAdmin, async (req, res) => {
  const { name, email, password, role } = req.body;
  if (!name || !email || !password) return res.status(400).json({ message: 'Missing fields' });
  const exists = await User.findOne({ email });
  if (exists) return res.status(409).json({ message: 'Email already in use' });
  const passwordHash = await User.hashPassword(password);
  const user = await User.create({ name, email, passwordHash, role: role === 'admin' ? 'admin' : 'user' });
  res.status(201).json({ id: user._id, name: user.name, email: user.email, role: user.role });
});

// Delete user (admin)
router.delete('/:id', requireAuth, requireAdmin, async (req, res) => {
  const id = req.params.id;
  const user = await User.findByIdAndDelete(id);
  if (!user) return res.status(404).json({ message: 'Not found' });
  res.json({ ok: true });
});

export default router;



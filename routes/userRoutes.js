import { Router } from 'express';
import User from '../models/User.js';
import { protect, authorize } from '../middleware/auth.js';

const router = Router();
router.use(protect);

router.get('/', async (req, res) => {
  const users = await User.find().select('-password').sort({ createdAt: -1 });
  res.json(users);
});

router.post('/', authorize('owner', 'manager'), async (req, res) => {
  try {
    const user = await User.create(req.body);
    const obj = user.toObject(); delete obj.password;
    res.status(201).json(obj);
  } catch (e) { res.status(400).json({ message: e.message }); }
});

router.put('/:id', authorize('owner', 'manager'), async (req, res) => {
  try {
    const { password, ...rest } = req.body;
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    Object.assign(user, rest);
    if (password) user.password = password;
    await user.save();
    const obj = user.toObject(); delete obj.password;
    res.json(obj);
  } catch (e) { res.status(400).json({ message: e.message }); }
});

router.delete('/:id', authorize('owner', 'manager'), async (req, res) => {
  await User.findByIdAndDelete(req.params.id);
  res.json({ message: 'Deleted' });
});

export default router;

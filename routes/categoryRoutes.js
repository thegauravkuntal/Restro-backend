import { Router } from 'express';
import Category from '../models/Category.js';
import { protect, authorize } from '../middleware/auth.js';

const router = Router();
router.use(protect);
router.post('/', authorize('owner', 'manager'));
router.put('/:id', authorize('owner', 'manager'));
router.delete('/:id', authorize('owner', 'manager'));

router.get('/', async (req, res) => {
  const items = await Category.find().sort({ sortOrder: 1, name: 1 });
  res.json(items);
});
router.post('/', async (req, res) => {
  try { res.status(201).json(await Category.create(req.body)); }
  catch (e) { res.status(400).json({ message: e.message }); }
});
router.put('/:id', async (req, res) => {
  try { res.json(await Category.findByIdAndUpdate(req.params.id, req.body, { new: true })); }
  catch (e) { res.status(400).json({ message: e.message }); }
});
router.delete('/:id', async (req, res) => {
  await Category.findByIdAndDelete(req.params.id);
  res.json({ message: 'Deleted' });
});
export default router;

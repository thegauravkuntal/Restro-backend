import { Router } from 'express';
import MenuItem from '../models/MenuItem.js';
import { protect, authorize } from '../middleware/auth.js';

const router = Router();
router.use(protect);

router.post('/', authorize('owner', 'manager'));
router.put('/:id', authorize('owner', 'manager'));
router.delete('/:id', authorize('owner', 'manager'));

router.get('/', async (req, res) => {
  const { category, available } = req.query;
  const filter = {};
  if (category) filter.category = category;
  if (available === 'true') filter.isAvailable = true;
  const items = await MenuItem.find(filter).populate('category', 'name').sort({ name: 1 });
  res.json(items);
});
router.post('/', async (req, res) => {
  try { res.status(201).json(await MenuItem.create(req.body)); }
  catch (e) { res.status(400).json({ message: e.message }); }
});
router.put('/:id', async (req, res) => {
  try { res.json(await MenuItem.findByIdAndUpdate(req.params.id, req.body, { new: true })); }
  catch (e) { res.status(400).json({ message: e.message }); }
});
router.delete('/:id', async (req, res) => {
  await MenuItem.findByIdAndDelete(req.params.id);
  res.json({ message: 'Deleted' });
});
export default router;

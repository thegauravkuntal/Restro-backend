import { Router } from 'express';
import Table from '../models/Table.js';
import { protect } from '../middleware/auth.js';

const router = Router();
router.use(protect);

router.get('/', async (req, res) => {
  const tables = await Table.find().populate('currentOrder', 'orderNo total status').sort({ floor: 1, name: 1 });
  res.json(tables);
});
router.post('/', async (req, res) => {
  try { res.status(201).json(await Table.create(req.body)); }
  catch (e) { res.status(400).json({ message: e.message }); }
});
router.put('/:id', async (req, res) => {
  try { res.json(await Table.findByIdAndUpdate(req.params.id, req.body, { new: true })); }
  catch (e) { res.status(400).json({ message: e.message }); }
});
router.delete('/:id', async (req, res) => {
  await Table.findByIdAndDelete(req.params.id);
  res.json({ message: 'Deleted' });
});
export default router;

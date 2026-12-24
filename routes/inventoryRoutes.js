import { Router } from 'express';
import InventoryItem from '../models/InventoryItem.js';
import { protect, authorize } from '../middleware/auth.js';

const router = Router();
router.use(protect);
router.use(authorize('owner', 'manager', 'cashier'));
router.get('/', async (req, res) => res.json(await InventoryItem.find().populate('supplier', 'name').sort({ name: 1 })));
router.post('/', async (req, res) => { try { res.status(201).json(await InventoryItem.create(req.body)); } catch (e) { res.status(400).json({ message: e.message }); } });
router.put('/:id', async (req, res) => { try { res.json(await InventoryItem.findByIdAndUpdate(req.params.id, req.body, { new: true })); } catch (e) { res.status(400).json({ message: e.message }); } });
router.patch('/:id/adjust', async (req, res) => {
  try {
    const item = await InventoryItem.findById(req.params.id);
    if (!item) return res.status(404).json({ message: 'Not found' });
    item.stock = Number(item.stock) + Number(req.body.delta || 0);
    await item.save();
    res.json(item);
  } catch (e) { res.status(400).json({ message: e.message }); }
});
router.delete('/:id', async (req, res) => { await InventoryItem.findByIdAndDelete(req.params.id); res.json({ message: 'Deleted' }); });
export default router;

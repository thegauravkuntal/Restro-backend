import { Router } from 'express';
import Purchase from '../models/Purchase.js';
import InventoryItem from '../models/InventoryItem.js';
import { protect, authorize } from '../middleware/auth.js';
const router = Router();
router.use(protect);
router.use(authorize('owner', 'manager'));
router.get('/', async (req, res) => res.json(await Purchase.find().populate('supplier', 'name').sort({ createdAt: -1 })));
router.post('/', async (req, res) => {
  try {
    const purchase = await Purchase.create(req.body);
    // increment stock
    for (const it of purchase.items || []) {
      if (it.item) await InventoryItem.findByIdAndUpdate(it.item, { $inc: { stock: Number(it.qty || 0) }, $set: { costPrice: Number(it.costPrice || 0) } });
    }
    res.status(201).json(purchase);
  } catch (e) { res.status(400).json({ message: e.message }); }
});
router.delete('/:id', async (req, res) => { await Purchase.findByIdAndDelete(req.params.id); res.json({ message: 'Deleted' }); });
export default router;

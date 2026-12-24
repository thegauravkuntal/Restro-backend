import { Router } from 'express';
import Customer from '../models/Customer.js';
import { protect } from '../middleware/auth.js';

const router = Router();
router.use(protect);
router.get('/', async (req, res) => res.json(await Customer.find().sort({ createdAt: -1 })));
router.post('/', async (req, res) => { try { res.status(201).json(await Customer.create(req.body)); } catch (e) { res.status(400).json({ message: e.message }); } });
router.put('/:id', async (req, res) => { try { res.json(await Customer.findByIdAndUpdate(req.params.id, req.body, { new: true })); } catch (e) { res.status(400).json({ message: e.message }); } });
router.delete('/:id', async (req, res) => { await Customer.findByIdAndDelete(req.params.id); res.json({ message: 'Deleted' }); });
export default router;

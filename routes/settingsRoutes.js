import { Router } from 'express';
import Settings from '../models/Settings.js';
import { protect, authorize } from '../middleware/auth.js';
const router = Router();
router.use(protect);
router.use(authorize('owner', 'manager'));
router.get('/', async (req, res) => {
  let s = await Settings.findOne();
  if (!s) s = await Settings.create({});
  res.json(s);
});
router.put('/', async (req, res) => {
  let s = await Settings.findOne();
  if (!s) s = await Settings.create(req.body);
  else Object.assign(s, req.body), await s.save();
  res.json(s);
});
export default router;

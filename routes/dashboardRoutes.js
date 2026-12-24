import { Router } from 'express';
import Order from '../models/Order.js';
import Customer from '../models/Customer.js';
import MenuItem from '../models/MenuItem.js';
import Table from '../models/Table.js';
import InventoryItem from '../models/InventoryItem.js';
import { protect, authorize } from '../middleware/auth.js';

const router = Router();
router.use(protect);
router.use(authorize('owner', 'manager', 'cashier'));

router.get('/summary', async (req, res) => {
  const today = new Date(); today.setHours(0,0,0,0);
  const tomorrow = new Date(today); tomorrow.setDate(today.getDate() + 1);

  const [todayOrders, allOrders, customers, menuItems, tables, lowStock] = await Promise.all([
    Order.find({ createdAt: { $gte: today, $lt: tomorrow } }),
    Order.find({ status: 'completed' }),
    Customer.countDocuments(),
    MenuItem.countDocuments(),
    Table.find(),
    InventoryItem.find({ $expr: { $lte: ['$stock', '$minStock'] } }).limit(10),
  ]);

  const todaySales = todayOrders.filter(o => o.status !== 'cancelled').reduce((s, o) => s + o.total, 0);
  const todayCount = todayOrders.length;
  const runningOrders = await Order.countDocuments({ status: 'running' });
  const totalRevenue = allOrders.reduce((s, o) => s + o.total, 0);

  // last 7 days sales
  const days = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(today); d.setDate(today.getDate() - i);
    const next = new Date(d); next.setDate(d.getDate() + 1);
    const dayOrders = await Order.find({ createdAt: { $gte: d, $lt: next }, status: { $ne: 'cancelled' } });
    days.push({
      date: d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }),
      sales: dayOrders.reduce((s, o) => s + o.total, 0),
      orders: dayOrders.length,
    });
  }

  // top items
  const itemMap = {};
  for (const o of todayOrders) {
    for (const it of o.items || []) {
      const k = it.name || 'Unknown';
      itemMap[k] = (itemMap[k] || 0) + (it.qty || 1);
    }
  }
  const topItems = Object.entries(itemMap).map(([name, qty]) => ({ name, qty })).sort((a,b)=>b.qty-a.qty).slice(0,5);

  const paymentBreakdown = {};
  for (const o of todayOrders.filter(o => o.status !== 'cancelled')) {
    const k = o.paymentMethod || 'cash';
    paymentBreakdown[k] = (paymentBreakdown[k] || 0) + o.total;
  }

  res.json({
    todaySales, todayCount, runningOrders, totalRevenue, customers, menuItems,
    tables: { total: tables.length, available: tables.filter(t=>t.status==='available').length, occupied: tables.filter(t=>t.status==='occupied').length, reserved: tables.filter(t=>t.status==='reserved').length },
    lowStock,
    week: days,
    topItems,
    paymentBreakdown,
  });
});

router.get('/reports', async (req, res) => {
  const { from, to } = req.query;
  const filter = { status: { $ne: 'cancelled' } };
  if (from || to) {
    filter.createdAt = {};
    if (from) filter.createdAt.$gte = new Date(from);
    if (to) { const t = new Date(to); t.setHours(23,59,59,999); filter.createdAt.$lte = t; }
  }
  const orders = await Order.find(filter).sort({ createdAt: -1 });
  const totalSales = orders.reduce((s,o)=>s+o.total,0);
  const totalTax = orders.reduce((s,o)=>s+o.tax,0);
  const totalDiscount = orders.reduce((s,o)=>s+o.discount,0);
  const avgBill = orders.length ? totalSales / orders.length : 0;

  const byType = {};
  const byPayment = {};
  const byCategory = {};
  for (const o of orders) {
    byType[o.type] = (byType[o.type] || 0) + o.total;
    byPayment[o.paymentMethod] = (byPayment[o.paymentMethod] || 0) + o.total;
    for (const it of o.items || []) { byCategory[it.name] = (byCategory[it.name] || 0) + (it.qty || 1) * (it.price || 0); }
  }
  const topItems = Object.entries(byCategory).map(([name, amount]) => ({ name, amount })).sort((a,b)=>b.amount-a.amount).slice(0,10);

  res.json({ totalSales, totalTax, totalDiscount, avgBill, orderCount: orders.length, byType, byPayment, topItems });
});

export default router;

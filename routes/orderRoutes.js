import { Router } from 'express';
import Order from '../models/Order.js';
import Table from '../models/Table.js';
import Customer from '../models/Customer.js';
import Settings from '../models/Settings.js';
import { protect, authorize } from '../middleware/auth.js';

const router = Router();
router.use(protect);

const calcTotals = (items, discount = 0, serviceChargePercent = 0) => {
  const subtotal = items.reduce((s, it) => s + (Number(it.price) + (it.addons || []).reduce((a, ad) => a + Number(ad.price || 0), 0)) * Number(it.qty || 1), 0);
  const tax = items.reduce((s, it) => {
    const base = (Number(it.price) + (it.addons || []).reduce((a, ad) => a + Number(ad.price || 0), 0)) * Number(it.qty || 1);
    return s + base * (Number(it.taxPercent || 5) / 100);
  }, 0);
  const serviceCharge = subtotal * (Number(serviceChargePercent) / 100);
  const total = Math.max(0, subtotal + tax + serviceCharge - Number(discount || 0));
  return { subtotal, tax, serviceCharge, total };
};

const ymd = () => {
  const d = new Date();
  return `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
};

const genOrderNo = async () => {
  const last = await Order.find().sort({ orderNo: -1 }).select('orderNo').limit(1);
  const seq = last[0] ? Number(last[0].orderNo.split('-').pop() || 0) + 1 : 1;
  return `ORD-${ymd()}-${String(seq).padStart(4, '0')}`;
};

const genBillNo = async () => {
  const last = await Order.find({ billNo: { $ne: null } }).sort({ billNo: -1 }).select('billNo').limit(1);
  const seq = last[0] ? Number(last[0].billNo.split('-').pop() || 0) + 1 : 1;
  return `BILL-${ymd()}-${String(seq).padStart(4, '0')}`;
};

const buildBill = async (order) => {
  let settings = await Settings.findOne();
  if (!settings) settings = await Settings.create({});
  let tableName = order.tableName;
  if (!tableName && order.table) {
    const t = await Table.findById(order.table).select('name');
    tableName = t?.name || '';
  }
  return {
    billNo: order.billNo,
    orderNo: order.orderNo,
    date: order.billGeneratedAt || order.createdAt,
    outlet: {
      name: settings.outletName, address: settings.address, phone: settings.phone,
      email: settings.email, gstin: settings.gstin, upiId: settings.upiId,
      footer: settings.receiptFooter,
    },
    type: order.type,
    table: tableName,
    tableName,
    customerName: order.customerName,
    items: (order.items || []).filter(i => i.status !== 'cancelled').map(i => ({
      name: i.name, qty: i.qty, price: i.price, variant: i.variant,
      notes: i.notes, addons: i.addons || [], amount: i.price * i.qty,
    })),
    subtotal: order.subtotal,
    tax: order.tax,
    serviceCharge: order.serviceCharge || 0,
    discount: order.discount,
    total: order.total,
    paymentMethod: order.paymentMethod,
    paymentStatus: order.paymentStatus,
  };
};

const resolveTable = async (payload) => {
  if (payload.table && !payload.tableName) {
    const t = await Table.findById(payload.table);
    if (t) payload.tableName = t.name;
  } else if (!payload.table && payload.tableName) {
    const t = await Table.findOne({ name: payload.tableName });
    if (t) payload.table = t._id;
  }
  return payload;
};

const ensureBill = async (order) => {
  // Generate a permanent bill number the moment an order is completed.
  if (order.status === 'completed' && !order.billNo) {
    order.billNo = await genBillNo();
    order.billGeneratedAt = new Date();
    order.paymentStatus = 'paid';
  }
};

// Waiter view: orders with full table & item information (must be before /:id)
router.get('/waiter-view', authorize('owner', 'manager', 'cashier', 'captain', 'waiter'), async (req, res) => {
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const orders = await Order.find({ createdAt: { $gte: today } })
    .populate('table', 'name floor seats')
    .populate('customer', 'name phone')
    .sort({ createdAt: -1 });
  const tables = await Table.find().sort({ floor: 1, name: 1 });
  res.json({
    orders,
    tables,
    stats: {
      totalOrders: orders.length,
      running: orders.filter(o => o.status === 'running').length,
      completed: orders.filter(o => o.status === 'completed').length,
      cancelled: orders.filter(o => o.status === 'cancelled').length,
      tableOrders: orders.filter(o => o.type === 'dine-in').length,
    },
  });
});

router.get('/', async (req, res) => {
  const { status, type, from, to } = req.query;
  const filter = {};
  if (status) filter.status = status;
  if (type) filter.type = type;
  if (from || to) {
    filter.createdAt = {};
    if (from) filter.createdAt.$gte = new Date(from);
    if (to) { const t = new Date(to); t.setHours(23, 59, 59, 999); filter.createdAt.$lte = t; }
  }
  const orders = await Order.find(filter).populate('table', 'name floor').populate('customer', 'name phone').sort({ createdAt: -1 }).limit(200);
  res.json(orders);
});

router.patch('/:id/table', authorize('owner', 'manager', 'cashier', 'captain', 'waiter'), async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: 'Order not found' });
    const { table } = req.body;
    const target = await Table.findById(table);
    if (!target) return res.status(404).json({ message: 'Table not found' });
    if (order.table && String(order.table) !== String(table)) {
      await Table.findByIdAndUpdate(order.table, { status: 'available', currentOrder: null });
    }
    order.table = target._id;
    order.tableName = target.name;
    if (order.status === 'running') {
      await Table.findByIdAndUpdate(target._id, { status: 'occupied', currentOrder: order._id });
    }
    await order.save();
    res.json(order);
  } catch (e) { res.status(400).json({ message: e.message }); }
});

router.get('/:id', async (req, res) => {
  const order = await Order.findById(req.params.id).populate('table').populate('customer');
  if (!order) return res.status(404).json({ message: 'Order not found' });
  res.json(order);
});

// Print-ready bill for a completed order
router.get('/:id/bill', async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: 'Order not found' });
    if (order.status !== 'completed') return res.status(400).json({ message: 'Order is not completed yet' });
    if (!order.billNo) { await ensureBill(order); await order.save(); }
    res.json(await buildBill(order));
  } catch (e) { res.status(500).json({ message: e.message }); }
});

router.post('/', authorize('owner', 'manager', 'cashier'), async (req, res) => {
  try {
    const payload = await resolveTable({ ...req.body });
    const orderNo = await genOrderNo();
    const totals = calcTotals(payload.items || [], payload.discount || 0, payload.serviceChargePercent || 0);
    const order = await Order.create({ ...payload, orderNo, ...totals, createdBy: req.user?._id });
    await ensureBill(order);
    if (order.billNo) await order.save();

    if (order.table) {
      await Table.findByIdAndUpdate(order.table, {
        status: order.status === 'completed' ? 'available' : 'occupied',
        currentOrder: order.status === 'completed' ? null : order._id,
      });
    }
    if (order.status === 'completed' && order.customer) {
      await Customer.findByIdAndUpdate(order.customer, { $inc: { visits: 1, totalSpent: order.total, loyaltyPoints: Math.floor(order.total / 100) } });
    }
    const bill = order.status === 'completed' ? await buildBill(order) : null;
    res.status(201).json({ ...order.toObject(), bill });
  } catch (e) { res.status(400).json({ message: e.message }); }
});

router.put('/:id', authorize('owner', 'manager', 'cashier'), async (req, res) => {
  try {
    const existing = await Order.findById(req.params.id);
    if (!existing) return res.status(404).json({ message: 'Order not found' });
    const payload = req.body;
    const items = payload.items || existing.items;
    const totals = calcTotals(items, payload.discount ?? existing.discount, payload.serviceChargePercent || 0);
    Object.assign(existing, payload, totals);
    await existing.save();
    res.json(existing);
  } catch (e) { res.status(400).json({ message: e.message }); }
});

router.patch('/:id/status', authorize('owner', 'manager', 'cashier'), async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: 'Order not found' });
    const { status, paymentStatus, paymentMethod, kotStatus } = req.body;
    if (status) order.status = status;
    if (paymentStatus) order.paymentStatus = paymentStatus;
    if (paymentMethod) order.paymentMethod = paymentMethod;
    if (kotStatus) order.kotStatus = kotStatus;
    await ensureBill(order);
    await order.save();

    if (status === 'completed' || status === 'cancelled') {
      if (order.table) await Table.findByIdAndUpdate(order.table, { status: 'available', currentOrder: null });
      if (status === 'completed' && order.customer) {
        await Customer.findByIdAndUpdate(order.customer, { $inc: { visits: 1, totalSpent: order.total, loyaltyPoints: Math.floor(order.total / 100) } });
      }
    }
    const bill = order.status === 'completed' ? await buildBill(order) : null;
    res.json({ ...order.toObject(), bill });
  } catch (e) { res.status(400).json({ message: e.message }); }
});

// Waiter / kitchen can update item serving status
router.patch('/:id/kot-item', authorize('owner', 'manager', 'cashier', 'captain', 'waiter', 'kitchen'), async (req, res) => {
  try {
    const { itemId, status } = req.body;
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: 'Order not found' });
    const item = order.items.id(itemId);
    if (!item) return res.status(404).json({ message: 'Item not found' });
    item.status = status;
    const statuses = order.items.map(i => i.status);
    if (statuses.every(s => s === 'served')) order.kotStatus = 'served';
    else if (statuses.every(s => s === 'ready' || s === 'served')) order.kotStatus = 'ready';
    else if (statuses.some(s => s === 'preparing' || s === 'ready')) order.kotStatus = 'preparing';
    else order.kotStatus = 'pending';
    await order.save();
    res.json(order);
  } catch (e) { res.status(400).json({ message: e.message }); }
});

router.delete('/:id', authorize('owner', 'manager'), async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (order?.table) await Table.findByIdAndUpdate(order.table, { status: 'available', currentOrder: null });
  await Order.findByIdAndDelete(req.params.id);
  res.json({ message: 'Deleted' });
});

export default router;

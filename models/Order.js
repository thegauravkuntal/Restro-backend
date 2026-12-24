import mongoose from 'mongoose';

const orderItemSchema = new mongoose.Schema({
  menuItem: { type: mongoose.Schema.Types.ObjectId, ref: 'MenuItem' },
  name: String,
  price: Number,
  qty: { type: Number, default: 1 },
  variant: { type: String, default: '' },
  addons: [{ name: String, price: Number }],
  notes: { type: String, default: '' },
  station: { type: String, default: 'Main Kitchen' },
  status: { type: String, enum: ['pending', 'preparing', 'ready', 'served', 'cancelled'], default: 'pending' },
});

const orderSchema = new mongoose.Schema(
  {
    orderNo: { type: String, required: true },
    billNo: { type: String, default: null },
    billGeneratedAt: { type: Date, default: null },
    type: { type: String, enum: ['dine-in', 'takeaway', 'delivery'], default: 'dine-in' },
    table: { type: mongoose.Schema.Types.ObjectId, ref: 'Table', default: null },
    tableName: { type: String, default: '' },
    customer: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', default: null },
    customerName: { type: String, default: '' },
    items: [orderItemSchema],
    subtotal: { type: Number, default: 0 },
    discount: { type: Number, default: 0 },
    tax: { type: Number, default: 0 },
    serviceCharge: { type: Number, default: 0 },
    total: { type: Number, default: 0 },
    paymentMethod: { type: String, enum: ['cash', 'card', 'upi', 'due', 'other'], default: 'cash' },
    paymentStatus: { type: String, enum: ['paid', 'unpaid', 'partial'], default: 'unpaid' },
    status: { type: String, enum: ['running', 'completed', 'cancelled'], default: 'running' },
    kotStatus: { type: String, enum: ['pending', 'preparing', 'ready', 'served'], default: 'pending' },
    notes: { type: String, default: '' },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  },
  { timestamps: true }
);

export default mongoose.model('Order', orderSchema);

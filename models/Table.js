import mongoose from 'mongoose';

const tableSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    floor: { type: String, default: 'Ground Floor' },
    seats: { type: Number, default: 4 },
    status: { type: String, enum: ['available', 'occupied', 'reserved'], default: 'available' },
    currentOrder: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', default: null },
  },
  { timestamps: true }
);

export default mongoose.model('Table', tableSchema);

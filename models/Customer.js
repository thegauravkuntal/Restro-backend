import mongoose from 'mongoose';

const customerSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    phone: { type: String, default: '' },
    email: { type: String, default: '' },
    address: { type: String, default: '' },
    visits: { type: Number, default: 0 },
    totalSpent: { type: Number, default: 0 },
    loyaltyPoints: { type: Number, default: 0 },
    birthday: { type: Date, default: null },
    notes: { type: String, default: '' },
  },
  { timestamps: true }
);

export default mongoose.model('Customer', customerSchema);

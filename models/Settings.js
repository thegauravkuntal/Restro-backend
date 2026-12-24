import mongoose from 'mongoose';

const settingsSchema = new mongoose.Schema(
  {
    outletName: { type: String, default: 'My Restaurant' },
    address: { type: String, default: '' },
    phone: { type: String, default: '' },
    email: { type: String, default: '' },
    gstin: { type: String, default: '' },
    currency: { type: String, default: 'INR' },
    taxPercent: { type: Number, default: 5 },
    serviceChargePercent: { type: Number, default: 0 },
    receiptFooter: { type: String, default: 'Thank you! Visit again.' },
    upiId: { type: String, default: '' },
  },
  { timestamps: true }
);

export default mongoose.model('Settings', settingsSchema);

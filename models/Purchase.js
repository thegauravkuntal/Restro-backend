import mongoose from 'mongoose';

const purchaseItemSchema = new mongoose.Schema({
  item: { type: mongoose.Schema.Types.ObjectId, ref: 'InventoryItem' },
  name: String,
  qty: Number,
  unit: String,
  costPrice: Number,
  total: Number,
});

const purchaseSchema = new mongoose.Schema(
  {
    supplier: { type: mongoose.Schema.Types.ObjectId, ref: 'Supplier', default: null },
    supplierName: { type: String, default: '' },
    items: [purchaseItemSchema],
    totalAmount: { type: Number, default: 0 },
    notes: { type: String, default: '' },
    date: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export default mongoose.model('Purchase', purchaseSchema);

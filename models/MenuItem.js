import mongoose from 'mongoose';

const variantSchema = new mongoose.Schema({
  name: String,
  price: { type: Number, default: 0 },
});

const addonSchema = new mongoose.Schema({
  name: String,
  price: { type: Number, default: 0 },
});

const menuItemSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true },
    price: { type: Number, required: true, default: 0 },
    description: { type: String, default: '' },
    type: { type: String, enum: ['veg', 'non-veg', 'egg', 'other'], default: 'veg' },
    variants: [variantSchema],
    addons: [addonSchema],
    station: { type: String, default: 'Main Kitchen' },
    taxPercent: { type: Number, default: 5 },
    isAvailable: { type: Boolean, default: true },
    isCombo: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export default mongoose.model('MenuItem', menuItemSchema);

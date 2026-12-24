import mongoose from 'mongoose';

const reservationSchema = new mongoose.Schema(
  {
    customerName: { type: String, required: true },
    phone: { type: String, default: '' },
    partySize: { type: Number, default: 2 },
    date: { type: Date, required: true },
    time: { type: String, default: '' },
    table: { type: mongoose.Schema.Types.ObjectId, ref: 'Table', default: null },
    status: { type: String, enum: ['pending', 'confirmed', 'seated', 'cancelled', 'completed'], default: 'pending' },
    notes: { type: String, default: '' },
  },
  { timestamps: true }
);

export default mongoose.model('Reservation', reservationSchema);

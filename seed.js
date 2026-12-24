import dotenv from 'dotenv';
import mongoose from 'mongoose';
import connectDB from './config/db.js';
import User from './models/User.js';
import Category from './models/Category.js';
import MenuItem from './models/MenuItem.js';
import Table from './models/Table.js';
import Settings from './models/Settings.js';
import Customer from './models/Customer.js';
import InventoryItem from './models/InventoryItem.js';
import Supplier from './models/Supplier.js';

dotenv.config();

const run = async () => {
  await connectDB();

  const clear = process.argv.includes('--clear');
  if (clear) {
    await Promise.all([
      User.deleteMany({}), Category.deleteMany({}), MenuItem.deleteMany({}),
      Table.deleteMany({}), Settings.deleteMany({}), Customer.deleteMany({}),
      InventoryItem.deleteMany({}), Supplier.deleteMany({}),
    ]);
    console.log('Cleared existing data');
  }

  const adminEmail = 'admin@restrosoft.com';
  let admin = await User.findOne({ email: adminEmail });
  if (!admin) {
    admin = await User.create({ name: 'Admin', email: adminEmail, password: 'admin123', role: 'owner', phone: '9999999999' });
    console.log('Admin user created: admin@restrosoft.com / admin123');
  } else {
    console.log('Admin already exists');
  }

  const waiterEmail = 'waiter@restrosoft.com';
  let waiter = await User.findOne({ email: waiterEmail });
  if (!waiter) {
    waiter = await User.create({ name: 'Waiter', email: waiterEmail, password: 'waiter123', role: 'waiter', phone: '9999999998' });
    console.log('Waiter user created: waiter@restrosoft.com / waiter123');
  } else {
    console.log('Waiter already exists');
  }

  const catCount = await Category.countDocuments();
  if (catCount === 0) {
    const cats = await Category.insertMany([
      { name: 'Starters', sortOrder: 1 },
      { name: 'Main Course', sortOrder: 2 },
      { name: 'Breads', sortOrder: 3 },
      { name: 'Rice & Biryani', sortOrder: 4 },
      { name: 'Beverages', sortOrder: 5 },
      { name: 'Desserts', sortOrder: 6 },
    ]);
    const byName = Object.fromEntries(cats.map(c => [c.name, c._id]));
    await MenuItem.insertMany([
      { name: 'Paneer Tikka', category: byName['Starters'], price: 220, type: 'veg', station: 'Tandoor', taxPercent: 5 },
      { name: 'Veg Manchurian', category: byName['Starters'], price: 180, type: 'veg', station: 'Chinese', taxPercent: 5 },
      { name: 'Chicken Wings', category: byName['Starters'], price: 260, type: 'non-veg', station: 'Main Kitchen', taxPercent: 5 },
      { name: 'Butter Chicken', category: byName['Main Course'], price: 320, type: 'non-veg', station: 'Main Kitchen', taxPercent: 5 },
      { name: 'Paneer Butter Masala', category: byName['Main Course'], price: 260, type: 'veg', station: 'Main Kitchen', taxPercent: 5 },
      { name: 'Dal Tadka', category: byName['Main Course'], price: 160, type: 'veg', station: 'Main Kitchen', taxPercent: 5 },
      { name: 'Butter Naan', category: byName['Breads'], price: 45, type: 'veg', station: 'Tandoor', taxPercent: 5 },
      { name: 'Garlic Naan', category: byName['Breads'], price: 60, type: 'veg', station: 'Tandoor', taxPercent: 5 },
      { name: 'Veg Biryani', category: byName['Rice & Biryani'], price: 220, type: 'veg', station: 'Main Kitchen', taxPercent: 5 },
      { name: 'Chicken Biryani', category: byName['Rice & Biryani'], price: 280, type: 'non-veg', station: 'Main Kitchen', taxPercent: 5 },
      { name: 'Masala Chai', category: byName['Beverages'], price: 40, type: 'veg', station: 'Beverage', taxPercent: 5 },
      { name: 'Cold Coffee', category: byName['Beverages'], price: 120, type: 'veg', station: 'Beverage', taxPercent: 5 },
      { name: 'Gulab Jamun', category: byName['Desserts'], price: 90, type: 'veg', station: 'Dessert', taxPercent: 5 },
    ]);
    console.log('Sample categories & menu items created');
  }

  const tableCount = await Table.countDocuments();
  if (tableCount === 0) {
    await Table.insertMany([
      { name: 'T1', floor: 'Ground Floor', seats: 2 },
      { name: 'T2', floor: 'Ground Floor', seats: 4 },
      { name: 'T3', floor: 'Ground Floor', seats: 4 },
      { name: 'T4', floor: 'Ground Floor', seats: 6 },
      { name: 'T5', floor: 'First Floor', seats: 2 },
      { name: 'T6', floor: 'First Floor', seats: 4 },
      { name: 'T7', floor: 'First Floor', seats: 4 },
      { name: 'T8', floor: 'Outdoor', seats: 6 },
    ]);
    console.log('Sample tables created');
  }

  const settings = await Settings.findOne();
  if (!settings) {
    await Settings.create({ outletName: 'Restrosoft Demo Restaurant', address: 'Main Street, City', phone: '9876543210', gstin: '22AAAAA0000A1Z5', taxPercent: 5, serviceChargePercent: 0, upiId: 'demo@upi' });
    console.log('Settings created');
  }

  const custCount = await Customer.countDocuments();
  if (custCount === 0) {
    await Customer.insertMany([
      { name: 'Walk-in Customer', phone: '' },
      { name: 'Rahul Sharma', phone: '9876500001', email: 'rahul@example.com', visits: 3, totalSpent: 2400, loyaltyPoints: 24 },
      { name: 'Priya Singh', phone: '9876500002', email: 'priya@example.com', visits: 1, totalSpent: 850, loyaltyPoints: 8 },
    ]);
    console.log('Sample customers created');
  }

  const supCount = await Supplier.countDocuments();
  if (supCount === 0) {
    const sup = await Supplier.create({ name: 'Fresh Farms', phone: '9000000001', address: 'Market Road' });
    await InventoryItem.insertMany([
      { name: 'Paneer', unit: 'kg', stock: 10, minStock: 3, costPrice: 320, supplier: sup._id },
      { name: 'Chicken', unit: 'kg', stock: 15, minStock: 5, costPrice: 220, supplier: sup._id },
      { name: 'Tomato', unit: 'kg', stock: 8, minStock: 5, costPrice: 40, supplier: sup._id },
      { name: 'Cooking Oil', unit: 'ltr', stock: 20, minStock: 5, costPrice: 140, supplier: sup._id },
      { name: 'Basmati Rice', unit: 'kg', stock: 25, minStock: 10, costPrice: 90, supplier: sup._id },
    ]);
    console.log('Sample supplier & inventory created');
  }

  console.log('Seed complete.');
  await mongoose.disconnect();
};

run().catch((e) => { console.error(e); process.exit(1); });

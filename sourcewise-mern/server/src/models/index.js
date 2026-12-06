import mongoose from 'mongoose';
const { Schema, model } = mongoose;
const opts = { timestamps: true, strict: 'throw' };

const productSchema = new Schema({
  name: { type: String, required: true, trim: true, maxlength: 140 },
  sku: { type: String, trim: true, maxlength: 60, default: '' },
  category: { type: String, trim: true, maxlength: 80, default: 'Other' },
  description: { type: String, trim: true, maxlength: 1000, default: '' },
  requirements: { type: String, trim: true, maxlength: 3000, default: '' },
  quantity: { type: Number, required: true, min: 1, max: 1000000, validate: Number.isInteger },
  budget: { type: Number, default: 0, min: 0 },
  currency: { type: String, default: 'USD', enum: ['USD'] },
  status: { type: String, enum: ['Researching','Comparing','Ready for review','Archived'], default: 'Researching' }
}, opts);

const supplierSchema = new Schema({
  name: { type: String, required: true, trim: true, maxlength: 140 },
  website: { type: String, default: '', trim: true, maxlength: 500 },
  contactName: { type: String, default: '', trim: true, maxlength: 100 },
  email: { type: String, default: '', trim: true, maxlength: 150 },
  location: { type: String, default: '', trim: true, maxlength: 160 },
  notes: { type: String, default: '', trim: true, maxlength: 1000 }
}, opts);

const quoteSchema = new Schema({
  product: { type: Schema.Types.ObjectId, ref: 'Product', required: true, index: true },
  supplier: { type: Schema.Types.ObjectId, ref: 'Supplier', required: true, index: true },
  unitPrice: { type: Number, required: true, min: 0 },
  shipping: { type: Number, default: 0, min: 0 },
  tax: { type: Number, default: 0, min: 0 },
  otherCosts: { type: Number, default: 0, min: 0 },
  leadDays: { type: Number, min: 0, default: null },
  warrantyMonths: { type: Number, min: 0, default: 0 },
  minimumOrder: { type: Number, min: 1, default: 1 },
  stock: { type: String, enum: ['Unknown','In stock','Backorder','Out of stock'], default: 'Unknown' },
  fit: { type: String, enum: ['Unknown','Meets requirements','Partial match','Does not meet'], default: 'Unknown' },
  sourceType: { type: String, enum: ['Public listing','Supplier quotation','Other'], default: 'Public listing' },
  sourceUrl: { type: String, default: '', trim: true, maxlength: 600 },
  observedAt: { type: Date, default: Date.now },
  verification: { type: String, enum: ['Unverified','Manually checked'], default: 'Unverified' },
  verificationNotes: { type: String, default: '', maxlength: 700 },
  notes: { type: String, default: '', maxlength: 1200 }
}, opts);

const adminSchema = new Schema({
  email: { type: String, unique: true, required: true, lowercase: true },
  passwordHash: { type: String, required: true }
}, opts);

export const Product = model('Product', productSchema);
export const Supplier = model('Supplier', supplierSchema);
export const Quote = model('Quote', quoteSchema);
export const Admin = model('Admin', adminSchema);

import 'dotenv/config';
import mongoose from 'mongoose';
import {Product,Supplier,Quote} from './models/index.js';
if(!process.env.MONGODB_URI)throw Error('Configure MONGODB_URI first');
await mongoose.connect(process.env.MONGODB_URI);
try {
 if(await Product.exists({sku:'DEMO-ONLY'})) {console.log('Demo data already present. Skipping.');process.exit(0);}
 const product=await Product.create({name:'14-inch Business Laptop — DEMO',sku:'DEMO-ONLY',category:'IT equipment',quantity:10,budget:8500,requirements:'DEMONSTRATION ONLY: 16 GB RAM; 512 GB SSD; 14-inch display; Windows; 12-month warranty.',description:'All demo prices are invented for UI testing and are NOT supplier quotations.',status:'Comparing'});
 const s1=await Supplier.create({name:'DEMO Supplier Alpha (fictional)',location:'Fictional',notes:'Fictional record. Never contact or use for real purchasing.'});
 const s2=await Supplier.create({name:'DEMO Supplier Beta (fictional)',location:'Fictional',notes:'Fictional record. Never contact or use for real purchasing.'});
 await Quote.insertMany([
 {product:product._id,supplier:s1._id,unitPrice:720,shipping:180,tax:95,otherCosts:25,leadDays:12,warrantyMonths:12,fit:'Unknown',stock:'Unknown',verification:'Unverified',notes:'DEMO ONLY — fabricated cost.'},
 {product:product._id,supplier:s2._id,unitPrice:680,shipping:320,tax:110,otherCosts:0,leadDays:18,warrantyMonths:24,fit:'Unknown',stock:'Unknown',verification:'Unverified',notes:'DEMO ONLY — fabricated cost.'}
 ]);
 console.log('Seeded ONE fictional demo product, two fictional suppliers and two unverified fictional quotes.');
} finally {await mongoose.disconnect();}

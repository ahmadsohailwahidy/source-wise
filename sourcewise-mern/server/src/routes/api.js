import { Router } from 'express';
import mongoose from 'mongoose';
import { Product, Supplier, Quote } from '../models/index.js';
import { assertBody, isId, validUrl, validEmail } from '../lib/validation.js';
import { compare } from '../lib/comparison.js';
import { csvReport, excelReport } from '../lib/report.js';
const api = Router();
const productFields=['name','sku','category','description','requirements','quantity','budget','status'];
const supplierFields=['name','website','contactName','email','location','notes'];
const quoteFields=['product','supplier','unitPrice','shipping','tax','otherCosts','leadDays','warrantyMonths','minimumOrder','stock','fit','sourceType','sourceUrl','observedAt','verification','verificationNotes','notes'];
const wrap = fn => (req,res,next)=>Promise.resolve(fn(req,res,next)).catch(next);
const bad = (message,status=400)=>Object.assign(new Error(message),{status});
function validateURLs(obj) {
  if (obj.website !== undefined && !validUrl(obj.website)) throw bad('Website must be a valid HTTP/HTTPS URL');
  if (obj.sourceUrl !== undefined && !validUrl(obj.sourceUrl)) throw bad('Source URL must be a valid HTTP/HTTPS URL');
  if (obj.email !== undefined && !validEmail(obj.email)) throw bad('Invalid email');
}
function validateQuote(data) {
  validateURLs(data);
  if(data.product && !isId(data.product)) throw bad('Invalid product ID');
  if(data.supplier && !isId(data.supplier)) throw bad('Invalid supplier ID');
  if(data.observedAt && Number.isNaN(Date.parse(data.observedAt))) throw bad('Invalid observed date');
  if(data.verification === 'Manually checked' && !data.verificationNotes?.trim()) throw bad('Add verification notes: what was checked, how and when');
}
api.get('/summary',wrap(async(req,res)=>{
  const [products,suppliers,quotes] = await Promise.all([Product.countDocuments(),Supplier.countDocuments(),Quote.countDocuments()]);
  const verified = await Quote.countDocuments({verification:'Manually checked'});
  res.json({products,suppliers,quotes,verified});
}));

function crud({path,Model,allowed,check,onDelete}) {
 api.get(path,wrap(async(req,res)=>res.json(await Model.find().sort({createdAt:-1}).lean())));
 api.get(`${path}/:id`,wrap(async(req,res)=>{
  if(!isId(req.params.id)) throw bad('Invalid ID');
  const value=await Model.findById(req.params.id).lean();if(!value) throw bad('Record not found',404);res.json(value);
 }));
 api.post(path,wrap(async(req,res)=>{
  const input=assertBody(req.body,allowed);if(check) await check(input,false);
  const item=await Model.create(input);res.status(201).json(item);
 }));
 api.patch(`${path}/:id`,wrap(async(req,res)=>{
  if(!isId(req.params.id)) throw bad('Invalid ID');
  const input=assertBody(req.body,allowed);if(!Object.keys(input).length) throw bad('No fields to update');
  if(check) await check(input,true,req.params.id);
  const item=await Model.findByIdAndUpdate(req.params.id,{$set:input},{new:true,runValidators:true});
  if(!item) throw bad('Record not found',404);res.json(item);
 }));
 api.delete(`${path}/:id`,wrap(async(req,res)=>{
  if(!isId(req.params.id)) throw bad('Invalid ID');
  if(onDelete) await onDelete(req.params.id);
  const deleted=await Model.findByIdAndDelete(req.params.id);if(!deleted) throw bad('Record not found',404);
  res.json({ok:true});
 }));
}
crud({path:'/products',Model:Product,allowed:productFields,
  onDelete:async id=>{if(await Quote.exists({product:id})) throw bad('Delete related quotes first',409);} });
crud({path:'/suppliers',Model:Supplier,allowed:supplierFields,
  check:validateURLs,onDelete:async id=>{if(await Quote.exists({supplier:id}))throw bad('Delete related quotes first',409);} });
crud({path:'/quotes',Model:Quote,allowed:quoteFields,
  check:async (d,isUpdate,id)=>{
   let full=d;
   if(isUpdate) {const old=await Quote.findById(id).lean();if(!old)throw bad('Record not found',404);full={...old,...d};}
   validateQuote(full);
   if(full.product && !(await Product.exists({_id:full.product}))) throw bad('Product not found');
   if(full.supplier && !(await Supplier.exists({_id:full.supplier}))) throw bad('Supplier not found');
  }
});

async function buildComparison(productId) {
 if(!isId(productId)) throw bad('Invalid product ID');
 const product=await Product.findById(productId).lean();if(!product) throw bad('Product not found',404);
 const quotes=await Quote.find({product:productId}).populate('supplier','name website location email').sort({createdAt:-1}).lean();
 return {product, ...compare(product,quotes)};
}
api.get('/comparison/:id',wrap(async(req,res)=>res.json(await buildComparison(req.params.id))));
api.get('/reports/:id/csv',wrap(async(req,res)=>{
 const {product,...result}=await buildComparison(req.params.id);
 res.set('Content-Type','text/csv; charset=utf-8');res.set('Content-Disposition',`attachment; filename="sourcewise-${product._id}.csv"`);
 res.send(csvReport(product,result));
}));
api.get('/reports/:id/xlsx',wrap(async(req,res)=>{
 const {product,...result}=await buildComparison(req.params.id);
 const buffer=await excelReport(product,result);
 res.set('Content-Type','application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');res.set('Content-Disposition',`attachment; filename="sourcewise-${product._id}.xlsx"`);
 res.send(Buffer.from(buffer));
}));
api.post('/analysis/:id',wrap(async(req,res)=>{
 const {product,rows,recommendedId}=await buildComparison(req.params.id);
 const summary={product:product.name,quantity:product.quantity,currency:'USD',quotes:rows.map(r=>({supplier:r.supplier?.name,total:r.total,perUnit:r.perUnit,fit:r.fit,verification:r.verification,leadDays:r.leadDays,stock:r.stock,score:r.score,issues:r.issues}))};
 const ruleText=rows.length===0 ? 'Add quotes to compare options.' :
   `Evaluated ${rows.length} quote(s). ${rows.filter(r=>r.eligible).length} meet the entered eligibility criteria. `+
   (recommendedId ? 'At least one eligible quote was manually checked. Review the ranking and verify details again before purchasing.' : 'No eligible and manually checked recommendation is available. Verify source, specification and stock first.')+
   ' Prices and lead times are entered by users, not live supplier data.';
 if(!process.env.OPENAI_API_KEY) return res.json({mode:'Rules only',text:ruleText,summary});
 const controller = new AbortController(); const timeout=setTimeout(()=>controller.abort(),18000);
 try {
  // Only product name and summarized quotes are sent to AI. No supplier emails or private notes.
  const response=await fetch('https://api.openai.com/v1/responses',{method:'POST',signal:controller.signal,headers:{'Content-Type':'application/json','Authorization':`Bearer ${process.env.OPENAI_API_KEY}`},body:JSON.stringify({model:process.env.OPENAI_MODEL||'gpt-4.1-mini',instructions:'You are a cautious procurement research assistant. Based ONLY on the submitted user-entered quote table, write a concise 4-6 sentence comparison. Never claim a quote is verified unless marked manually checked. Never assert live supplier availability or invent data. Note uncertainties and recommend confirmation prior to purchasing.',input:JSON.stringify(summary),max_output_tokens:330})});
  if(!response.ok) throw new Error(`AI service returned ${response.status}`);
  const data=await response.json();
  const text=data.output_text || (data.output||[]).flatMap(o=>o.content||[]).filter(c=>c.type==='output_text').map(c=>c.text).join('\n');
  if(!text) throw new Error('Empty AI response');
  res.json({mode:'AI-assisted',text,summary});
 } catch(e) { res.json({mode:'Rules only (AI unavailable)',text:ruleText,notice:String(e.message),summary}); }
 finally {clearTimeout(timeout);}
}));
export default api;

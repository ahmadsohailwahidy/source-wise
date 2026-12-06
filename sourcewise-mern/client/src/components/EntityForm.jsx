import { useState } from 'react';
import { X, Save, Info } from 'lucide-react';

const productFields=[
 ['name','Product / requirement name','text',true,'e.g. Business laptop, 14-inch'],
 ['sku','Reference / SKU','text',false,'Optional internal reference'],
 ['category','Category','text',false,'IT equipment, office supplies...'],
 ['quantity','Required quantity','number',true,''],
 ['budget','Overall budget (USD)','number',false,''],
 ['requirements','Required specifications','textarea',false,'Define brand equivalence, size, warranty and exact requirements'],
 ['description','Project notes','textarea',false,'Optional'],
 ['status','Workflow stage','select',false,['Researching','Comparing','Ready for review','Archived']]
];
const supplierFields=[
 ['name','Supplier / organization name','text',true,'Official business name'],
 ['website','Website','url',false,'https://...'],
 ['contactName','Contact person','text',false,''],
 ['email','Contact email','email',false,''],
 ['location','Location','text',false,'Country / city'],
 ['notes','Supplier notes','textarea',false,'Document qualifications and anything needing follow-up']
];
const quoteFields=[
 ['product','Product','product',true],['supplier','Supplier','supplier',true],
 ['unitPrice','Unit price (USD)','number',true],['shipping','Shipping total (USD)','number'],
 ['tax','Tax / duties total (USD)','number'],['otherCosts','Other costs total (USD)','number'],
 ['leadDays','Lead time in days','number'],['warrantyMonths','Warranty in months','number'],
 ['minimumOrder','Minimum order quantity','number'],
 ['stock','Availability','select',false,['Unknown','In stock','Backorder','Out of stock']],
 ['fit','Specification match','select',false,['Unknown','Meets requirements','Partial match','Does not meet']],
 ['sourceType','Evidence type','select',false,['Public listing','Supplier quotation','Other']],
 ['sourceUrl','Original source URL','url',false,'https://...'],
 ['observedAt','Date recorded','date'],
 ['verification','Source check','select',false,['Unverified','Manually checked']],
 ['verificationNotes','Verification details','textarea',false,'If checked: what, when, and how?'],
 ['notes','Quote notes','textarea']
];
const defaults={
 products:{name:'',sku:'',category:'IT equipment',quantity:1,budget:0,requirements:'',description:'',status:'Researching'},
 suppliers:{name:'',website:'',contactName:'',email:'',location:'',notes:''},
 quotes:{product:'',supplier:'',unitPrice:'',shipping:0,tax:0,otherCosts:0,leadDays:'',warrantyMonths:0,minimumOrder:1,stock:'Unknown',fit:'Unknown',sourceType:'Public listing',sourceUrl:'',observedAt:new Date().toISOString().slice(0,10),verification:'Unverified',verificationNotes:'',notes:''}
};
const numberKeys=new Set(['quantity','budget','unitPrice','shipping','tax','otherCosts','leadDays','warrantyMonths','minimumOrder']);
export function EntityForm({type,record,products,suppliers,onClose,onSave,saving}) {
  const fields={products:productFields,suppliers:supplierFields,quotes:quoteFields}[type];
  const [form,setForm]=useState(()=>({...defaults[type],...(record||{}),
    ...(record && type==='quotes' ? {product:record.product?._id||record.product,supplier:record.supplier?._id||record.supplier,observedAt:record.observedAt?.slice(0,10)} : {})}));
  const [error,setError]=useState('');
  const edit=!!record;
  const set=(name,value)=>setForm(f=>({...f,[name]:value}));
  const submit=async e=>{
    e.preventDefault();setError('');
    try {
      if(type==='quotes' && form.verification==='Manually checked' && !form.verificationNotes.trim()) throw new Error('Explain what you manually verified, how and when.');
      const data=Object.fromEntries(fields.map(([key])=>[key,numberKeys.has(key) ? (key==='leadDays' && (form[key]==='' || form[key]==null) ? null : Number(form[key]??0)) : form[key]]));
      if(type==='quotes' && data.observedAt && !data.observedAt.includes('T'))data.observedAt=new Date(`${data.observedAt}T12:00:00`).toISOString();
      await onSave(data);
    } catch(err){setError(err.message);}
  };
  return <div className="modal-backdrop" onMouseDown={e=>e.target===e.currentTarget&&onClose()}>
    <div className="modal" role="dialog" aria-modal="true" aria-label={`${edit?'Edit':'New'} ${type}`}>
      <div className="modal-head"><div><span className="eyebrow">SOURCEWISE / WORKSPACE</span><h2>{edit?'Edit':'Add'} {({products:'product',suppliers:'supplier',quotes:'quotation'})[type]}</h2><p>Keep records accurate and evidence-based.</p></div><button className="icon-btn" onClick={onClose} aria-label="Close"><X size={20}/></button></div>
      <form onSubmit={submit}>
        <div className="modal-fields">
          {fields.map(([name,label,fieldType,required,extras])=><label className={`field ${fieldType==='textarea'?'span-2':''}`} key={name}><span>{label}{required&&<b className="required"> *</b>}</span>
            {fieldType==='textarea'?<textarea value={form[name]??''} onChange={e=>set(name,e.target.value)} placeholder={typeof extras==='string'?extras:''} rows={3}/>:
             fieldType==='select'||fieldType==='product'||fieldType==='supplier'?<select required={required} value={form[name]??''} onChange={e=>set(name,e.target.value)}>
               {fieldType!=='select'&&<option value="">Select...</option>}
               {(fieldType==='product'?products.map(i=>({value:i._id,label:i.name})):fieldType==='supplier'?suppliers.map(i=>({value:i._id,label:i.name})):(extras||[]).map(i=>({value:i,label:i}))).map(item=><option key={item.value} value={item.value}>{item.label}</option>)}
             </select>:
             <input required={!!required} type={fieldType} step={fieldType==='number'?(['quantity','leadDays','warrantyMonths','minimumOrder'].includes(name)?'1':'0.01'):undefined} min={fieldType==='number'?(name==='quantity'||name==='minimumOrder'?'1':'0'):undefined} value={form[name]??''} onChange={e=>set(name,e.target.value)} placeholder={typeof extras==='string'?extras:''}/>}
          </label>)}
        </div>
        {type==='quotes'&&<div className="form-tip"><Info size={16}/> Record the original source, its date, and whether YOU checked it. Never mark a quote verified without evidence.</div>}
        {error&&<div className="form-error">{error}</div>}
        <div className="modal-actions"><button className="btn ghost" type="button" onClick={onClose}>Cancel</button><button className="btn primary" disabled={saving}><Save size={16}/>{saving?'Saving...':'Save record'}</button></div>
      </form>
    </div>
  </div>;
}

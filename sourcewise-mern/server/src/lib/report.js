import ExcelJS from 'exceljs';
import { escapeCsvCell } from './validation.js';

const headers = ['Supplier','Unit price (USD)','Quantity','Shipping (USD)','Tax (USD)','Other (USD)','Landed total (USD)','Cost per unit (USD)','Lead days','Warranty months','Stock','Specification fit','Source type','Source URL','Source checked','Issues','Score / 100'];
export function reportRows(product, result) {
  return result.rows.map(r => [r.supplier?.name || '(removed)',r.unitPrice,product.quantity,r.shipping,r.tax,r.otherCosts,r.total,r.perUnit,r.leadDays??'',r.warrantyMonths,r.stock,r.fit,r.sourceType,r.sourceUrl,r.verification,r.issues.join('; '),r.score??'']);
}
export function csvReport(product, result) {
  const rows = [['Product',product.name],['Quantity',product.quantity],['Currency','USD'],['Warning','Illustrative calculations; supplier sources must be independently verified before purchasing.'],[],headers,...reportRows(product,result)];
  return '\uFEFF' + rows.map(r=>r.map(escapeCsvCell).join(',')).join('\r\n');
}
export async function excelReport(product, result) {
  const wb = new ExcelJS.Workbook();
  wb.creator = 'SourceWise'; wb.created = new Date();
  const sheet = wb.addWorksheet('Supplier Comparison', { views: [{ state: 'frozen', ySplit: 6 }] });
  sheet.mergeCells('A1:Q1'); sheet.getCell('A1').value='SOURCEWISE | SOURCING COMPARISON';
  sheet.getCell('A1').font={bold:true,size:17,color:{argb:'FFFFFFFF'}};sheet.getCell('A1').fill={type:'pattern',pattern:'solid',fgColor:{argb:'FF182942'}};
  sheet.getCell('A2').value='Product'; sheet.getCell('B2').value=product.name;
  sheet.getCell('D2').value='Quantity'; sheet.getCell('E2').value=product.quantity;
  sheet.getCell('G2').value='Budget (USD)'; sheet.getCell('H2').value=product.budget||'Not set';
  sheet.mergeCells('A4:Q4');sheet.getCell('A4').value='Manual source checks required. Estimated totals exclude any costs not recorded here. No purchase recommendation is automatic.';
  sheet.getCell('A4').font={italic:true,color:{argb:'FF995D17'}};
  const headerRow=sheet.getRow(6); headers.forEach((h,i)=>headerRow.getCell(i+1).value=h);
  headerRow.eachCell(c=>{c.font={bold:true,color:{argb:'FFFFFFFF'}};c.fill={type:'pattern',pattern:'solid',fgColor:{argb:'FF275276'}};c.alignment={wrapText:true};});
  reportRows(product,result).forEach((r,i)=>{const row=sheet.getRow(i+7);r.forEach((v,j)=>row.getCell(j+1).value=v); if(i%2===0) row.fill={type:'pattern',pattern:'solid',fgColor:{argb:'FFF1F5FA'}};});
  sheet.columns=[{width:25},{width:17},{width:11},{width:17},{width:14},{width:15},{width:22},{width:22},{width:14},{width:19},{width:16},{width:22},{width:19},{width:39},{width:21},{width:44},{width:15}];
  sheet.autoFilter={from:'A6',to:'Q6'};
  for (let i=7;i<7+result.rows.length;i++) for (const col of ['B','D','E','F','G','H']) sheet.getCell(`${col}${i}`).numFmt='#,##0.00';
  const note=wb.addWorksheet('Methodology');
  note.addRow(['Methodology','Description']);note.addRow(['Landed total','(Unit price × quantity) + shipping + tax + other costs']);
  note.addRow(['Score','Cost 60%, lead time 25%, warranty 15%. Only specification-eligible offers receive scores.']);
  note.addRow(['Selection','A recommendation requires a manually checked, eligible quote. Always verify with supplier.']);
  note.addRow(['Currency','All entries are in USD; no currency exchange is performed.']);
  note.columns=[{width:27},{width:95}];note.getRow(1).font={bold:true};
  return wb.xlsx.writeBuffer();
}

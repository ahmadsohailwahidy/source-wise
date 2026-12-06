// Independent pure functions (unit-tested, do not require MongoDB or Node dependencies).
const round = n => Math.round((Number(n) + Number.EPSILON) * 100) / 100;
export function landedTotal(quote, quantity) {
  const q = Number(quantity);
  if (!Number.isSafeInteger(q) || q < 1) throw new Error('Invalid product quantity');
  for (const k of ['unitPrice','shipping','tax','otherCosts']) {
    if (!Number.isFinite(Number(quote[k] ?? 0)) || Number(quote[k] ?? 0) < 0 || Number(quote[k] ?? 0) > 1e12) throw new Error('Invalid price component');
  }
  const sum = Number(quote.unitPrice) * q + Number(quote.shipping || 0) + Number(quote.tax || 0) + Number(quote.otherCosts || 0);
  if (!Number.isFinite(sum) || sum > 1e14) throw new Error('Landed total exceeds supported range');
  return round(sum);
}

export function compare(product, quotes) {
  const quantity = Number(product.quantity);
  const rows = quotes.map(q => {
    const total = landedTotal(q, quantity);
    const eligible = q.fit === 'Meets requirements' && q.stock !== 'Out of stock' && quantity >= 1 && Number(q.minimumOrder || 1) <= quantity;
    return { ...q, total, perUnit: round(total / quantity), eligible, score: null,
      issues: [
        ...(q.fit !== 'Meets requirements' ? ['Product fit not confirmed'] : []),
        ...(q.stock !== 'In stock' ? [`Stock status: ${q.stock || 'Unknown'}`] : []),
        ...(Number(q.minimumOrder || 1) > quantity ? ['MOQ exceeds required quantity'] : []),
        ...(q.verification !== 'Manually checked' ? ['Source requires manual verification'] : []),
        ...(q.leadDays == null ? ['Lead time not specified'] : [])
      ]
    };
  });
  const viable = rows.filter(x => x.eligible);
  const totals = viable.map(x => x.total);
  const leads = viable.map(x => x.leadDays).filter(x => x != null);
  const minCost = totals.length ? Math.min(...totals) : 0;
  const maxLead = leads.length ? Math.max(...leads) : 0;
  for (const r of rows) {
    if (!r.eligible) continue;
    const costScore = minCost === 0 ? 1 : minCost / (r.total || 1);
    const leadScore = r.leadDays == null ? 0 : maxLead === 0 ? 1 : (maxLead + 1) / (maxLead + Number(r.leadDays) + 1);
    const warrantyScore = Math.min(1, Number(r.warrantyMonths || 0) / 24);
    r.score = Math.round((0.6 * costScore + 0.25 * leadScore + 0.15 * warrantyScore) * 100);
  }
  rows.sort((a,b) => Number(b.eligible) - Number(a.eligible) || (b.score ?? -1) - (a.score ?? -1) || a.total - b.total);
  const verified = rows.filter(r => r.eligible && r.verification === 'Manually checked' && r.stock === 'In stock' && r.leadDays != null);
  const recommended = verified.length ? [...verified].sort((a,b)=>b.score-a.score || a.total-b.total)[0] : null;
  return { rows, recommendedId: recommended?._id || null, disclaimer: 'Scores are decision support only. Recommendation requires an eligible, manually checked quote. Reconfirm price, stock, specification, shipping and taxes with the supplier before purchase.', weights: { cost: 60, leadTime: 25, warranty: 15 } };
}

import test from 'node:test';
import assert from 'node:assert/strict';
import { landedTotal, compare } from '../src/lib/comparison.js';
test('landed total includes quantity, shipping, tax and other', () => assert.equal(landedTotal({unitPrice:30,shipping:7,tax:3,otherCosts:2},4),132));
test('negative numbers are rejected',()=>assert.throws(()=>landedTotal({unitPrice:-1},1)));
test('unverified offers never receive a verified recommendation',()=> {
 const v = compare({quantity:5},[{_id:'a',unitPrice:90,fit:'Meets requirements',verification:'Unverified',stock:'In stock',minimumOrder:1}]);
 assert.equal(v.recommendedId,null); assert.equal(v.rows[0].total,450);
});
test('unmatched low bid is not recommended; verified eligible is',()=> {
 const v = compare({quantity:1},[
 {_id:'a',unitPrice:2,fit:'Does not meet',verification:'Manually checked',stock:'In stock'},
 {_id:'b',unitPrice:50,fit:'Meets requirements',verification:'Manually checked',stock:'In stock',minimumOrder:1,leadDays:4,warrantyMonths:12}
 ]);
 assert.equal(v.recommendedId,'b'); assert.equal(v.rows[0]._id,'b');
});
test('MOQ excludes quote',()=>{
 const v = compare({quantity:2},[{_id:'x',unitPrice:1,fit:'Meets requirements',verification:'Manually checked',minimumOrder:5}]);
 assert.equal(v.recommendedId,null); assert.equal(v.rows[0].eligible,false);
});

test('stock not confirmed prevents a recommendation',()=>{
 const r=compare({quantity:1},[{_id:'a',unitPrice:5,stock:'Unknown',fit:'Meets requirements',verification:'Manually checked',leadDays:2}]);
 assert.equal(r.recommendedId,null);
});

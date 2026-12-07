const assert = require('node:assert/strict');
const review = require('./review.js');
const cases = [
 ['Build a modern website quickly.', r => r.checklist.includes('website') && r.unclear.length === 2 && r.missing.some(x=>x[0]==='Deadline')],
 ['Build Home, About and Contact pages.', r => r.confirmed.some(x=>x[0]==='Page scope')],
 ['Add a contact form. Do not add checkout.', r => r.checklist.join() === 'contact form'],
 ['Could we add booking later?', r => !r.checklist.length && r.unclear.length === 1],
 ['We will supply all photos. You write the copy.', r => r.confirmed.filter(x=>x[0]==='Content responsibility').length===2],
 ['Launch by 12 December 2026.', r => r.confirmed.some(x=>x[0]==='Deadline')],
 ['Keep the total under INR 20,000.', r => r.confirmed.some(x=>x[1].includes('under INR 20,000'))],
 ['We need two pages.', r => r.checklist.includes('two pages') && r.missing.some(x=>x[0]==='Scope')],
 ['An unusual unrecognised request.', r => r.unclear.some(x=>x[0]==='Manual review')],
 ['Build a three-page website. Add a contact form. We will supply the copy. Make it modern. We need it ASAP.', r => r.checklist.length===2 && r.questions.length<=5]
];
for (const [input, check] of cases) {
  const result = review(input);
  assert.ok(check(result), input);
  for (const [,quote] of [...result.confirmed,...result.unclear]) assert.ok(input.includes(quote));
}
console.log(cases.length + ' review-engine cases passed.');

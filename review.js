// Preserve source wording. Unsupported language stays open for human review.
function review(request) {
  const confirmed = [], unclear = [], missing = [], checklist = [];
  const questions = new Map(), covered = new Set();
  const ask = (text, priority) => questions.set(text, priority);
  const dimensions = [
    ['Scope', 'Which pages or deliverables belong in the first release?', 1],
    ['Deadline', 'What calendar date should the work be ready for?', 2],
    ['Content', 'Who will supply the text and images?', 3],
    ['Approval', 'What should we demonstrate for you to approve the work?', 4]
  ];
  for (const match of request.matchAll(/[^.!?;\n]+[!?]?/g)) {
    const clause = match[0].trim();
    if (!clause) continue;
    if (/\?|\b(if|maybe|possibly|might|could|perhaps|optional|later|unless)\b/i.test(clause)) {
      unclear.push(['Possible requirement', clause]);
      ask('Is “' + clause + '” required for the first release?', 1);
      continue;
    }
    if (/\b(no|not|never|exclude|without|avoid|don’t|don\x27t)\b/i.test(clause)) {
      confirmed.push(['Scope restriction • review wording', clause]);
      continue;
    }
    let recognized = false;
    const add = (label, quote, task = false) => {
      recognized = true;
      confirmed.push([label, quote]);
      if (task) checklist.push(quote);
    };
    const vague = [...clause.matchAll(/\b(modern|simple|quickly|soon|asap|user.friendly|fast|clean|easy)\b/gi)];
    for (const [term] of vague) {
      recognized = true;
      unclear.push(['Clarify wording', term]);
      ask(/^(asap|quickly|soon)$/i.test(term) ? dimensions[1][1] : 'What would “' + term + '” look like in practice?', /^(asap|quickly|soon)$/i.test(term) ? 2 : 5);
    }
    if (/\b(we|i|client|you|designer|team)\b.*\b(provide|supply|write|send|deliver)\b.*\b(copy|text|photos|images|content|logo)\b/i.test(clause)) {
      add('Content responsibility', clause); covered.add('Content');
    } else {
      const items = clause.matchAll(/\b(?:(?:\d+|one|two|three|four|five|six|seven|eight|nine|ten)[ -]pages?[ -])?(?:website|landing page|web app|online store|site|contact form|booking form|dashboard|checkout|portfolio|catalogue|gallery|newsletter|blog)\b/gi);
      for (const [item] of items) add('Deliverable', item, true);
      const pages = clause.match(/\b(?:\d+|one|two|three|four|five|six|seven|eight|nine|ten)[ -]pages?\b/i);
      if (pages && !checklist.some(x => x.includes(pages[0]))) add('Page count', pages[0], true);
      if (/\bpages?\b/i.test(clause) && /\b(home|about|contact|pricing|services)\b/i.test(clause)) {
        add('Page scope', clause); covered.add('Scope');
      }
    }
    if (/\b(launch|due|deadline|ready|by|before)\b/i.test(clause) && /\b(?:\d{4}-\d{2}-\d{2}|\d{1,2}\s+(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)\w*|(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)\w*\s+\d{1,2})\b/i.test(clause)) {
      add('Deadline', clause); covered.add('Deadline');
    }
    if (/₹|\b(INR|USD|budget)\b|\$\d/i.test(clause)) add('Budget wording', clause);
    if (/\b(approve when|acceptance criteria|complete when|done when)\b/i.test(clause)) {add('Approval condition', clause);covered.add('Approval');}
    if (!recognized) { unclear.push(['Manual review', clause]); ask('What should the brief record about “' + clause + '”?', 4); }
  }
  for (const [name, question, rank] of dimensions) {
    if (!covered.has(name)) {missing.push([name, 'To be confirmed']);ask(question, rank);}
  }
  return {confirmed, unclear, missing, checklist:[...new Set(checklist)], questions:[...questions].sort((a,b)=>a[1]-b[1]).slice(0,5).map(x=>x[0])};
}
if (typeof module !== 'undefined') module.exports = review;

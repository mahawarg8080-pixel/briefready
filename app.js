const el = id => document.getElementById(id);
const sample = 'Build a three-page website. Add a contact form. We will supply the copy. Make it modern. We need it ASAP.';
let edited = false;
el('example').onclick = () => {
  if (el('input').value && !confirm('Replace the request with the example?')) return;
  el('input').value = sample;
  el('input').focus();
};
function node(tag, text) {
  const element = document.createElement(tag);
  element.textContent = text;
  return element;
}
el('run').onclick = () => {
  const source = el('input').value;
  if (!source.trim()) { el('status').textContent = 'Paste a request first.'; el('input').focus(); return; }
  if (edited && !confirm('Replace your edited draft with a new review?')) return;
  const data = review(source);
  edited = false;
  el('result').hidden = false;
  el('original').textContent = source;
  el('findings').replaceChildren();
  for (const [title, rows] of [['Confirmed',data.confirmed],['Unclear',data.unclear],['Missing',data.missing]]) {
    const box = node('div',''); box.className = 'box';
    box.append(node('h3',title));
    if (!rows.length) box.append(node('p','None identified.'));
    for (const [label, phrase] of rows) {
      const line = node('p','');
      line.append(node('small',label),document.createTextNode(title === 'Missing' ? phrase : '“' + phrase + '”'));
      box.append(line);
    }
    el('findings').append(box);
  }
  const brief = [...data.confirmed.map(([k,v])=>k + ': ' + v),...data.missing.map(([k])=>k + ': To be confirmed'),...data.unclear.map(([k,v])=>k + ': “' + v + '” — To be confirmed')].join('\n');
  const sections = [['Draft brief',brief],['Deliverables checklist',data.checklist.map(x=>'☐ ' + x).join('\n') || 'To be confirmed'],['Client questions',data.questions.map((x,i)=>(i+1)+'. '+x).join('\n')]];
  el('outputs').replaceChildren();
  for (const [title, value] of sections) {
    const section = node('section',''), field = node('textarea',''), label = node('label',title), button = node('button','Copy '+title.toLowerCase());
    field.id = 'output-' + sections.findIndex(x=>x[0]===title);
    label.htmlFor = field.id; field.rows = 5; field.value = value; field.oninput = () => { edited = true; };
    button.onclick = async () => {
      try { await navigator.clipboard.writeText(field.value); el('status').textContent = title + ' copied.'; button.textContent = 'Copied'; }
      catch { field.focus(); field.select(); el('status').textContent = 'Text selected. Use your device’s Copy command.'; }
    };
    section.append(label,field,button); el('outputs').append(section);
  }
  el('status').textContent = 'Review ready. Check the evidence and edit your reply below.';
};

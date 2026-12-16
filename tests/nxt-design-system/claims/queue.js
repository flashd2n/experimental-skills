'use strict';

const $ = selector => document.querySelector(selector);
const main = $('main');
const aside = $('aside');
const grid = $('.grid');
const key = 'personal-lines.claims.2026-12-16';
const dollars = new Intl.NumberFormat('en-US', {style:'currency', currency:'USD', maximumFractionDigits:0});
const money = value => dollars.format(value);
function date(offset, full=false) {
  return new Date(2026, 11, 16+offset).toLocaleDateString('en-US', {
    month:'short', day:'2-digit', year:full ? 'numeric' : undefined
  });
}
function read(key) {
  try { return JSON.parse(localStorage.getItem(key)); } catch { return null; }
}
function write(key, value) {
  try { localStorage.setItem(key,JSON.stringify(value)); return true; } catch { return false; }
}
function setTheme(theme) {
  document.documentElement.dataset.theme = theme;
  const label = 'Switch to ' + (theme === 'light' ? 'dark' : 'light') + ' theme';
  $('#theme').title = label;
  $('#theme').setAttribute('aria-label',label);
}
setTheme(read(key+'.theme') === 'light' ? 'light' : 'dark');
$('#theme').onclick = () => {
  const theme = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
  setTheme(theme);
  write(key+'.theme',theme);
};

const changes = read(key) || {};
const records = portfolio.map(([number,name,city,line,loss,amount,age,delay,deadline,person,stage,notes]) => {
  const id = 'CL-'+number;
  const policy = line.slice(0,2).toUpperCase()+'-'+(number*87+1126);
  const history = Array.isArray(changes[id]) ? changes[id].filter(item => item && adjusters.includes(item.owner) && stages.includes(item.status)) : [];
  const latest = history[0] || {};
  const owner = latest.owner ?? adjusters[person];
  const status = latest.status ?? stages[stage];
  const state = city.slice(-2);
  return {id,name,city,state,line,loss,amount,notes,policy,owner,status,history,
    reported:-age, incident:-age-delay, deadline:deadline ?? 1, due:status==='Closed' ? null : deadline ?? 1};
});

const isOpen = record => record.status !== 'Closed';
const unassigned = record => isOpen(record) && record.owner === 'Unassigned';
const late = record => record.due !== null && record.due < 0;
const views = {
  All: () => true,
  Open: isOpen,
  Unassigned: unassigned,
  Closed: record => !isOpen(record)
};
const columns = {
  reported:'Reported', id:'Claim ID', name:'Insured', line:'Line', loss:'Loss type', state:'State',
  amount:'Estimate', due:'Review due', owner:'Adjuster', status:'Status'
};
const filters = {owner:adjusters, status:stages, line:[...new Set(records.map(r=>r.line))].sort()};
const tones = ['new','review','wait','approved','closed'];
const tabBar = $('.tabs');
let view = 'All', sort = 'reported', direction = -1, selected = null, visible = [];

function options(element, values, all=false) {
  if (all) element.add(new Option('All',''));
  for (const value of values) element.add(new Option(value,value));
}
for (const [field, values] of Object.entries(filters)) {
  const select = $('#'+field);
  options(select,values,true);
  select.onchange = () => refresh();
}
options($('#assign'),adjusters);
options($('#stage'),stages);

for (const label of Object.keys(views)) {
  const button = document.createElement('button');
  button.innerHTML = label+' <span class="count"></span>';
  button.onclick = () => { view = label; refresh(); };
  tabBar.append(button);
}
for (const [field, label] of Object.entries(columns)) {
  $('colgroup').insertAdjacentHTML('beforeend','<col class="'+field+'">');
  const th = document.createElement('th');
  th.scope = 'col';
  th.className = field;
  th.innerHTML = '<button>'+label+'</button>';
  th.firstChild.onclick = () => {
    direction = sort === field ? -direction : (['reported','amount'].includes(field) ? -1 : 1);
    sort = field;
    refresh();
  };
  $('thead tr').append(th);
  $('#sort').add(new Option(label+' ↑',field+':1'));
  $('#sort').add(new Option(label+' ↓',field+':-1'));
}
$('#sort').onchange = e => {
  const [field, dir] = e.target.value.split(':');
  sort = field;
  direction = Number(dir);
  refresh();
};

const total = list => money(list.reduce((sum,r)=>sum+r.amount,0));
function overview() {
  const open = records.filter(isOpen);
  const waiting = open.filter(unassigned);
  const review = open.filter(r=>r.status==='In review');
  const docs = open.filter(r=>r.status==='Awaiting docs');
  const overdue = open.filter(late);
  const metrics = [
    ['Open claims',open.length,total(open)+' estimated'],
    ['Unassigned',waiting.length,total(waiting)+' awaiting assignment','attention'],
    ['In review',review.length,total(review)+' under review'],
    ['Awaiting docs',docs.length,'Pending documentation'],
    ['Overdue',overdue.length,'Past review date','overdue']
  ];
  $('#metrics').innerHTML = metrics.map(([label,count,note,tone='']) =>
    '<div class="metric"><span class="eyebrow">'+label+'</span><span class="number '+tone+'">'+count+'</span><p>'+note+'</p></div>'
  ).join('');
}

function reviewDate(record) {
  if (record.due===null) return '—';
  if (late(record)) return '<span class="overdue">'+date(record.due)+'<span class="dot" role="img" aria-label="Overdue" title="Overdue"></span></span>';
  if (record.due===0) return '<span class="today">Today</span>';
  return date(record.due);
}
function row(record) {
  const tr = document.createElement('tr');
  tr.classList.toggle('breach',late(record));
  tr.classList.toggle('selected',record===selected);
  tr.dataset.id = record.id;
  tr.innerHTML = [
    date(record.reported),
    '<button aria-label="Inspect '+record.id+'" aria-expanded="'+(record===selected)+'">'+record.id+'</button>',
    record.name,record.line,record.loss,record.state,money(record.amount),reviewDate(record),
    record.owner==='Unassigned' ? '<span class="attention">Unassigned</span>' : record.owner,
    '<span class="badge '+tones[stages.indexOf(record.status)]+'">'+record.status+'</span>'
  ].map((text,index)=>'<td class="'+Object.keys(columns)[index]+'">'+text+'</td>').join('');
  tr.querySelector('.name').title = record.name;
  tr.onclick = () => {
    if (selected !== record) checkChanges(()=>inspect(record));
  };
  return tr;
}
function compare(a,b) {
  const x = a[sort], y = b[sort];
  if (x==null || y==null) return Number(x==null)-Number(y==null);
  const difference = typeof x==='number' ? x-y : x.localeCompare(y);
  return direction*difference;
}
function refresh(resetScroll=true) {
  const query = $('#search').value.trim().toLowerCase();
  const active = Object.keys(filters).filter(field=>$('#'+field).value);
  const filtered = records.filter(r =>
    active.every(field=>r[field]===$('#'+field).value) &&
    [r.name,r.id,r.line,r.loss,r.city,r.policy,r.owner,r.status].join(' ').toLowerCase().includes(query)
  );
  for (const [i,label] of Object.keys(views).entries()) {
    const button = tabBar.children[i];
    button.setAttribute('aria-pressed',label===view);
    button.querySelector('span').textContent = filtered.filter(views[label]).length;
  }
  visible = filtered.filter(views[view]).sort(compare);
  $('#find').classList.toggle('active',!!query);
  $('#options').classList.toggle('active',!!active.length || sort!=='reported' || direction!==-1);
  $('#sort').value = sort+':'+direction;
  for (const th of document.querySelectorAll('th')) {
    if (th.className===sort) th.setAttribute('aria-sort',direction===1 ? 'ascending' : 'descending');
    else th.removeAttribute('aria-sort');
  }
  $('tbody').replaceChildren(...visible.map(row));
  $('#empty').hidden = !!visible.length;
  $('#results').innerHTML = '<span class="mono">'+visible.length+'</span> of <span class="mono">'+records.length+'</span> claims';
  $('#total').innerHTML = '<span class="mono">'+total(visible)+'</span> estimated';
  if (resetScroll) grid.scrollTop = 0;
}
function clearFilters() {
  view='All'; sort='reported'; direction=-1;
  $('#search').value='';
  for (const field of Object.keys(filters)) $('#'+field).value='';
  refresh();
}
$('#search').oninput = () => refresh();
$('#reset').onclick = $('#empty button').onclick = clearFilters;
function toggleTools(name, button) {
  const open = $('.tools').classList.toggle(name);
  button.setAttribute('aria-expanded',open);
  return open;
}
$('#find').onclick = e => {
  if (toggleTools('search-open',e.currentTarget)) $('#search').focus();
};
$('#options').onclick = e => toggleTools('filter-open',e.currentTarget);

function inspect(record) {
  selected = record;
  $('#claimNumber').textContent = record.id;
  $('#insured').textContent = record.name;
  $('#estimate').textContent = money(record.amount);
  $('#summary').textContent = record.notes;
  $('#facts').innerHTML = [
    ['Policy',record.policy,true],
    ['Coverage',record.line+' · '+record.loss],
    ['Location',record.city],
    ['Date of loss',date(record.incident,true),true],
    ['Reported',date(record.reported,true),true],
    ['Review due',reviewDate(record)+(late(record)?' Overdue':''),true]
  ].map(([label,value,mono])=>'<dt>'+label+'</dt><dd class="'+(mono?'mono':'')+'">'+value+'</dd>').join('');
  $('#assign').value = record.owner;
  $('#stage').value = record.status;
  updateEdit();
  const events = record.history.map(entry=>[
    new Date(entry.time).toLocaleString('en-US',{dateStyle:'medium',timeStyle:'short'}),entry.message
  ]);
  events.push([date(record.reported,true),'Claim reported']);
  $('#activity').replaceChildren(...events.map(([stamp,message])=>{
    const item = document.createElement('li');
    const time = document.createElement('time');
    time.textContent = stamp;
    item.append(time,message);
    return item;
  }));
  for (const tr of $('tbody').rows) {
    const current = tr.dataset.id===record.id;
    tr.classList.toggle('selected',current);
    tr.querySelector('button').setAttribute('aria-expanded',current);
  }
  aside.hidden = false;
  $('.details').scrollTop = 0;
  $('#claimNumber').focus({preventScroll:true});
}
function closeClaim() {
  const button = $('tr.selected button');
  selected = null;
  aside.hidden = true;
  if (button) {
    button.setAttribute('aria-expanded',false);
    button.closest('tr').classList.remove('selected');
  }
  (button || $('.tabs [aria-pressed=true]')).focus({preventScroll:true});
  if (button) {
    const box = button.getBoundingClientRect();
    const bounds = grid.getBoundingClientRect();
    if (box.top<bounds.top+29 || box.bottom>bounds.bottom) button.scrollIntoView({block:'center'});
  }
}

const dirty = () => selected && (selected.owner!==$('#assign').value || selected.status!==$('#stage').value);
function updateEdit() {
  $('#save').disabled = !dirty();
  $('#feedback').textContent = dirty() ? 'Unsaved changes' : 'No changes';
}
function checkChanges(next) {
  if (!dirty()) return next();
  const dialog = $('dialog');
  dialog.returnValue='keep';
  dialog.onclose = () => {
    if (dialog.returnValue==='discard') next();
  };
  dialog.showModal();
}
$('#edit').onchange = updateEdit;
$('#cancel').onclick = $('#close').onclick = () => checkChanges(closeClaim);
document.addEventListener('keydown', e => {
  if (e.key==='Escape' && selected && !$('dialog').open && e.target!==$('#search')) {
    e.preventDefault();
    checkChanges(closeClaim);
  }
});
window.addEventListener('beforeunload',event=>{
  if (dirty()) { event.preventDefault(); event.returnValue=true; }
});

let timer;
function notify(message, error) {
  const notice = $('#notice');
  notice.classList.toggle('error',error);
  notice.textContent = message;
  notice.hidden = false;
  clearTimeout(timer);
  timer = setTimeout(()=>notice.hidden=true,error ? 10000 : 4000);
}
$('#edit').onsubmit = e => {
  e.preventDefault();
  if (!dirty()) return;
  const record = selected;
  const owner = $('#assign').value, status = $('#stage').value;
  const updates = [];
  if (record.owner!==owner) updates.push('Adjuster: '+record.owner+' → '+owner);
  if (record.status!==status) updates.push('Status: '+record.status+' → '+status);
  record.history.unshift({time:Date.now(),owner,status,message:updates.join(' · ')});
  changes[record.id] = record.history;
  const saved = write(key,changes);
  record.owner = owner;
  record.status = status;
  record.due = isOpen(record) ? record.deadline : null;
  overview();
  refresh(false);
  closeClaim();
  const suffix = visible.includes(record) ? '' : ' Outside the current filters.';
  notify(record.id+(saved ? ' saved.' : ' updated for this session only. Local storage is unavailable.')+suffix,!saved);
};
overview();
refresh();

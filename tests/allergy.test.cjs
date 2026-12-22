const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const source = name => fs.readFileSync(__dirname + '/../allergy-checker/' + name + '.js', 'utf8');

// Exercise the actual classic script, using a minimal DOM and in-memory storage.
function app(js = source('app')) {
  const elements = {};
  const element = key => elements[key] ||= { style: {} };
  const shared = [];
  const ctx = vm.createContext({
    document: { querySelector: element, querySelectorAll: () => [], body: element('body'), addEventListener() {} },
    window: { addEventListener() {}, scrollTo() {} }, location: { hash: '' },
    navigator: { share: data => shared.push(data.text) }, confirm: () => true,
    localStorage: { getItem: () => null, setItem() {} }
  });
  const run = script => vm.runInContext(script, ctx);
  run(js);
  return { element, shared, ctx, run, check: ctx.window.__allergy.checkItem };
}

for (const [label, ingredients, allergens, level, more] of [
  ['unset profile', 'milk', [], 'unset'],
  ['missing text', '', ['Milk'], 'unknown'],
  ['unrelated tags alone', '', ['Milk'], 'unknown', {allergenTags:['en:soy']}],
  ['database tag', '', ['Milk'], 'danger', {allergenTags:['en:milk']}],
  ['trace tag', '', ['Milk'], 'warn', {traceTags:['en:milk']}],
  ['alias', 'WHEY powder', ['Milk'], 'danger'],
  ['direct before trace', 'milk. May contain milk', ['Milk'], 'danger'],
  ['precautionary wording', 'rice. May contain egg', ['Egg'], 'warn'],
  ['word boundary', 'eggplant', ['Egg'], 'ok'],
  ['plant drink exception', 'oat milk', ['Milk'], 'ok'],
  ['exception plus separate match', 'oat milk, cheese', ['Milk'], 'danger'],
  ['custom punctuation', 'a+b', ['a+b'], 'danger'],
  ['name only match', '', ['Egg'], 'danger', {name:'Egg roll'}]
]) test(label, () => assert.equal(app().check({name:'Sample', ingredients, ...more}, allergens).level, level));

function report(allergens, ingredients, allow = true, js) {
  const a = app(js);
  a.ctx.confirm = () => allow;
  a.ctx.selection = allergens;
  a.ctx.sample = ingredients;
  a.run(`state.settings.allergens = selection;
    const day = dayData(todayKey());
    day.noVomit = true;
    if (sample !== null) day.lunch.push({id:'demo', time:Date.now(), name:'Sample', ingredients:sample});
    renderReport(todayKey())`);
  a.element('#shareBtn').onclick();
  return a;
}
for (const [name, selected, text, expected] of [
  ['no selection', [], 'rice', /no allergens selected/i],
  ['symptoms only', ['Milk'], null, /no food logged/i],
  ['negative result', ['Milk'], 'rice', /no keyword match/i],
  ['unknown', ['Milk'], '', /no ingredients/i],
  ['mixed result', ['Milk','Egg'], 'milk. May contain egg', /matched Milk .*may contain Egg/i]
]) test('shared report / ' + name, () => {
  const a = report(selected, text);
  assert.match(a.shared[0], expected);
  assert.doesNotMatch(a.shared[0] + a.element('#view').innerHTML, /all clear|no allergens found/i);
});
test('cancel sharing', () => assert.equal(report(['Egg'], 'egg', false).shared.length, 0));
test('history follows current selection', () => {
  const a = report(['Milk'], 'egg');
  a.run("state.settings.allergens = ['Egg']; renderReport(todayKey())");
  assert.match(a.element('#view').innerHTML, /1 item with keyword matches/);
});
test('keep latest 90 stored dates', () => {
  const a = app();
  a.run('state.days = {}; for(let i=0;i<91;i++) dayData(todayKey(new Date(2024,0,i+1))); save()');
  assert.equal(a.run('Object.keys(state.days).length'), 90);
  assert.equal(a.run("state.days['2024-01-01']"), undefined);
});
function worker() {
  const scope = 'https://example.org/demo/';
  const handlers = {}, deleted = [];
  const prefix = 'allergy-check:' + scope + ':';
  vm.runInNewContext(source('sw'), {
    URL, self:{registration:{scope}, clients:{claim(){}}, addEventListener:(key, fn)=>handlers[key]=fn},
    caches:{ keys:async()=>['another-app',prefix+'3',prefix+'4','allergy-check:https://example.org/other/:3'],
      delete:key=>deleted.push(key), open:async()=>({match:async()=> 'offline copy'}) }
  });
  return {handlers, deleted, prefix, scope};
}
test('only remove obsolete caches for this scope', async () => {
  const w = worker();
  await w.handlers.activate({waitUntil:p=>w.pending=p});
  await w.pending;
  assert.deepEqual(w.deleted, [w.prefix+'3']);
});
test('ignore lookups and unknown URLs', () => {
  const w = worker();
  for(const url of ['https://world.openfoodfacts.org/', w.scope+'app.js?code=123', w.scope+'notes'])
    w.handlers.fetch({request:{method:'GET',url}, respondWith:()=>assert.fail('unexpected interception')});
});
test('offline shell hit', async () => {
  const w = worker();
  w.handlers.fetch({request:{method:'GET',url:w.scope+'app.js'},respondWith:p=>w.pending=p});
  assert.equal(await w.pending, 'offline copy');
});

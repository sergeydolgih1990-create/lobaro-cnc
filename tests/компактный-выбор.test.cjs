const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const html=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
const source=html.slice(html.indexOf('  var всегоЦепочки = 0;'),html.indexOf('  function busy(on)'));
function setup(compact){
 class Element{constructor(tag){this.tag=tag;this.children=[];this.value='0';this.listeners={};this.classList={add(){}};}appendChild(e){this.children.push(e);return e;}replaceChildren(){this.children=[];}get options(){return this.children;}addEventListener(n,fn){this.listeners[n]=fn;}setAttribute(n,v){this[n]=v;}querySelectorAll(){return this.children.filter(c=>c.tag==='button');}}
 const row=new Element('div'), document={createElement:t=>new Element(t),createTextNode:t=>({text:t})};
 const names=['№7','№7','№8','№7 · позже','снятие слева','снятие справа'];
 const progs=names.map((n,i)=>({'этап_показа':n,'кратко':n,'имя':String(i),total:i/4}));
 const c={document,progs,progIdx:0,Д:{компактный_выбор_фрагментов:compact},$:()=>row,fmt:t=>String(Math.round(t)),чис:t=>String(t),подписьЗоны:()=>'',selectProg:i=>{c.progIdx=i;c.pressButtons();}};
 vm.createContext(c);vm.runInContext(source,c);c.buildProgButtons();c.pressButtons();return {c,row,progs};
}
test('Компактный выбор сохраняет порядок, возврат к зоне и все фрагменты',()=>{
 const {c,progs}=setup(true);assert.equal(c.группыПоказа.length,5);assert.deepEqual(Array.from(c.группыПоказа.flatMap(g=>g.indices)),[0,1,2,3,4,5]);
 for(let j=0;j<c.группыПоказа.length;j++){
  c.выборУчастка.value=String(j);c.выборУчастка.listeners.change();assert.equal(c.progIdx,c.группыПоказа[j].indices[0]);
  for(const i of c.группыПоказа[j].indices){c.выборФрагмента.value=String(i);c.выборФрагмента.listeners.change();assert.equal(c.progIdx,i);assert.equal(c.выборУчастка.value,String(j));}
 }
 c.progIdx=1;c.pressButtons();assert.equal(c.выборУчастка.value,'0');assert.equal(c.выборФрагмента.value,'1');assert.equal(c.выборФрагмента.options.length,2);assert.equal(progs.length,6);
});
test('Длительность меньше секунды не выдаётся за нулевую',()=>{const {c}=setup(true);assert.equal(c.времяФрагмента(.01),'<1 с');assert.equal(c.времяФрагмента(0),'0');});
test('Старые комплекты продолжают использовать прежние кнопки',()=>{const {c,row}=setup(false);assert.equal(c.группыПоказа,null);assert.equal(row.children.length,6);assert.equal(row.children[0]['aria-pressed'],'true');row.children[4].listeners.click();assert.equal(c.progIdx,4);assert.equal(row.children[4]['aria-pressed'],'true');});

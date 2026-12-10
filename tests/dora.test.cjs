const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
const html=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
const scripts=[...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)].map(m=>m[1]);
assert.ok(scripts.length,'inline script must exist');
for(const script of scripts)new vm.Script(script);
const engine=scripts.find(s=>s.includes('function oneOrMore('));
assert.ok(engine,'production calculation must exist');
const start=engine.indexOf('function oneOrMore(');
const end=engine.indexOf('const put',start);
assert.ok(end>start);
const probability=vm.runInNewContext(engine.slice(start,end)+'\noneOrMore');
function choose(n,k){
  if(k<0||k>n)return 0;
  let x=1;
  for(let i=1;i<=k;i++)x=x*(n-i+1)/i;
  return x;
}
test('production probability matches independent combinations',()=>{
  for(let n=1;n<=50;n++)for(let r=0;r<=n;r++)for(let k=1;k<=Math.min(3,n);k++){
    const expected=1-choose(n-r,k)/choose(n,k);
    assert.ok(Math.abs(probability(n,r,k)-expected)<1e-12,JSON.stringify({n,r,k,expected}));
  }
});
test('default probability and boundary cases',()=>{
  assert.equal((probability(22,10,2)*100).toFixed(1),'71.4');
  assert.equal(probability(8,2,1),0.25);
  assert.equal(probability(3,1,3),1);
  assert.equal(probability(5,0,3),0);
  assert.equal(probability(5,5,3),1);
  assert.ok(Number.isNaN(probability(2,1,3)));
  assert.ok(Number.isNaN(probability(2,3,1)));
});

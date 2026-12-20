import { test } from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { createServer } from './server.mjs';

test('HTTP health, validation, body limit and response request id',async(t)=>{
  const server=createServer();
  server.listen(0,'127.0.0.1');
  await once(server,'listening');
  t.after(()=>new Promise((resolve,reject)=>server.close(e=>e?reject(e):resolve())));
  const url='http://127.0.0.1:'+server.address().port;
  let res=await fetch(url+'/health');
  assert.equal(res.status,200);
  assert.ok(res.headers.get('x-request-id'));
  assert.deepEqual(await res.json(),{status:'up'});
  const post=(body,type='application/json')=>fetch(url+'/orders',{method:'POST',headers:{'content-type':type},body});
  res=await post(JSON.stringify({sku:'A',qty:2}));
  assert.equal(res.status,201); assert.deepEqual(await res.json(),{sku:'A',qty:2});
  for(const [body,type,status] of [['{','application/json',400],['{"sku":"A","qty":0}','application/json',422],['x','text/plain',415],['x'.repeat(5000),'application/json',413]]) {
    res=await post(body,type); assert.equal(res.status,status); await res.json();
  }
  res=await fetch(url+'/missing'); assert.equal(res.status,404); await res.json();
});

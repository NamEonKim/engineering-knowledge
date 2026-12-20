import assert from "node:assert/strict";
class Money {
  #minor;
  constructor(n){if(!Number.isSafeInteger(n)||n<0)throw new TypeError("amount");this.#minor=n;}
  get minor(){return this.#minor;}
}
class ServiceImpl {
  constructor(repo){this.repo=repo;}
  async search(tenant,{page,size,q},signal){
    if(!Number.isSafeInteger(page)||page<0||page>1000||!Number.isSafeInteger(size)||size<1||size>100||typeof q!=="string"||q.length>100)throw new TypeError("query");
    const rows=await this.repo.rows(tenant,signal);
    const totals=new Map();
    for(const {customer,amount} of rows){
      signal?.throwIfAborted();
      if(!customer.includes(q))continue;
      const next=(totals.get(customer)??0)+new Money(amount).minor;
      if(!Number.isSafeInteger(next))throw new RangeError("sum");
      totals.set(customer,next);
    }
    const ordered=Array.from(totals,([customer,amountMinor])=>({customer,amountMinor}));
    ordered.sort((a,b)=>a.customer<b.customer?-1:a.customer>b.customer?1:0);
    const start=page*size;
    return {items:ordered.slice(start,start+size),total:ordered.length};
  }
}
async function controller(service,principal,query,signal){return service.search(principal.tenant,query,signal);}
const repo={async rows(tenant){return tenant==="a"?[{customer:"Kim",amount:100},{customer:"Kim",amount:200}]:[];}};
const result=await controller(new ServiceImpl(repo),{tenant:"a"},{page:0,size:10,q:"Kim"});
assert.deepEqual(result,{items:[{customer:"Kim",amountMinor:300}],total:1});
console.log("Node order layers OK");

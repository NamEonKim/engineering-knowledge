import http from 'node:http';
import { randomUUID } from 'node:crypto';
import { pathToFileURL } from 'node:url';

// Loopback-only, disposable teaching service. No production authentication or database.
export function createServer() {
  return http.createServer((req, res) => {
    const id=randomUUID();
    const reply=(status,data)=>{
      res.writeHead(status,{'content-type':'application/json','x-request-id':id});
      res.end(JSON.stringify(data));
    };
    if(req.method==='GET' && req.url==='/health') return reply(200,{status:'up'});
    if(req.method!=='POST' || req.url!=='/orders') return reply(404,{error:'not found'});
    if(!/^application\/json(?:\s*;|$)/i.test(req.headers['content-type']??'')) {
      req.resume(); return reply(415,{error:'expected JSON'});
    }
    let size=0, rejected=false;
    const chunks=[];
    req.on('data',chunk=>{
      if(rejected) return;
      size+=chunk.length;
      if(size>4096) { rejected=true; reply(413,{error:'too large'}); return; }
      chunks.push(chunk);
    });
    req.on('error',()=>{ if(!res.writableEnded) reply(400,{error:'invalid body'}); });
    req.on('end',()=>{
      if(rejected||res.writableEnded) return;
      let input;
      try { input=JSON.parse(Buffer.concat(chunks).toString('utf8')); }
      catch { return reply(400,{error:'invalid JSON'}); }
      if(!input||typeof input.sku!=='string'||!input.sku.trim()||
          !Number.isSafeInteger(input.qty)||input.qty<=0) return reply(422,{error:'invalid order'});
      reply(201,{sku:input.sku,qty:input.qty});
    });
  });
}

if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href){
  const server=createServer();
  server.listen(3000,'127.0.0.1',()=>console.log('http://127.0.0.1:3000'));
  for(const signal of ['SIGINT','SIGTERM']) process.on(signal,()=>server.close());
}

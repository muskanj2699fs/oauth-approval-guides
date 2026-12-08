// Netlify function: same routes as server.js (local dev keeps node server.js).
// data/guides.json and generate.js are traced by the bundler via require().
const {generate}=require('../../generate');
const guides=()=>require('../../data/guides.json');
const ok=b=>({statusCode:200,headers:{'content-type':'application/json'},body:JSON.stringify(b)});
const err=(c,m)=>({statusCode:c,headers:{'content-type':'application/json'},body:JSON.stringify({error:m})});
exports.handler=async(event)=>{
 const p=(event.path||'').replace(/^\/api/,'')||'/';
 try{
  if(p==='/guides'&&event.httpMethod==='GET')return ok(guides());
  if(p.startsWith('/guides/')&&event.httpMethod==='GET'){const g=guides().find(x=>x.slug===p.split('/').pop());return g?ok(g):err(404,'not found')}
  if(p==='/generate'&&event.httpMethod==='POST'){let query;try{query=JSON.parse(event.body||'{}').query}catch{const e=new Error('Send JSON like {"query":"Figma"}');e.status=400;throw e}return ok(await generate(query))}
  return err(404,'unknown route');
 }catch(e){return err(e.status||500,String(e.message||e))}
};

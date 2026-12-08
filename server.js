// Zero-dependency server. node server.js  (PORT, LLM_BASE_URL, LLM_API_KEY, LLM_MODEL optional)
const http=require('http'),fs=require('fs'),path=require('path');
const {generate}=require('./generate');
const guides=()=>JSON.parse(fs.readFileSync(path.join(__dirname,'data/guides.json')));
const cacheFile=path.join(__dirname,'data/generated.json');
const gen=()=>fs.existsSync(cacheFile)?JSON.parse(fs.readFileSync(cacheFile)):[];
const send=(res,code,body,type='application/json')=>{res.writeHead(code,{'content-type':type});res.end(typeof body==='string'||Buffer.isBuffer(body)?body:JSON.stringify(body))};
http.createServer(async(req,res)=>{
 const u=new URL(req.url,'http://x');
 if(u.pathname==='/api/guides')return send(res,200,[...guides(),...gen()]);
 if(u.pathname.startsWith('/api/guides/')){const g=[...guides(),...gen()].find(x=>x.slug===u.pathname.split('/').pop());return g?send(res,200,g):send(res,404,{error:'not found'})}
 if(u.pathname==='/api/generate'&&req.method==='POST'){
  let b='';req.on('data',d=>b+=d);req.on('end',async()=>{try{
   let query;try{query=JSON.parse(b).query}catch{const e=new Error('Send JSON like {"query":"Figma"}');e.status=400;throw e}
   const g=await generate(query);
   if(g.slug){const all=gen().filter(x=>x.slug!==g.slug);all.push(g);fs.writeFileSync(cacheFile,JSON.stringify(all,null,1))}
   send(res,200,g)}catch(e){send(res,e.status||500,{error:String(e.message||e)})}});return}
 const f=u.pathname==='/'||u.pathname.startsWith('/g/')?'index.html':u.pathname.slice(1);
 const p=path.join(__dirname,'public',path.normalize(f).replace(/^(\.\.[/\\])+/,''));
 if(fs.existsSync(p)&&fs.statSync(p).isFile())return send(res,200,fs.readFileSync(p),p.endsWith('.html')?'text/html':p.endsWith('.js')?'text/javascript':'text/css');
 send(res,404,'not found','text/plain');
}).listen(process.env.PORT||3000,()=>console.log('up'));

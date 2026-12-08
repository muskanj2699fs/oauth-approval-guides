// Live guide generator: LLM-guided discovery of official docs -> fetch-verify every URL -> LLM fills a fixed schema from fetched text only -> validate -> label confidence.
// Honesty rules: cite only pages actually fetched; say "Not found in sources" when evidence is thin; drop to Low confidence.
const SCHEMA_KEYS=['name','difficulty','difficultyScore','summary','time','decision','steps','nuances','agentCan','humanMust','sources','tested','uncertain','confidence'];
const slugify=s=>s.toLowerCase().replace(/^https?:\/\//,'').replace(/^www\./,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const ROOT=s=>s.replace(/\/$/,'');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function chat(base,key,model,messages,json=true,deadline){
 const body={model,messages};if(json)body.response_format={type:'json_object'};
 let lastErr;
 // Netlify sync functions die at 30s; generate() gives us a 26s deadline shared by both calls.
 for(;;){
  const remain=deadline-Date.now();
  if(remain<2500)break;
  try{
   const r=await fetch(ROOT(base)+'/chat/completions',{method:'POST',headers:{'content-type':'application/json',authorization:'Bearer '+key},body:JSON.stringify(body),signal:AbortSignal.timeout(Math.min(12000,remain-800))});
   if(r.ok){const j=await r.json();return j.choices[0].message.content}
   lastErr=new Error('LLM error '+r.status);
   if(![402,408,409,425,429,500,502,503,504].includes(r.status))throw lastErr;
  }catch(e){if(e.name==='AbortError'||/LLM error (402|408|409|425|429|5\d\d)/.test(String(e.message))){lastErr=e}else throw e}
  const wait=Math.min(4000,deadline-Date.now()-2500);
  if(wait<=0)break;
  await sleep(wait);
 }
 const e=new Error(/LLM error (402|408|409|425|429|5\d\d)/.test(String(lastErr&&lastErr.message))?'The free demo model is busy right now (rate limited). Wait a minute and try again.':'The model call failed: '+(lastErr&&lastErr.message));e.status=502;throw e;
}
async function readPage(url){try{const r=await fetch(url,{headers:{'user-agent':'Mozilla/5.0'},signal:AbortSignal.timeout(4000),redirect:'follow'});
 if(!r.ok)return'';const t=await r.text();
 return t.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g,' ').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').slice(0,2500)}catch{return ''}}
// Discovery without a search-engine API: the LLM proposes likely official doc URLs; we fetch each and keep only what actually loads.
async function discover(query,base,key,model,deadline){
 const raw=await chat(base,key,model,[{role:'system',content:'You help find official developer documentation. Return JSON: {"provider": string, "urls": string[]}. Given an app name or website, list up to 6 most likely REAL URLs of the provider\'s official documentation about OAuth app registration, OAuth 2 setup, app review or approval, and developer portal. Prefer developer.*, docs.*, or the provider\'s known docs site. Only official provider domains.'},{role:'user',content:query}],true,deadline);
 let out={provider:'',urls:[]};try{out=JSON.parse(raw)}catch{}
 return {provider:out.provider||query,urls:(out.urls||[]).filter(u=>/^https?:\/\//.test(u)).slice(0,5)};
}
async function generate(query){
 const bad=(m)=>{const e=new Error(m);e.status=400;return e};
 if(!query)throw bad('Enter an app name or website');
 if(query.length>200)throw bad('Keep it under 200 characters');
 const base=process.env.LLM_BASE_URL,key=process.env.LLM_API_KEY,model=process.env.LLM_MODEL||'gpt-4o-mini';
 if(!base||!key)throw new Error('LLM_BASE_URL and LLM_API_KEY are not set, so live generation is disabled. Library guides still work.');
 const deadline=Date.now()+26000;
 const {urls}=await discover(query,base,key,model,deadline);
 const pages=await Promise.all(urls.map(async u=>({url:u,text:await readPage(u)})));
 const usable=pages.filter(d=>d.text.length>300).slice(0,4);
 const system=`You write OAuth app setup guides for developers building AI agents. Use ONLY the provided source text. If the sources do not support a field, say "Not found in sources" and lower confidence. Never invent timelines. Return JSON with keys: ${SCHEMA_KEYS.join(', ')}. time={setup,approval,note}. difficultyScore 1-5. sources=[[title,url]] from provided URLs only. tested must say nothing was tested hands-on. confidence is Low, Medium or High. agentCan/humanMust: what an agent can do vs where a human must take over.`;
 let g;try{g=JSON.parse(await chat(base,key,model,[{role:'system',content:system},{role:'user',content:`App: ${query}\n\nSources fetched and read:\n`+usable.map((d,i)=>`[${i+1}] ${d.url}\n${d.text}`).join('\n\n')}],true,deadline))}catch(pe){if(pe.status)throw pe;const e2=new Error('The model returned an unreadable answer. Try again.');e2.status=502;throw e2}
 // LLMs sometimes return structured items (e.g. {step, title, description}); the UI renders strings only.
 const flat=v=>(Array.isArray(v)?v:[]).map(x=>typeof x==='string'?x:(x&&typeof x==='object'?[x.title,x.name,x.description,x.text,x.step].filter(y=>typeof y==='string').join(': ')||Object.values(x).filter(y=>typeof y!=='object').join(' '):String(x)));
 g.steps=flat(g.steps).map(x=>x.replace(/^\s*\d+[.)]\s+/,''));g.nuances=flat(g.nuances);g.agentCan=flat(g.agentCan);g.humanMust=flat(g.humanMust);g.uncertain=flat(g.uncertain);
 const allowed=new Set(usable.map(d=>d.url));
 g.sources=(g.sources||[]).filter(s=>allowed.has(s[1]));
 for(const k of SCHEMA_KEYS)if(g[k]===undefined)throw new Error('Generator output missing '+k);
 if(usable.length<2||g.sources.length<1)g.confidence='Low';
 g.slug=slugify(query);g.name=g.name||query;g.generated=true;g.generatedAt=new Date().toISOString();
 g.composioManaged='Not checked (live-generated)';g.discoveredFrom=usable.map(d=>d.url);
 return g;
}
module.exports={generate,slugify};

const $=document.getElementById('app'),esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const mem={};
const ul=a=>'<ul>'+(a||[]).map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>';
async function home(){const gs=await (await fetch('/api/guides')).json();
$.innerHTML=`<p>Look up an app, get a guide you can follow and share: how hard the OAuth setup is, how long approval takes, what can block you, and what an agent can do versus what you must do. Every claim carries an evidence label. Not in the library? Generate one live.</p>
<form id=f><input id=q placeholder="App name or website, e.g. Zoom or zoom.us" required><button>Generate guide</button></form><div id=st></div>
<h2>Library</h2><div class=grid>`+gs.map(g=>`<a class=card href=/g/${g.slug}><h3>${esc(g.name)}</h3><span class="badge d${g.difficultyScore}">${esc(g.difficulty)}</span>${g.generated?'<span class=badge>live</span>':''}<p>${esc(g.summary)}</p></a>`).join('')+'</div>';
document.getElementById('f').onsubmit=async e=>{e.preventDefault();const st=document.getElementById('st');st.textContent='Investigating... this can take a minute.';
 const r=await fetch('/api/generate',{method:'POST',body:JSON.stringify({query:document.getElementById('q').value})});const j=await r.json();
 if(!r.ok){st.innerHTML='<p class=err>'+esc(j.error)+'</p>';return}mem[j.slug]=j;history.pushState({},'','/g/'+j.slug);route()}}
async function guide(slug){let g=mem[slug];if(!g){const r=await fetch('/api/guides/'+slug);if(!r.ok){$.innerHTML='<p>Not found. <a href=/>Back</a></p>';return}g=await r.json()}
$.innerHTML=`<p><a href=/>&larr; All guides</a></p><h1>${esc(g.name)} <span class="badge d${g.difficultyScore}">${esc(g.difficulty)}</span></h1>
<p>${esc(g.summary)}</p><p><span class=badge>Confidence: ${esc(g.confidence)}</span><span class=badge>Composio managed app: ${esc(g.composioManaged)}</span></p>
<div class=warn><b>What was tested:</b> ${esc(g.tested)}<br><b>Still uncertain:</b> ${esc(g.uncertain)}</div>
<h2>Time and effort</h2><div class=box><b>Setup:</b> ${esc(g.time.setup)}<br><b>Approval wait:</b> ${esc(g.time.approval)}<br>${esc(g.time.note)}</div>
<h2>Recommended path</h2><p>${esc(g.decision)}</p><h2>Steps</h2><ol>${g.steps.map(s=>'<li>'+esc(s)+'</li>').join('')}</ol>
<h2>Requirements and nuances</h2>${ul(g.nuances)}<h2>Agent vs you</h2><div class=two><div class=box><b>An agent can</b>${ul(g.agentCan)}</div><div class=box><b>You must</b>${ul(g.humanMust)}</div></div>
<h2>Sources</h2><ul>${g.sources.map(s=>`<li><a href="${esc(s[1])}">${esc(s[0])}</a></li>`).join('')}</ul>
<p><button onclick="navigator.clipboard.writeText(location.href)">Copy share link</button></p>`}
function route(){const m=location.pathname.match(/^\/g\/(.+)/);m?guide(m[1]):home()}onpopstate=route;route();

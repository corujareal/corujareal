// Public-only project telemetry; Node.js 22+, no third-party dependencies.
import {readFile,writeFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
function render(d,mobile=false){
  const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&apos;"}[c]));
  const cut=(s,n)=>{const a=Array.from(String(s??""));return a.length>n?a.slice(0,n-1).join("")+"…":a.join("")};
  const fmt=s=>s?String(s).slice(0,16).replace("T"," ")+" UTC":"—";
  const W=mobile?440:880, cw=mobile?408:416, cols=mobile?1:2;
  const cards=[
    ["01 / NEWEST PUBLIC REPOSITORY",d.newest?.name??"None",fmt(d.newest?.date)],
    ["02 / LATEST PUBLISHED RELEASE",d.release?d.release.name+" / "+d.release.tag:"No published releases",d.release?fmt(d.release.date)+(d.release.pre?" / pre-release":""):"Official GitHub releases only"],
    ["03 / LAST PUSH",d.push?.name??"None",fmt(d.push?.date)],
    ["04 / LAST DEFAULT-BRANCH COMMIT",d.commit?d.commit.name+" / "+d.commit.sha.slice(0,7):"None",fmt(d.commit?.date)],
    ["05 / LATEST OPENED PULL REQUEST",d.pr?d.pr.name+" #"+d.pr.number:"None",fmt(d.pr?.date)],
    ["06 / LATEST MERGED PULL REQUEST",d.merged?d.merged.name+" #"+d.merged.number:"None",fmt(d.merged?.date)],
    ["07 / PUBLIC PROJECTS",`${d.projects.length} repos  /  ${d.stars} stars`,`${d.forks} forks  /  ${d.open} open pull requests`],
    ["08 / PROFILE-REPO VIEWS · 30D",d.traffic?.days?`${d.traffic.count} page views`:"Not available",d.traffic?.days?`${d.traffic.days}/30 completed UTC days · not unique`:"Optional traffic token required"]
  ];
  const start=82, bottom=start+Math.ceil(cards.length/cols)*91, listStart=bottom+46, H=listStart+Math.max(1,d.projects.length)* (mobile?54:34)+58;
  const t=(x,y,s,color="#e7d5e0",size=14,extra="")=>`<text x="${x}" y="${y}" fill="${color}" font-size="${size}" ${extra}>${esc(s)}</text>`;
  let parts=[];
  cards.forEach(([label,value,detail],i)=>{const x=16+(i%cols)*(cw+16),y=start+Math.floor(i/cols)*91;parts.push(`<rect x="${x}" y="${y}" width="${cw}" height="80" rx="5" fill="#101019" stroke="#652039"/><path d="M${x+1} ${y+17}v-12h15" fill="none" stroke="#ff3861" stroke-width="2"/>`+t(x+12,y+19,label,"#fa6084",11,'font-weight="bold"')+t(x+12,y+44,cut(value,37),"#f5e9ef",17,'font-weight="bold"')+t(x+12,y+64,cut(detail,52),"#aeb7c9",11));});
  parts.push(t(18,bottom+23,"PUBLIC REPOSITORY SIGNALS // LIVE INVENTORY","#ff6084",13,'font-weight="bold"'));
  if(!d.projects.length)parts.push(t(18,listStart,"No public projects found","#aeb7c9",13));
  d.projects.forEach((p,i)=>{let y=listStart+i*(mobile?54:34);parts.push(`<path d="M18 ${y+11}H${W-18}" stroke="#382034"/>`+t(20,y,cut(p.name,mobile?34:39),"#f5e9ef",14,'font-weight="bold"')+t(mobile?20:360,mobile?y+17:y,`PUSH ${fmt(p.pushed)}  /  ${p.stars}★  /  ${p.open} PR`,"#68dbe4",11));});
  parts.push(t(18,H-28,"SNAPSHOT "+fmt(d.updated)+"  /  PUBLIC ONLY","#aeb7c9",11));
  parts.push(t(18,H-12,"Profile repository excluded from project activity","#aeb7c9",10));
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Public project telemetry"><title>Public project telemetry</title><desc>${esc(cards.map(x=>x.join(": ")).join("; "))}</desc><defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#220a16"/><stop offset=".48" stop-color="#080910"/><stop offset="1" stop-color="#100b18"/></linearGradient><pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" fill="none" stroke="#b92449" stroke-opacity=".16" stroke-width=".65"/></pattern><clipPath id="frame"><rect x="2" y="2" width="${W-4}" height="${H-4}" rx="6"/></clipPath></defs><style>.scan{animation:scan 9s linear infinite}.pulse{animation:pulse 2s ease-in-out infinite}.ecg{stroke-dasharray:110 25;animation:ecg 2s linear infinite}@keyframes scan{from{transform:translateY(-35px)}to{transform:translateY(${H+35}px)}}@keyframes pulse{0%,100%{opacity:.45}50%{opacity:1}}@keyframes ecg{to{stroke-dashoffset:-135}}@media(prefers-reduced-motion:reduce){.scan,.pulse,.ecg{animation:none!important}.scan{display:none}}</style><rect x="1" y="1" width="${W-2}" height="${H-2}" rx="6" fill="url(#bg)" stroke="#82213e"/><rect x="2" y="2" width="${W-4}" height="${H-4}" fill="url(#grid)"/><path d="M8 20V8H25M${W-25} 8H${W-8}V20M8 ${H-20}V${H-8}H25M${W-25} ${H-8}H${W-8}V${H-20}" stroke="#ff3861" stroke-width="2" fill="none"/><g font-family="Consolas, Menlo, Liberation Mono, monospace">${t(18,29,"03.1 // PROJECT TELEMETRY","#ff6084",mobile?19:24,'font-weight="bold"')}${t(18,48,"PUBLIC SIGNALS / AUTOMATED STATUS","#d8a3b8",11)}<circle class="pulse" cx="${W-24}" cy="47" r="4" fill="#54dce5"/><path class="ecg" d="M${W-115} 61h14l4 -5 5 5h11l5 -13 6 22 6 -9h12l4 -4 4 4h16" fill="none" stroke="#fb3c63" stroke-width="1.6"/>${parts.join("")}</g><g clip-path="url(#frame)"><rect class="scan" x="2" y="0" width="${W-4}" height="25" fill="#54dce5" opacity=".035"/></g></svg>\n`;
}
export {render};
const owner='corujareal', profile=owner+'/'+owner, base='https://api.github.com';
const token=process.env.GITHUB_TOKEN;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function api(path, auth=token, allowEmpty=false){
  const headers={Accept:'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28','User-Agent':'corujareal-public-telemetry'};
  if(auth)headers.Authorization='Bearer '+auth;
  for(let i=0;i<3;i++){
    const response=await fetch(base+path,{headers,signal:AbortSignal.timeout(25000),redirect:'error'});
    if(response.ok)return response.json();
    if(allowEmpty&&response.status===409)return [];
    if(i<2&&(response.status===429||response.status>=500)){await sleep(2000*(i+1));continue;}
    throw Error('GitHub API HTTP '+response.status+' for '+path.split('?')[0]);
  }
}
async function pages(path,auth=token){
  const items=[];
  for(let page=1;;page++){
    const part=await api(path+(path.includes('?')?'&':'?')+'per_page=100&page='+page,auth);
    if(!Array.isArray(part))throw Error('Expected a paginated array');
    items.push(...part);
    if(part.length<100)return items;
  }
}
const latest=items=>items.filter(x=>x?.date).sort((a,b)=>b.date.localeCompare(a.date))[0]??null;
const dateKey=x=>x.toISOString().slice(0,10);
const dayAgo=(today,n)=>dateKey(new Date(Date.parse(today+'T00:00:00Z')-n*86400000));
async function traffic(today){
  const file='assets/project-traffic.json';
  let history={};
  try{history=JSON.parse(await readFile(file,'utf8'));}catch(e){if(e.code!=='ENOENT')throw e;}
  const allowed=new Set(Array.from({length:30},(_,i)=>dayAgo(today,i+1)));
  history=Object.fromEntries(Object.entries(history).filter(([day,n])=>allowed.has(day)&&Number.isSafeInteger(n)&&n>=0));
  const secret=process.env.PROFILE_TRAFFIC_TOKEN;
  if(secret){
    try{
      const info=await api('/repos/'+profile,null);
      if(info.private!==false||info.visibility!=='public')throw Error('Profile repository is not public');
      const result=await api('/repos/'+profile+'/traffic/views?per=day',secret);
      if(!Array.isArray(result.views))throw Error('Invalid traffic response');
      const values=Object.fromEntries(result.views.filter(v=>typeof v.timestamp==='string'&&Number.isSafeInteger(v.count)&&v.count>=0).map(v=>[v.timestamp.slice(0,10),v.count]));
      // The 14-day window can include today; keep only 13 completed days.
      for(let n=1;n<=13;n++){const day=dayAgo(today,n);history[day]=values[day]??0;}
    }catch(e){console.warn('Traffic unavailable; retaining previously collected completed days.');}
  }
  history=Object.fromEntries(Object.entries(history).sort());
  await writeFile(file,JSON.stringify(history,null,2)+'\n');
  return {days:Object.keys(history).length,count:Object.values(history).reduce((a,b)=>a+b,0)};
}
async function main(){
  // The inventory request is deliberately anonymous and explicitly public.
  const list=await pages('/users/'+owner+'/repos?type=owner&sort=full_name',null);
  const repos=list.filter(r=>r.private===false&&r.visibility==='public'&&r.owner?.login?.toLowerCase()===owner&&r.name.toLowerCase()!==owner);
  const details=[];
  for(const r of repos){
    // Recheck visibility anonymously before reading any per-repository data.
    let check;
    try{check=await api('/repos/'+encodeURIComponent(owner)+'/'+encodeURIComponent(r.name),null);}
    catch(e){if(String(e.message).includes('HTTP 404'))continue;throw e;}
    if(check.private!==false||check.visibility!=='public')continue;
    const path='/repos/'+encodeURIComponent(owner)+'/'+encodeURIComponent(r.name);
    // Anonymous requests cannot expose a repository switched to private mid-run.
    const releases=await pages(path+'/releases',null);
    const prs=await pages(path+'/pulls?state=all',null);
    const commits=await api(path+'/commits?per_page=1&sha='+encodeURIComponent(check.default_branch),null,true);
    details.push({r:check,releases,prs,commit:commits[0]});
  }
  const updated=new Date().toISOString();
  const projects=details.map(({r,prs})=>({name:r.name,pushed:r.pushed_at,stars:r.stargazers_count,open:prs.filter(p=>p.state==='open').length})).sort((a,b)=>(b.pushed??'').localeCompare(a.pushed??''));
  const data={updated,projects,stars:projects.reduce((a,p)=>a+p.stars,0),forks:details.reduce((a,x)=>a+x.r.forks_count,0),open:projects.reduce((a,p)=>a+p.open,0),
    newest:latest(details.map(({r})=>({name:r.name,date:r.created_at}))),
    push:latest(details.map(({r})=>({name:r.name,date:r.pushed_at}))),
    commit:latest(details.map(({r,commit})=>commit?{name:r.name,date:commit.commit.committer.date,sha:commit.sha}:null)),
    release:latest(details.flatMap(({r,releases})=>releases.filter(x=>!x.draft&&x.published_at).map(x=>({name:r.name,tag:x.tag_name,date:x.published_at,pre:x.prerelease})))),
    pr:latest(details.flatMap(({r,prs})=>prs.map(p=>({name:r.name,number:p.number,date:p.created_at})))),
    merged:latest(details.flatMap(({r,prs})=>prs.filter(p=>p.merged_at).map(p=>({name:r.name,number:p.number,date:p.merged_at})))),
    traffic:await traffic(dateKey(new Date()))
  };
  // Never publish raw API responses, user identities, PR titles or commit messages.
  await writeFile('assets/project-telemetry.svg',render(data));
  await writeFile('assets/project-telemetry-mobile.svg',render(data,true));
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)main().catch(e=>{console.error(e.message);process.exitCode=1;});

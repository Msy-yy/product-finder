const app=document.querySelector('#app');
const languages=['zh','en','de','fr','es','it'];
const locale={zh:'zh-CN',en:'en-US',de:'de-DE',fr:'fr-FR',es:'es-ES',it:'it-IT'};
const names=['简体中文','English','Deutsch','Français','Español','Italiano'];
const categories=['hum','quad','wheel','upper','arm','hand'];
const partTypes=['tool','vision','compute','mount','power','control','service','accessory'];
const uses={demoUse:['demo','customdemo','voice','compete','boxing','battery','stage','entry','headwaist'],researchUse:['research','poc','bimanual','owncompute','dexresearch','compete','perception','compactdev','morecompute'],pocUse:['poc','bimanual','customdemo'],inspectUse:['mapping','gas','broadcast','thermal','remoteview','screenScope'],carryUse:['carry','endurance','mobilearm'],graspUse:['graspvision','sensehand','efftask','gripper','far','near','ir','mobilearm','bench','dexresearch','ownend','bimanual'],dataUse:['teach']};
const icon={search:'<circle cx="10" cy="10" r="6.5"/><path d="m15 15 5 5"/>',arrow:'<path d="M4 12h15m-6-6 6 6-6 6"/>',external:'<path d="M5 18 18 5M7 5h11v11"/>',globe:'<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/>',compare:'<path d="M4 5h6v14H4zM14 5h6v14h-6z"/>',plus:'<path d="M5 12h14M12 5v14"/>',check:'<path d="m4 12 5 5L20 6"/>',back:'<path d="m13 5-7 7 7 7"/>',cube:'<path d="m12 2 9 5v10l-9 5-9-5V7zm-9 5 9 5 9-5m-9 5v10"/>',info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8v.2"/>',x:'<path d="m6 6 12 12m0-12L6 18"/>',tune:'<path d="M4 7h7m4 0h5M4 17h3m4 0h9"/><circle cx="13" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>'};
const I=k=>'<svg aria-hidden="true" viewBox="0 0 24 24">'+(icon[k]||'')+'</svg>';
const e=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const store={get(k,f){try{return JSON.parse(localStorage.getItem('uf2-'+k))??f}catch{return f}},put(k,v){try{localStorage.setItem('uf2-'+k,JSON.stringify(v))}catch{}}};
let data,strings,fmap,items,variantsByFamily,activeViewer=null,seq=0,lang='en',li=1,route={},saved=store.get('compare',{}),homeCat='all',homeQuery='',useId='',familyChoices={},differences=false,scope=store.get('scope','hum'),lastPage='';
if(!saved||typeof saved!=='object'||Array.isArray(saved))saved={};
const t=k=>strings?.[k]?.[li]??k;
const ft=k=>t('f_'+k);
const family=f=>fmap.get(f);
const vals=f=>variantsByFamily.get(f)||[];
const orderedFamilies=()=>{const order=['g1','go2','r1-7a','h2','r1','g1-plus','h2-plus','h2-x','as2','a2','b2','go2-w','as2-w','a2-w','b2-w','r1-a5','r1-a7','r1-a5-d','r1-a7-d','g1-d','h2-a','h2-d','z1','d1','d2','dex5-s'];return order.map(family).filter(Boolean)};
const part=x=>!!x?.id?.startsWith('part-');
const nm=x=>li===0?(x.zh||x.n):x.n;
const value=s=>String(s??'').startsWith('$')?ft(s.slice(1)):String(s??'');
const price=n=>n==null?t('quote'):new Intl.NumberFormat(locale[lang],{style:'currency',currency:'USD',currencyDisplay:'code',maximumFractionDigits:Number.isInteger(n)?0:2}).format(n);
const titleScope=k=>k?.startsWith('part-')?partCat(k.slice(5)):t(k);
const partCat=k=>t('pc_'+k);
const catOf=x=>x.scope;
const elig=k=>k?.startsWith('part-')?data.parts.filter(v=>catOf(v)===k):data.versions.filter(v=>catOf(v)===k);
const validScope=k=>[...categories,...partTypes.map(x=>'part-'+x)].includes(k);
const selected=k=>(Array.isArray(saved[k])?saved[k]:[]).filter(id=>items.has(id)&&catOf(items.get(id))===k);
const goal=x=>part(x)?t('partFit').replace('{h}',family(x.f).name).replace('{k}',partCat(x.cat)):t('g_'+x.goal).replace('{h}',value(x.s.eff)||family(x.f).name);
function href(page,fields={}){const q=new URLSearchParams({lang,page,...fields});return '#'+q.toString()}
const detailURL=x=>href('version',{v:x.id});
const familyURL=f=>href('series',{f});
const photo=(src,alt='',lazy=true)=>'<img '+(lazy?'loading="lazy" ':'')+'decoding="async" src="./assets/img/'+e(src)+'" alt="'+e(alt)+'">';
function readRoute(){
 const p=Object.fromEntries(new URLSearchParams(location.hash.slice(1)));
 const requested=p.lang||store.get('lang',null)||navigator.language?.split('-')[0]||'en';lang=languages.includes(requested)?requested:'en';li=languages.indexOf(lang);document.documentElement.lang=locale[lang];
 if(!p.page&&p.prod){const alias={'g1-hands':'g1','g1-plus-hands':'g1-plus','r1-a':'r1-a7','a2-inspect':'a2','h2-hands':'h2','h2-ad':'h2-d'};p.page='series';p.f=alias[p.prod]||p.prod}
 route={...p,page:p.page||'home'};if(!['home','use','series','version','compare'].includes(route.page))route.page='home';
 if(route.page==='series'&&!family(route.f)||route.page==='version'&&!items.has(route.v))route.page='home';
 if(route.page==='compare'&&validScope(route.c)){scope=route.c;store.put('scope',scope)}
 if(!validScope(scope))scope='hum';
}
function header(){
 const pg=route.page;const nav=(p,k)=>'<a class="'+((pg===p||p==='home'&&['series','version'].includes(pg))?'active':'')+'" href="'+href(p,p==='compare'?{c:scope}:{})+'">'+e(t(k))+(p==='compare'&&selected(scope).length?'<span class="pillnum">'+selected(scope).length+'</span>':'')+'</a>';
 return '<header class="bar"><div class="wrap barin"><a class="brand" href="'+href('home')+'" aria-label="Unitree '+e(t('home'))+'">Unitree<span>Product Finder</span></a><nav aria-label="'+e(t('catalog'))+'">'+nav('home','catalog')+nav('use','use')+nav('compare','saved')+'</nav><label class="langbox">'+I('globe')+'<select id="lang" aria-label="'+e(t('lang'))+'">'+languages.map((l,i)=>'<option value="'+l+'" '+(l===lang?'selected':'')+'>'+names[i]+'</option>').join('')+'</select></label></div></header>'
}
const footer=()=>'<footer class="wrap"><div class="foot"><span>Unitree · Product Finder</span><div class="flex"><span>'+e(t('priceNote'))+'</span><a href="'+href('home')+'">'+e(t('home'))+'</a></div></div></footer>';
const button=(act,label,cls='secondary',extra='')=>'<button type="button" class="'+cls+'" data-act="'+act+'" '+extra+'>'+label+'</button>';
const crumb=(label,url)=>'<div class="crumb"><a href="'+url+'">'+I('back')+e(label)+'</a></div>';
const countText=f=>vals(f.id).length+' '+t('versions');
const fromPrice=f=>{const ns=vals(f.id).map(v=>v.usd).filter(v=>Number.isFinite(v));return ns.length?(lang==='zh'?price(Math.min(...ns))+' 起':t('from')+' '+price(Math.min(...ns))):t('quote')};
function card(f){
 return '<a class="card" href="'+familyURL(f.id)+'"><div class="cardphoto">'+photo(f.pic,f.name)+'</div><div class="cardbody"><span class="kicker">'+e(t(f.cat))+'</span><h3>'+e(f.name)+'</h3><p>'+e(t('s_'+f.id))+'</p><div class="cardfoot"><strong>'+e(fromPrice(f))+'</strong><span>'+e(countText(f))+' ↗</span></div></div></a>'
}
const normal=s=>String(s??'').normalize('NFKD').toLowerCase().replace(/[\s_–—-]+/g,'');
function match(x,q){return normal([x.n,x.zh,x.orderCode,family(x.f).name,part(x)?partCat(x.cat):[x.group,...Object.values(x.s).map(value)].join(' ')].join(' ')).includes(normal(q))}
function resultRow(x){return '<a class="result" href="'+detailURL(x)+'"><div><div class="kicker">'+e(family(x.f).name+' · '+(part(x)?partCat(x.cat):t(family(x.f).cat)))+'</div><strong>'+e(nm(x))+'</strong><small>'+e(goal(x))+'</small><strong class="muted">'+e(price(x.usd))+'</strong></div>'+I('external')+'</a>'}
function searchResults(){
 const q=homeQuery.trim(),families=orderedFamilies().filter(f=>homeCat==='all'||f.cat===homeCat);
 const vs=q?[...data.versions,...data.parts].filter(v=>families.some(f=>f.id===v.f)&&match(v,q)):[];
 const list=q?families.filter(f=>normal(f.name).includes(normal(q))):families;
 const counts=q?list.length+' '+t('series')+' · '+vs.length+' '+t('matches'):list.length+' '+t('series')+' · '+families.reduce((n,f)=>n+vals(f.id).length,0)+' '+t('versions');
 document.querySelector('#hitcount').textContent=counts;
 document.querySelector('#results').innerHTML=(list.length?'<div class="cards">'+list.map(card).join('')+'</div>':'')+(vs.length?'<div class="resultgrid results">'+vs.map(resultRow).join('')+'</div>':'')+(!list.length&&!vs.length?empty():'')
}
function empty(){return '<div class="well empty"><h2>'+e(t('noneFound'))+'</h2><p>'+e(t('nothing'))+'</p>'+button('clear',e(t('clear')))+'</div>'}
function catalog(){
 return '<section class="hero"><div class="hero-copy"><h1>'+e(t('title'))+'</h1><p>'+e(t('subtitle'))+'</p><label class="search">'+I('search')+'<input id="query" type="search" autocomplete="off" value="'+e(homeQuery)+'" placeholder="'+e(t('search'))+'" aria-label="'+e(t('search'))+'"></label><a class="hero-action" href="'+href('use')+'">'+e(t('use'))+I('arrow')+'</a></div><a class="hero-shot" href="'+familyURL('g1-plus')+'" aria-label="G1+">'+photo('hero-g1plus.webp','G1+',false)+'<span class="shot-caption">G1+ <b>'+I('external')+'</b></span></a></section><section class="section"><div class="sectionhead"><h2>'+e(t('catalog'))+'</h2><span class="counts" id="hitcount" aria-live="polite"></span></div><div class="chips" aria-label="'+e(t('filter'))+'">'+['all',...categories].map(k=>button('cat',e(t(k)),'chip '+(homeCat===k?'on':''),'data-k="'+k+'" aria-pressed="'+(homeCat===k)+'"')).join('')+'</div><div id="results"></div></section>'
}
function usePage(){
 const u=route.u&&uses[route.u]?route.u:useId||'researchUse';useId=u;
 const list=data.versions.filter(x=>uses[u].includes(x.goal));
 const allcats=[...new Set(list.map(v=>v.scope))];const c=allcats.includes(route.filter)?route.filter:'all';
 const vs=list.filter(v=>c==='all'||v.scope===c);
 return '<div class="hpage">'+crumb(t('catalog'),href('home'))+'<h1>'+e(t('use'))+'</h1></div><div class="panel detailpad"><h2 class="useintro">'+e(t('applications'))+'</h2><div class="usegrid">'+Object.keys(uses).map(k=>'<a class="chip '+(u===k?'on':'')+'" href="'+href('use',{u:k})+'">'+e(t(k))+'</a>').join('')+'</div></div><section class="section"><div class="sectionhead"><h2>'+e(t('matches'))+'</h2><span class="counts">'+vs.length+' '+e(t('versions'))+'</span></div><div class="chips">'+['all',...allcats].map(k=>'<a class="chip '+(c===k?'on':'')+'" href="'+href('use',{u,filter:k})+'">'+e(t(k))+'</a>').join('')+'</div><div class="resultgrid">'+vs.map(resultRow).join('')+'</div></section>'
}
function saveButton(x){const yes=selected(catOf(x)).includes(x.id);return button('save',I(yes?'check':'plus')+e(t(yes?'added':'add')),'tiny','data-id="'+x.id+'" aria-pressed="'+yes+'"')}
const pref=['eff','tact','wrist','compute','vision','lidar','equipment','bodyDOF','armDOF','handDOF','head','waist','sysDOF','height','platformWeight','weight','dev','mount','payload','armLoad','quantity','armLength','reach','range','endurance','battery','controller'];
const diffControl=()=>'<label class="check"><input type="checkbox" id="diff" '+(differences?'checked':'')+'>'+e(t('showdiff'))+'</label>';
function table(vs,mode){
 if(!vs.length)return '<div class="empty"><p>'+e(t('choose2'))+'</p></div>';
 const isPart=part(vs[0]),cells=[['price',vs.map(x=>price(x.usd))]];
 if(isPart){
  cells.push(['host',vs.map(x=>family(x.f).name)],['partgroup',vs.map(x=>partCat(x.cat))]);
  for(const key of [...new Set(vs.flatMap(x=>Object.keys(x.facts||{})))])cells.push(['pa_'+key,vs.map(x=>key in (x.facts||{})?value(x.facts[key]):t('nodata'))]);
  if(vs.some(x=>x.summary))cells.push(['briefEN',vs.map(x=>x.summary||t('nodata'))]);
 }
 else for(const k of pref){if(vs.some(x=>x.s[k]!=null))cells.push(['f_'+k,vs.map(x=>x.s[k]!=null?value(x.s[k]):t('nodata'))])}
 if(vs.some(x=>x.orderCode))cells.push(['ordercode',vs.map(x=>x.orderCode||t('nodata'))]);
 if(vs.some(x=>x.cond!==undefined))cells.push(['conditions',vs.map(x=>x.cond===undefined?'—':t('term'+x.cond))]);
 const rows=cells.filter(([k,a])=>!differences||vs.length===1||new Set(a).size>1);
 const mobile=window.matchMedia('(max-width:650px)').matches;const side=mobile?100:165,w=mobile?183:228;
 return '<div class="scroll" tabindex="0" aria-label="'+e(t('compare'))+'"><table class="cmptable" style="min-width:'+(side+w*vs.length)+'px"><colgroup><col style="width:'+side+'px">'+vs.map(()=>'<col>').join('')+'</colgroup><thead><tr><th scope="col">'+e(t('fields'))+'</th>'+vs.map(x=>'<th scope="col"><a class="headname" href="'+detailURL(x)+'">'+e(nm(x))+'</a><p>'+e(goal(x))+'</p><div class="flex">'+(mode==='global'?button('save',I('x')+e(t('remove')),'tiny','data-id="'+x.id+'"'):saveButton(x))+'<a class="textbtn" href="'+detailURL(x)+'">'+e(t('open'))+' ↗</a></div></th>').join('')+'</tr></thead><tbody>'+rows.map(([k,a])=>'<tr class="'+(k==='price'?'price':'')+'"><th scope="row">'+e(t(k))+'</th>'+a.map(y=>'<td>'+e(y)+'</td>').join('')+'</tr>').join('')+(!rows.length?'<tr><td colspan="'+(vs.length+1)+'">'+e(t('noDiff'))+'</td></tr>':'')+'</tbody></table></div>'
}
function familySelection(f){
 const all=vals(f.id);if(familyChoices[f.id])return familyChoices[f.id].map(id=>items.get(id)).filter(Boolean);
 if(all.length<=4)return all;
 // Compare representative base tiers on first visit. The picker includes every version.
 const typical={'g1':['G1 Basic','G1 Edu Standard','G1 Edu Plus'],'g1-plus':['G1+ basic','G1+ Edu Standard','G1+ Edu Plus'],'go2':['Go2 Air','Go2 Pro','Go2 Edu Standard'],'r1':['R1 AIR','R1 Basic','R1 Edu Smart']};
 if(typical[f.id])return typical[f.id].map(n=>all.find(v=>v.n===n)).filter(Boolean);
 const tier=[...new Set(all.map(x=>x.group))];const choices=tier.map(k=>all.find(x=>x.group===k)).slice(0,3);
 for(const x of all){if(choices.length>=3)break;if(!choices.includes(x))choices.push(x)}return choices
}
function modelCompareHead(){return '<span class="hint">'+e(t('tablescroll'))+'</span>'}
function seriesPage(){
 const f=family(route.f),vs=familySelection(f),all=vals(f.id),ps=data.parts.filter(x=>x.f===f.id);
 return '<div class="hpage">'+crumb(t('catalog'),href('home'))+'<div class="titleline"><div><div class="kicker">'+e(t(f.cat))+'</div><h1>'+e(f.name)+'</h1><p>'+e(t('s_'+f.id))+' · '+e(countText(f))+'</p></div><a class="secondary" href="'+href('compare',{c:f.cat})+'">'+I('compare')+e(t('cross'))+'</a></div></div><div class="comparedata"><section class="panel"><div class="panelhead"><h2>'+e(t('same'))+'</h2><div class="flex">'+diffControl()+button('pick',I('tune')+e(t('arrange'))+' ('+vs.length+'/'+all.length+')')+'</div></div>'+table(vs,'series')+'</section><div class="sectionhead"><h2>'+e(t('list'))+'</h2><span class="counts">'+e(countText(f))+'</span></div><div class="resultgrid">'+all.map(resultRow).join('')+'</div>'+partSection(ps)+'</div>'
}
function partSection(ps,open=false){if(!ps.length)return '';return '<div class="panel smallgap"><details class="fold" '+(open?'open':'')+'><summary>'+e(t('parts'))+' ('+ps.length+')</summary><ul class="partrows">'+ps.map(x=>'<li><div><a href="'+detailURL(x)+'">'+e(nm(x))+'</a><small>'+e(partCat(x.cat))+'</small></div><span class="price">'+e(price(x.usd))+'</span></li>').join('')+'</ul></details></div>'}
function comparePage(){
 const options=elig(scope),ids=selected(scope),vs=ids.map(id=>items.get(id));const select=options.filter(x=>!ids.includes(x.id));
 return '<div class="hpage">'+crumb(t('catalog'),href('home'))+'<h1>'+e(t('compare'))+'</h1><p>'+e(t('chooseCat'))+'</p></div><section class="comparedata"><div class="panel"><div class="panelhead"><label class="flex"><strong>'+e(t('filter'))+'</strong><select class="select" id="scope"><optgroup label="'+e(t('catalog'))+'">'+categories.map(k=>scopeOpt(k)).join('')+'</optgroup><optgroup label="'+e(t('parts'))+'">'+partTypes.map(k=>scopeOpt('part-'+k)).join('')+'</optgroup></select></label>'+diffControl()+'</div><div class="selector"><label for="addv">'+e(t('choose1'))+'</label><select id="addv" class="select"><option value="">'+e(t('pick'))+'</option>'+orderedFamilies().map(f=>{const xs=select.filter(x=>x.f===f.id);return xs.length?'<optgroup label="'+e(f.name)+'">'+xs.map(x=>'<option value="'+x.id+'">'+e(nm(x))+'</option>').join('')+'</optgroup>':''}).join('')+'</select><span class="hint">'+e(t('selected'))+' '+vs.length+'</span></div>'+(vs.length===1?'<p class="hold hint">'+e(t('choose2'))+'</p>':'')+table(vs,'global')+'</div></section>'
}
function scopeOpt(k){return '<option value="'+k+'" '+(k===scope?'selected':'')+'>'+e(titleScope(k))+'</option>'}
const fact=(k,v)=>'<div class="fact"><dt>'+e(k)+'</dt><dd>'+e(v)+'</dd></div>';
function resourcePanel(f,v){
 let resources=[...f.resources];if(v.model)resources.push(['sdk','3D · '+v.n,v.model==='r17aleft'||v.model==='r17a'?'https://github.com/unitreerobotics/r1-7a_sdk':v.model==='r17adex1'?'https://github.com/unitreerobotics/unitree_robotskills':'https://github.com/unitreerobotics/unitree_ros/tree/master/robots']);
 const groups=['official','manual','sdk','case','video'];return '<section class="panel smallgap"><div class="panelhead"><h2>'+e(t('resources'))+'</h2></div><p class="hold hint">'+e(t('sourcesale'))+' · '+e(f.name)+'</p>'+groups.map(k=>{const rs=resources.filter(r=>r[0]===k);return rs.length?'<details class="fold" '+(k==='official'?'open':'')+'><summary>'+e(t(k))+' ('+rs.length+')</summary><div class="reslist">'+rs.map(x=>'<a target="_blank" rel="noopener noreferrer" href="'+e(x[2])+'">'+e(x[1]||f.name+' · '+t('official'))+' ↗</a>').join('')+'</div></details>':''}).join('')+'</section>'
}
function detailPage(){
 const v=items.get(route.v),f=family(v.f),isP=part(v),ps=data.parts.filter(x=>x.f===v.f),facts=isP?[fact(t('host'),f.name),fact(t('partgroup'),partCat(v.cat)),...Object.entries(v.facts||{}).map(([k,a])=>fact(t('pa_'+k),value(a)))]:pref.filter(k=>v.s[k]!=null).map(k=>fact(ft(k),value(v.s[k])));facts.push(fact(t('ordercode'),v.orderCode||t('nodata')));
 const hasModel=!!v.model;const base=!isP&&(v.base?[v.base]:[]);const img=v.img||null;
 const visual='<div class="panel"><div id="modelstage">'+(img?'<div class="visual">'+photo(img,isP?nm(v):f.name,false)+'<span class="caption">'+e(t(isP?'accessoryPhoto':'productPhoto'))+'</span></div>':'')+'</div><div class="model-info"><div><strong>'+e(t(hasModel?'view3d':'pending'))+'</strong><p>'+e(hasModel?(v.side==='right'&&!v.leftmodel?t('right'):t('modelScope')):t('pendingNote'))+'</p></div>'+(hasModel?button('view',I('cube')+e(t('load3d')),'primary','data-model="'+v.model+'"'):'')+'</div>'+(v.leftmodel?'<div class="hold flex">'+button('view',e(t('left')),'tiny','data-model="'+v.leftmodel+'"')+button('view',e(t('right')),'tiny','data-model="'+v.model+'"')+'</div>':'')+'</div>';
 return '<div class="hpage">'+crumb(f.name,familyURL(f.id))+'<div class="titleline"><div><div class="kicker">'+e(isP?partCat(v.cat):t(f.cat))+'</div><h1>'+e(nm(v))+'</h1><p>'+e(goal(v))+'</p></div><div class="flex">'+saveButton(v)+'<a class="secondary" href="'+href('compare',{c:catOf(v)})+'">'+I('compare')+e(t('saved'))+'</a></div></div></div><div class="detailgrid">'+visual+'<section class="panel detailpad"><div class="sectionhead"><h2>'+e(t('details'))+'</h2><strong>'+e(price(v.usd))+'</strong></div><div class="hint">'+e(t('priceNote'))+'</div><dl class="factgrid">'+facts.join('')+'</dl>'+(v.cond!==undefined?'<p class="pagehint"><strong>'+e(t('conditions'))+'</strong> · '+e(t('term'+v.cond))+'</p>':'')+(isP&&v.summary?'<details class="well"><summary>'+e(t('briefEN'))+'</summary><p>'+e(v.summary)+'</p></details>':'')+'</section></div>'+(base?.length?'<details class="well"><summary><strong>'+e(t('baseRef'))+'</strong></summary><p class="pagehint">'+e(t('baseNote'))+'</p><div class="flex">'+base.map(m=>button('viewbase',I('cube')+e(m==='a2w'?'A2-W':m.replace('-Smart',' · L2').replace('-Ultimate',' · MID360')),'secondary','data-model="'+m+'"')).join('')+'</div><div id="basestage"></div></details>':'')+(!isP&&['hum','hand','arm','upper'].includes(f.cat)?'<div class="mountnote">'+I('info')+e(t('mountNote'))+'</div>':'')+resourcePanel(f,v)+(!isP?partSection(ps):'')+'<div class="pageend"></div>'
}
function render(options={}){
 if(!options.noStop){seq++;activeViewer?.();activeViewer=null}
 readRoute();document.title=(route.page==='series'?family(route.f).name:route.page==='version'?nm(items.get(route.v)):t(route.page==='compare'?'compare':route.page==='use'?'use':'title'))+' · Unitree';
 let html=route.page==='home'?catalog():route.page==='use'?usePage():route.page==='series'?seriesPage():route.page==='compare'?comparePage():detailPage();
 app.innerHTML=header()+'<main class="wrap">'+html+'</main>'+footer();if(route.page==='home')searchResults()
}
function persist(k,ids){saved[k]=[...new Set(ids)];store.put('compare',saved);scope=k;store.put('scope',k)}
function toggle(id){const x=items.get(id);if(!x)return;const k=catOf(x),a=selected(k);persist(k,a.includes(id)?a.filter(i=>i!==id):a.concat(id));render()}
function picker(){
 const f=family(route.f),all=vals(f.id),current=familySelection(f).map(v=>v.id),dlg=document.createElement('dialog');dlg.className='dialog';dlg.setAttribute('aria-label',t('arrange'));
 dlg.innerHTML='<div class="dialoginner"><div class="sectionhead"><h2>'+e(t('arrange'))+'</h2>'+button('close',I('x'),'tiny','aria-label="'+e(t('close'))+'"')+'</div><div class="picklist">'+all.map(x=>'<label><input value="'+x.id+'" type="checkbox" '+(current.includes(x.id)?'checked':'')+'>'+e(nm(x))+'</label>').join('')+'</div></div><footer>'+button('allpick',e(t('allVersions')))+button('apply',e(t('apply')),'primary')+'</footer>';
 document.body.append(dlg);dlg.addEventListener('close',()=>dlg.remove());dlg.addEventListener('change',()=>dlg.querySelector('[data-act=apply]').disabled=!dlg.querySelector('input:checked'));dlg.addEventListener('click',ev=>{const a=ev.target.closest('[data-act]')?.dataset.act;if(a==='close')dlg.close();if(a==='allpick'){dlg.querySelectorAll('input').forEach(i=>i.checked=true);dlg.querySelector('[data-act=apply]').disabled=false}if(a==='apply'){familyChoices[f.id]=Array.from(dlg.querySelectorAll('input:checked'),x=>x.value);dlg.close();render()}});dlg.showModal()
}
async function showModel(id,base){
 const stage=document.getElementById(base?'basestage':'modelstage');if(!stage)return;
 if(activeViewer){activeViewer();activeViewer=null}const current=++seq;stage.innerHTML='<div class="viewer" tabindex="0" aria-label="'+e(t('view3d'))+'"><div class="empty">'+e(t('loading'))+'</div></div>';
 try{const m=await import('./viewer.js');if(current!==seq)return;const el=stage.querySelector('.viewer');const clean=await m.display(el,id,()=>current===seq);
 if(current!==seq){clean?.dispose();return}activeViewer=clean.dispose;const controls=document.createElement('div');controls.className='vcontrol';controls.innerHTML='<span class="hint">'+e(t('orbit'))+'</span>'+button('reset',e(t('reset')),'tiny');controls.querySelector('button').onclick=clean.reset;stage.append(controls)}catch(err){if(current===seq)stage.innerHTML='<p class="well">'+e(t('failed3d'))+'</p>';console.warn('3D:',err.message)}
}
app.addEventListener('click',ev=>{const el=ev.target.closest('[data-act]');if(!el)return;const a=el.dataset.act;
 if(a==='cat'){homeCat=el.dataset.k;render()}else if(a==='clear'){homeCat='all';homeQuery='';render()}else if(a==='pick')picker();else if(a==='save')toggle(el.dataset.id);else if(a==='view'||a==='viewbase')showModel(el.dataset.model,a==='viewbase')
});
app.addEventListener('input',ev=>{if(ev.target.id==='query'){homeQuery=ev.target.value;searchResults()}});
app.addEventListener('change',ev=>{const el=ev.target;if(el.id==='lang'){store.put('lang',el.value);const q=new URLSearchParams(location.hash.slice(1));q.set('lang',el.value);if(!q.has('page')&&!q.has('prod'))q.set('page','home');location.hash=q.toString()}if(el.id==='diff'){differences=el.checked;render()}if(el.id==='scope')location.hash=href('compare',{c:el.value});if(el.id==='addv'&&el.value)toggle(el.value)});
window.addEventListener('hashchange',()=>{if(!data)return;const old=route.page+':'+(route.v||route.f||'');render();if(old!==route.page+':'+(route.v||route.f||''))window.scrollTo(0,0)});
try{
 const load=async url=>{const r=await fetch(url);if(!r.ok)throw new Error(r.status);return r.json()};
 [data,strings]=await Promise.all([load('./assets/catalog.json'),load('./assets/strings.json')]);
 fmap=new Map(data.families.map(f=>[f.id,f]));items=new Map([...data.versions,...data.parts].map(v=>[v.id,v]));variantsByFamily=new Map(data.families.map(f=>[f.id,data.versions.filter(v=>v.f===f.id)]));render()
}catch(err){app.innerHTML='<div class="well">'+e(t('catalogError')==='catalogError'?'目录加载失败，请刷新重试。 Catalog unavailable. Reload to retry.':t('catalogError'))+'</div>';console.error(err)}


const registry = {
  a5:    {label:"A₅", file:"data/a5.js"},
  a2xa2: {label:"A₂ ⊗ A₂", file:"data/a2xa2.js"},
  a2xa3: {label:"A₂ ⊗ A₃", file:"data/a2xa3.js"},
  a2xa4: {label:"A₂ ⊗ A₄", file:"data/a2xa4.js"},
  a2xa5: {label:"A₂ ⊗ A₅", file:"data/a2xa5.js"}
};

const params = new URLSearchParams(location.search);
const key = registry[params.get("quiver")] ? params.get("quiver") : "a5";
let config, simples, defaults, selected, activeView;

function loadScript(src){
  return new Promise((resolve,reject)=>{
    const s=document.createElement("script");
    s.src=src; s.onload=resolve; s.onerror=reject;
    document.head.appendChild(s);
  });
}

function makeNav(){
  const nav=document.getElementById("topnav");
  nav.innerHTML="";
  for(const [k,v] of Object.entries(registry)){
    const a=document.createElement("a");
    a.href=`viewer.html?quiver=${k}`;
    a.textContent=v.label;
    if(k===key) a.className="current";
    nav.appendChild(a);
  }
}

function renderControls(){
  const c=document.getElementById("controls");
  c.innerHTML="";
  simples.forEach((s,i)=>{
    const row=document.createElement("div");
    row.className="simple-row";
    row.innerHTML=`
      <b>S<sub>${s.name}</sub></b>
      <input type="number" step="0.05" data-i="${i}" data-k="re" value="${s.re.toFixed(2)}">
      <input type="number" step="0.05" min="0.01" data-i="${i}" data-k="im" value="${s.im.toFixed(2)}">
    `;
    c.appendChild(row);
  });
  c.querySelectorAll("input").forEach(inp=>{
    inp.addEventListener("input",e=>{
      const i=+e.target.dataset.i, k=e.target.dataset.k;
      simples[i][k]=+e.target.value;
      renderMain();
    });
  });
}

function dimText(d){
  if(config.dimensionFormatter) return config.dimensionFormatter(d);
  return `(${d.join(",")})`;
}

function renderDetails(){
  const obj=config.objects.find(o=>o.id===selected) || config.objects[0];
  if(!obj) return;
  const st=Stability.evaluate(obj,simples,config.properSubdims);
  let html=`
    ${obj.label?`<div class="kv"><b>Object</b> ${obj.label}</div>`:""}
    <div class="kv"><b>dim X</b> ${dimText(obj.d)}</div>
    <div class="kv"><b>Z(X)</b> ${Stability.fmt(st.z.re)} + ${Stability.fmt(st.z.im)} i</div>
    <div class="kv"><b>phase</b> ${Stability.fmt(st.p)}</div>
    <div class="kv"><b>Status</b> ${st.status}</div>
  `;
  if(config.supportText) html += `<pre class="support">${config.supportText(obj.d)}</pre>`;
  if(st.destabilizing.length){
    html += `<div class="kv"><b>Destabilizing</b></div><ul class="sublist">`;
    for(const b of st.destabilizing.slice(0,24)){
      html += `<li>${dimText(b.d)} : φ=${Stability.fmt(b.p)}</li>`;
    }
    if(st.destabilizing.length>24) html += `<li>… ${st.destabilizing.length-24} more</li>`;
    html += `</ul>`;
  }
  if(st.equal.length){
    html += `<div class="kv"><b>Equal phase</b></div><ul class="sublist">`;
    for(const b of st.equal.slice(0,24)){
      html += `<li>${dimText(b.d)} : φ=${Stability.fmt(b.p)}</li>`;
    }
    html += `</ul>`;
  }
  html += `<div class="kv"><b>Proper subobjects</b> ${config.properSubdims(obj).length}</div>`;
  document.getElementById("details").innerHTML=html;
}

function renderAR(){
  const box=document.getElementById("mainView");
  const radius=27, padding=18;
  const minX=Math.min(...config.objects.map(v=>v.x))-radius-padding;
  const maxX=Math.max(...config.objects.map(v=>v.x))+radius+padding;
  const minY=Math.min(...config.objects.map(v=>v.y))-radius-padding;
  const maxY=Math.max(...config.objects.map(v=>v.y))+radius+padding;
  const viewBox=config.objects.every(v=>Number.isFinite(v.x)&&Number.isFinite(v.y))
    ? `${minX} ${minY} ${maxX-minX} ${maxY-minY}`
    : config.viewBox || "30 30 940 520";
  box.innerHTML=`<svg id="svg" viewBox="${viewBox}"></svg>`;
  const svg=document.getElementById("svg");
  svg.innerHTML=`
    <defs>
      <marker id="arrow" markerWidth="8" markerHeight="8" refX="7" refY="3.5"
              orient="auto" markerUnits="strokeWidth">
        <path d="M0,0 L0,7 L7,3.5 z" fill="#777"></path>
      </marker>
    </defs>`;

  const byId=Object.fromEntries(config.objects.map(v=>[v.id,v]));
  function edgePath(a,b){
    const A=byId[a],B=byId[b], dx=B.x-A.x,dy=B.y-A.y;
    const len=Math.hypot(dx,dy), r=28;
    return `M ${A.x+dx/len*r} ${A.y+dy/len*r} L ${B.x-dx/len*r} ${B.y-dy/len*r}`;
  }
  for(const [a,b] of config.edges){
    const path=document.createElementNS("http://www.w3.org/2000/svg","path");
    path.setAttribute("d",edgePath(a,b));
    path.setAttribute("class","edge");
    path.setAttribute("marker-end","url(#arrow)");
    svg.appendChild(path);
  }

  const showPhase=document.getElementById("showPhase").checked;
  for(const v of config.objects){
    const st=Stability.evaluate(v,simples,config.properSubdims);
    const g=document.createElementNS("http://www.w3.org/2000/svg","g");
    g.setAttribute("class",`node ${st.status.replaceAll(" ","-")} ${selected===v.id?"selected":""}`);
    g.setAttribute("transform",`translate(${v.x},${v.y})`);
    g.addEventListener("click",()=>{selected=v.id;renderMain();});

    const circle=document.createElementNS("http://www.w3.org/2000/svg","circle");
    circle.setAttribute("r","27");
    circle.setAttribute("fill",Stability.phaseColor(st.p));
    g.appendChild(circle);

    const t1=document.createElementNS("http://www.w3.org/2000/svg","text");
    t1.setAttribute("class","dim");
    t1.setAttribute("y",showPhase?"-2":"4");
    t1.textContent=v.nodeLabel || v.id;
    g.appendChild(t1);

    if(showPhase){
      const t2=document.createElementNS("http://www.w3.org/2000/svg","text");
      t2.setAttribute("class","phase");
      t2.setAttribute("y","13");
      t2.textContent=`φ=${Stability.fmt(st.p)}`;
      g.appendChild(t2);
    }
    svg.appendChild(g);
  }
}

function renderCards(){
  const box=document.getElementById("mainView");
  const statusF=document.getElementById("statusFilter")?.value || "all";
  const sizeF=document.getElementById("sizeFilter")?.value || "all";
  const showPhase=document.getElementById("showPhase").checked;
  box.innerHTML=`<div class="small" id="countLabel"></div><div id="cards" class="cards"></div>`;
  const cards=document.getElementById("cards");
  let shown=0;
  for(const obj of config.objects){
    const st=Stability.evaluate(obj,simples,config.properSubdims);
    if(statusF!=="all"&&st.status!==statusF) continue;
    if(sizeF!=="all"&&obj.size!==+sizeF) continue;
    shown++;
    const el=document.createElement("div");
    el.className=`card ${st.status.replaceAll(" ","-")} ${selected===obj.id?"selected":""}`;
    el.style.background=Stability.phaseColorLight(st.p);
    el.innerHTML=`
      <div class="support">${config.supportText(obj.d)}</div>
      ${showPhase?`<div class="phase-card">φ=${Stability.fmt(st.p)}</div>`:""}`;
    el.addEventListener("click",()=>{selected=obj.id;renderMain();});
    cards.appendChild(el);
  }
  document.getElementById("countLabel").textContent=`${shown} / ${config.objects.length} interval modules`;
}

function renderFilters(){
  const f=document.getElementById("filters");
  f.innerHTML="";
  if(activeView!=="cards") return;

  const status=document.createElement("select");
  status.id="statusFilter";
  status.innerHTML=`
    <option value="all">All statuses</option>
    <option value="stable">Stable</option>
    <option value="strictly semistable">Strictly semistable</option>
    <option value="unstable">Unstable</option>`;
  status.addEventListener("change",renderMain);
  f.appendChild(status);

  const size=document.createElement("select");
  size.id="sizeFilter";
  size.innerHTML=`<option value="all">All support sizes</option>`;
  for(let k=1;k<=config.maxSupport;k++){
    const o=document.createElement("option");
    o.value=String(k); o.textContent=`Support size ${k}`;
    size.appendChild(o);
  }
  size.addEventListener("change",renderMain);
  f.appendChild(size);
}

function renderTabs(){
  const tabs=document.getElementById("viewTabs");
  tabs.innerHTML="";
  if(!config.tabs) return;
  for(const tab of config.tabs){
    const button=document.createElement("button");
    button.type="button";
    button.textContent=tab.label;
    button.className=activeView===tab.id?"active":"";
    button.setAttribute("role","tab");
    button.setAttribute("aria-selected",String(activeView===tab.id));
    button.addEventListener("click",()=>{
      activeView=tab.id;
      document.getElementById("mainTitle").textContent=tab.title || config.mainTitle;
      renderTabs();
      renderFilters();
      renderMain();
    });
    tabs.appendChild(button);
  }
}

function renderMain(){
  if(activeView==="ar") renderAR();
  else renderCards();
  renderDetails();
}

async function init(){
  makeNav();
  await loadScript(registry[key].file);
  config=window.QUIVER_DATA;
  activeView=config.mode;
  simples=config.simples.map(s=>({...s}));
  defaults=simples.map(s=>[s.re,s.im]);
  selected=config.defaultSelected || config.objects[0]?.id;

  document.title=`${config.title} — Stability prototype`;
  document.getElementById("pageTitle").textContent=config.title;
  document.getElementById("pageSubtitle").textContent=config.subtitle;
  document.getElementById("mainTitle").textContent=config.mainTitle;
  document.getElementById("underlyingQuiver").textContent=config.underlyingQuiver;
  document.getElementById("note").innerHTML=config.note;

  renderControls();
  renderTabs();
  renderFilters();
  renderMain();

  document.getElementById("showPhase").addEventListener("change",renderMain);
  document.getElementById("randomBtn").addEventListener("click",()=>{
    simples.forEach(s=>{
      s.re=Math.round((Math.random()*3-1.5)*100)/100;
      s.im=Math.round((0.25+Math.random()*1.5)*100)/100;
    });
    renderControls(); renderMain();
  });
  document.getElementById("resetBtn").addEventListener("click",()=>{
    defaults.forEach((a,i)=>{simples[i].re=a[0];simples[i].im=a[1];});
    renderControls(); renderMain();
  });
}
init();

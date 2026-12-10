/* ===== core: data access, formatting, state, controls, tables ===== */
const REGK=["Pakistan","Punjab","Sindh","KPK","Balochistan","Islamabad"];
const RN=["Pakistan","Punjab","Sindh","Khyber Pakhtunkhwa","Balochistan","Islamabad (ICT)"];
const RS=["Pakistan","Punjab","Sindh","KP","Balochistan","Islamabad"];
const PCOL=["#01411c","#11823b","#d4a72c","#2e86ab","#d1603d","#7b5ea7"];   // index = region
const PROV=[1,2,3,4,5];
const ROWS=DATA.rows, VARS=DATA.vars, PCI=DATA.pci, ST=DATA.stats;
const RI={}, VI={};
ROWS.forEach((r,i)=>RI[r.c]=i);
VARS.forEach((v,i)=>VI[v.k]=i);
const KIDS={}; ROWS.forEach((r,i)=>{(KIDS[r.p]=KIDS[r.p]||[]).push(i)});
const CACHE={};
const colOf=(reg,k)=>DATA.vals[REGK[reg]][VI[k]];
const G=(reg,k,i)=>{const v=DATA.vals[REGK[reg]][VI[k]][i];return v==null?null:v};
const N=v=>v==null||isNaN(v)?0:v;
const nz=(a,b)=>b?a/b:null;               // safe ratio

const fI=d3.format(",.0f"), f1=d3.format(",.1f"), f2=d3.format(",.2f"), f3=d3.format(".3f");
const fP=v=>v==null||!isFinite(v)?"–":d3.format(",.1%")(v);
const fN=v=>v==null||!isFinite(v)?"–":fI(v);
const fD=v=>v==null||!isFinite(v)?"–":f1(v);
const fB=v=>v==null||!isFinite(v)?"–":f1(v/1e6);   // Rs '000 -> Rs billion
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const trunc=(s,n)=>s.length>n?s.slice(0,n-1)+"…":s;
const title=s=>{if(!s)return s;const keep=/^(n\.e\.c\.|ICT|PCI|HS|ISIC)$/i;return s.toLowerCase().replace(/(^|[\s\/\(&-])([a-z])/g,(m,a,b)=>a+b.toUpperCase()).replace(/N\.e\.c\./g,"n.e.c.").replace(/ And /g," and ").replace(/ Of /g," of ")};
const nameOf=i=>{const r=ROWS[i];return r.l===2?title(r.n):r.n};
const lvName=l=>({0:"Total",2:"Division (2-digit)",3:"Group (3-digit)",4:"Class (4-digit)",5:"Sub-class (5-digit)"})[l];

/* metrics catalogue (var key, label, unit kind) */
const METRICS=[
 {id:"est",k:"T02_1",label:"Establishments",u:"No."},
 {id:"emp",k:"T02_5",label:"Persons engaged",u:"No."},
 {id:"ecost",k:"T02_6",label:"Employment cost",u:"Rs '000"},
 {id:"vop",k:"T02_8",label:"Value of production (producer price)",u:"Rs '000"},
 {id:"ic",k:"T02_7",label:"Industrial cost (inputs)",u:"Rs '000"},
 {id:"cva",k:"T02_10",label:"Census value added (factor cost)",u:"Rs '000"},
 {id:"gdp",k:"T02_11",label:"Contribution to GDP (market prices)",u:"Rs '000"},
 {id:"fa",k:"T02_2",label:"Fixed assets (end of year)",u:"Rs '000"},
 {id:"gfcf",k:"T02_3",label:"Gross fixed capital formation",u:"Rs '000"},
 {id:"rm",k:"T05_3",label:"Raw materials purchased",u:"Rs '000"},
 {id:"energy",k:"T14_7",label:"Energy & water cost",u:"Rs '000"},
 {id:"fem",k:"T03A_4",label:"Female employees",u:"No."},
 {id:"tax",k:"T12_2",label:"Net indirect taxes",u:"Rs '000"},
 {id:"int",k:"T15_3",label:"Interest paid",u:"Rs '000"},
 {id:"stock",k:"T13_3",label:"Closing stocks",u:"Rs '000"}
];
const MET=Object.fromEntries(METRICS.map(m=>[m.id,m]));
const mv=(m,reg,i)=>G(reg,MET[m].k,i);

/* ---------- state ---------- */
const state={page:"overview",level:2,sel:[],region:0,metric:"vop",flow:"prod",cplx:{w:"vop",mode:"trade",heat:"mix",cls:"2100"},ovMetric:"vop",ovNorm:false,shMetric:"vop",tblSort:{}};
const PAGES=[]; let curDataset=null;
const selCode=()=>state.sel.length?state.sel[state.sel.length-1]:"C";
const selDepth=()=>{const c=selCode();return c==="C"?0:c.length};
const effLevel=()=>Math.max(state.level,selDepth());
const selIdx=()=>RI[selCode()];
function scopeIdx(level){
  const lv=level||effLevel(), p=selCode(), out=[];
  for(let i=0;i<ROWS.length;i++){const r=ROWS[i];if(r.l===lv&&(p==="C"||r.c.startsWith(p)))out.push(i)}
  return out;
}
function scopeLabel(){const c=selCode();return c==="C"?"All manufacturing":c+" · "+nameOf(RI[c])}

/* ---------- tooltip ---------- */
const tip=d3.select("#tip");
function showTip(ev,html){tip.html(html).style("opacity",1);moveTip(ev)}
function moveTip(ev){const w=tip.node().offsetWidth,h=tip.node().offsetHeight;let x=ev.clientX+14,y=ev.clientY+14;
  if(x+w>innerWidth-8)x=ev.clientX-w-14;if(y+h>innerHeight-8)y=ev.clientY-h-14;tip.style("left",x+"px").style("top",y+"px")}
function hideTip(){tip.style("opacity",0)}

/* ---------- CSV ---------- */
function toCSV(cols,rows){
  const q=v=>{if(v==null)return"";const s=String(v);return /[",\n]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s};
  return [cols.map(c=>q(c.h)).join(",")].concat(rows.map(r=>cols.map(c=>{const v=c.v(r);return q(typeof v==="number"&&isFinite(v)?(c.raw?c.raw(v):+v.toFixed(6)):v)}).join(","))).join("\r\n");
}
function download(name,cols,rows){
  const blob=new Blob(["﻿"+toCSV(cols,rows)],{type:"text/csv;charset=utf-8"});
  const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();
  setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500);
}
const stamp=()=>`${selCode()==="C"?"all":selCode()}_L${effLevel()}`;

/* ---------- sortable table ---------- */
let tblSeq=0;
function dataTable(host,cols,rows,opt){
  opt=opt||{}; const id="t"+(++tblSeq); const csvName=opt.csv||"cmi_table";
  const wrap=host.append("div");
  const head=wrap.append("div").style("display","flex").style("gap","10px").style("align-items","center").style("margin-bottom","8px").style("flex-wrap","wrap");
  head.append("span").attr("class","note").text(`${fI(rows.length)} rows · click a column header to sort`);
  head.append("span").attr("class","spacer");
  const sb=head.append("input").attr("class","search").attr("placeholder","Filter rows…").attr("aria-label","Filter rows");
  head.append("button").attr("class","btn").html('<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12m0 0 4-4m-4 4-4-4M4 20h16"/></svg>CSV').on("click",()=>download(csvName+"_"+stamp()+".csv",cols,cur()));
  const box=wrap.append("div").attr("class","tbl-wrap");
  let sort=opt.sort||null, dir=opt.dir||-1, q="";
  const cur=()=>{let r=rows.filter(x=>!q||cols.some(c=>typeof c.v(x)==="string"&&c.v(x).toLowerCase().includes(q)));
    if(sort!=null){const c=cols[sort];r=r.slice().sort((a,b)=>{const x=c.v(a),y=c.v(b);if(x==null&&y==null)return 0;if(x==null)return 1;if(y==null)return -1;return (typeof x==="string"?x.localeCompare(y):x-y)*dir})}return r};
  function draw(){
    const r=cur(); const shown=r.slice(0,600);
    let h="<table class='t'><thead><tr>"+cols.map((c,i)=>`<th class="${c.num?"num":""}" data-i="${i}" title="${esc(c.tt||c.h)}">${esc(c.h)}${sort===i?(dir<0?" ▼":" ▲"):""}</th>`).join("")+"</tr></thead><tbody>";
    shown.forEach(x=>{h+="<tr>"+cols.map(c=>{const v=c.v(x);const s=c.html?c.html(v,x):(v==null?"–":(typeof v==="number"?(c.f?c.f(v):fN(v)):esc(v)));return `<td class="${c.num?"num":""} ${c.cls||""}">${s}</td>`}).join("")+"</tr>"});
    h+="</tbody></table>"+(r.length>600?`<div class="note" style="padding:8px">Showing first 600 of ${fI(r.length)} rows – use the filter, or download the CSV for all rows.</div>`:"");
    if(!r.length)h="<div class='empty'>No rows match.</div>";
    box.html(h);
    box.selectAll("th").on("click",function(){const i=+this.dataset.i;if(sort===i)dir=-dir;else{sort=i;dir=cols[i].num?-1:1}draw()});
  }
  sb.on("input",function(){q=this.value.trim().toLowerCase();draw()});
  draw(); return {rows:()=>cur()};
}
const codeCol=()=>({h:"Code",v:r=>ROWS[r].c,cls:""});
const nameCol=()=>({h:"Industry",v:r=>nameOf(r),cls:"nm"});
const levelCol=()=>({h:"Level",v:r=>lvName(ROWS[r].l)});

/* ---------- controls ---------- */
function renderNav(){
  const icons={
    overview:'<path d="M3 13h7V3H3zM14 21h7V11h-7zM3 21h7v-6H3zM14 3v5h7V3z"/>',
    shares:'<path d="M21 12a9 9 0 1 1-9-9v9z"/><path d="M15 3.5A9 9 0 0 1 20.5 9H15z"/>',
    flows:'<path d="M3 6c6 0 6 6 12 6h6M3 18c6 0 6-6 12-6"/><path d="m18 9 3 3-3 3"/>',
    insights:'<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.8.8 1 1.5 1 2.5h6c0-1 .2-1.7 1-2.5A6 6 0 0 0 12 3z"/>',
    complexity:'<path d="M12 3 3 8l9 5 9-5zM3 13l9 5 9-5M3 17.5l9 5 9-5" />'
  };
  d3.select("#nav").selectAll("button").data(PAGES).join("button")
   .attr("class",d=>d.id===state.page?"on":"").attr("aria-current",d=>d.id===state.page?"page":null)
   .html(d=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${icons[d.id]}</svg><span>${d.nav}<small>${d.tag}</small></span>`)
   .on("click",(e,d)=>go(d.id));
}
function kidsOf(code){const p=code==="C"?"C":code;return (KIDS[p]||[]).filter(i=>ROWS[i].l>selDepthOf(code)&&ROWS[i].c!==code)}
const selDepthOf=c=>c==="C"?0:c.length;
function renderCascade(){
  const host=d3.select("#cascade"); host.html("");
  let parent="C";
  for(let d=0;d<5;d++){
    const kids=(KIDS[parent]||[]).filter(i=>ROWS[i].c!==parent);
    if(!kids.length)break;
    const cur=state.sel[d]||"";
    const s=host.append("select").attr("aria-label",["Division (2-digit)","Group (3-digit)","Class (4-digit)","Sub-class (5-digit)"][d]);
    s.append("option").attr("value","").text(d===0?"All sectors (2-digit divisions)":`All in ${parent} · ${trunc(nameOf(RI[parent]),22)}`);
    kids.forEach(i=>s.append("option").attr("value",ROWS[i].c).property("selected",ROWS[i].c===cur).text(`${ROWS[i].c} · ${nameOf(i)}`));
    s.on("change",function(){state.sel=state.sel.slice(0,d);if(this.value)state.sel.push(this.value);const dp=selDepth();if(dp){const hk=(KIDS[selCode()]||[]).some(i=>ROWS[i].c!==selCode());state.level=Math.max(state.level,hk?dp+1:dp)}refresh()});
    if(!cur)break; parent=cur;
  }
}
function renderLevels(){
  const dep=selDepth();
  d3.selectAll("#lvl button").attr("class",function(){return +this.dataset.l===state.level?"on":""})
    .attr("disabled",function(){return +this.dataset.l<dep?true:null})
    .attr("aria-pressed",function(){return +this.dataset.l===state.level})
    .attr("title",function(){return +this.dataset.l<dep?"Not available: a deeper sector is selected":null});
  d3.select("#crumb").text(selCode()==="C"?"Scope: all manufacturing":`Scope: ${selCode()} – ${trunc(nameOf(selIdx()),40)} · showing ${lvName(effLevel()).toLowerCase()}`);
}
function go(id){state.page=id;location.hash=id;refresh(true)}
function refresh(scroll){
  const p=PAGES.find(x=>x.id===state.page)||PAGES[0];
  renderNav();renderLevels();renderCascade();
  d3.select("#ptitle").text(p.title);d3.select("#psub").text(p.sub);
  const rb=d3.select("#regionBox");rb.style("display",p.region?"flex":"none");
  d3.select("#regionSel").selectAll("option").data(RN.map((n,i)=>[i,n]).filter(x=>p.region==="all"||x[0]>=0)).join("option").attr("value",d=>d[0]).property("selected",d=>d[0]===state.region).text(d=>d[1]);
  curDataset=null; hideTip();
  const v=d3.select("#view"); v.html(""); p.render(v);
  if(scroll)window.scrollTo({top:0});
}
function initControls(){
  d3.selectAll("#lvl button").on("click",function(){const l=+this.dataset.l;if(l<selDepth())return;state.level=l;refresh()});
  d3.select("#regionSel").on("change",function(){state.region=+this.value;refresh()});
  d3.select("#dl").on("click",()=>{if(curDataset)download(curDataset.name+"_"+stamp()+".csv",curDataset.cols,curDataset.rows)});
  let t;addEventListener("resize",()=>{clearTimeout(t);t=setTimeout(()=>{const y=scrollY;refresh();scrollTo(0,y)},180)});
  addEventListener("hashchange",()=>{const h=location.hash.slice(1);if(h&&h!==state.page&&PAGES.some(p=>p.id===h)){state.page=h;refresh(true)}});
}
const setDataset=(name,cols,rows)=>{curDataset={name,cols,rows}};

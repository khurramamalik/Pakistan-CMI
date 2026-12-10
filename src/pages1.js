/* ===== pages: overview + provincial shares ===== */
const provVals=(m,i)=>PROV.map(r=>N(mv(m,r,i)));
const provSeries=PROV.map(r=>({name:RN[r],color:PCOL[r]}));
function metricSelect(host,cur,onchange,label){
  const w=host.append("div").style("display","flex").style("align-items","center").style("gap","8px");
  w.append("span").attr("class","lbl").text(label||"Measure");
  const s=w.append("select").attr("aria-label","Measure");
  METRICS.forEach(m=>s.append("option").attr("value",m.id).property("selected",m.id===cur).text(m.label+(m.u==="No."?"":" (Rs '000)")));
  s.on("change",function(){onchange(this.value)});return w;
}
function card(host,t,desc,cls){const c=host.append("section").attr("class","card "+(cls||""));if(t){const h=c.append("div").attr("class","card-h");const d=h.append("div");d.append("h3").text(t);if(desc)d.append("p").attr("class","desc").style("margin-bottom","0").text(desc);return {c,h}}return {c}}
function topCats(idxs,m,n,withOthers){
  const arr=idxs.map(i=>({i,tot:N(mv(m,0,i))||d3.sum(provVals(m,i))})).sort((a,b)=>b.tot-a.tot);
  const top=arr.slice(0,n); const rest=arr.slice(n);
  const out=top.map(d=>({label:ROWS[d.i].c+" · "+nameOf(d.i),i:d.i,vals:provVals(m,d.i)}));
  if(withOthers&&rest.length)out.push({label:`Other ${rest.length} sectors`,i:-1,vals:PROV.map((_,k)=>d3.sum(rest,d=>provVals(m,d.i)[k]))});
  return out;
}

PAGES.push({id:"overview",nav:"Overview",tag:"Industrial landscape",title:"Industrial Landscape",sub:"Who produces, employs and invests – and how the provinces share it",
render(v){
  const sc=scopeIdx(), si=selIdx();
  const hero=v.append("div").attr("class","hero");
  hero.append("h2").text(selCode()==="C"?"Pakistan's manufacturing sector at a glance":`${nameOf(si)} – sector snapshot`);
  hero.append("p").text(`Census of Manufacturing Industries 2015-16 · ${scopeLabel()} · ${sc.length} ${lvName(effLevel()).toLowerCase()} industries in view. Switch the aggregation level or drill into a sector with the controls above; every chart and table below follows your selection.`);
  /* KPIs */
  const K=[["est","Establishments","No. of units","green"],["emp","Persons engaged","average daily","green"],["vop","Value of production","Rs '000","gold"],["cva","Census value added (factor cost)","Rs '000","gold"],["fa","Fixed assets","Rs '000, year-end",""],["gfcf","Gross fixed capital formation","Rs '000",""],["ecost","Employment cost","Rs '000",""],["gdp","Contribution to GDP (market)","Rs '000",""]];
  const kp=v.append("div").attr("class","kpis");
  K.forEach(k=>{const d=kp.append("div").attr("class","kpi "+k[3]);d.append("div").attr("class","k").text(k[1]);d.append("div").attr("class","v").text(fN(mv(k[0],0,si)));d.append("div").attr("class","u").text(k[2])});
  /* donuts */
  const dm=[["est","Establishments"],["emp","Persons engaged"],["vop","Value of production"],["cva","Value added (factor cost)"],["fa","Fixed assets"],["ecost","Employment cost"],["gfcf","Fixed capital formation"],["energy","Energy & water cost"]];
  const dc=card(v,"Provincial shares by category","Each donut splits the selected scope between the four provinces and Islamabad (ICT). Hover for exact values.");
  const dg=dc.c.append("div").attr("class","grid g4");
  dm.forEach(([m,t])=>{const h=dg.append("div");const vals=PROV.map(r=>N(mv(m,r,si)));
    donut(h,PROV.map((r,k)=>({label:RS[r],value:vals[k],color:PCOL[r]})),{title:t,unit:MET[m].u==="No."?"No.":"Rs '000",size:170,center:fN(d3.sum(vals))})});
  /* stacked + sector composition */
  const row=v.append("div").attr("class","grid g-a");
  const a=card(row,"Sector ranking by province","Top sectors of the current aggregation level, stacked by province.");
  const ctl=a.h.append("div").style("display","flex").style("gap","10px").style("align-items","center").style("flex-wrap","wrap");
  metricSelect(ctl,state.ovMetric,x=>{state.ovMetric=x;refresh()});
  const tg=ctl.append("label").style("display","flex").style("gap","6px").style("align-items","center").style("cursor","pointer");
  tg.append("input").attr("type","checkbox").property("checked",state.ovNorm).on("change",function(){state.ovNorm=this.checked;refresh()});tg.append("span").text("100% view");
  legendRow(a.c,provSeries);
  const m=state.ovMetric, cats=topCats(sc,m,state.ovNorm?18:16,true);
  hstack(a.c.append("div"),cats,provSeries,{norm:state.ovNorm,div:MET[m].u==="No."?1:1e6,unit:MET[m].u==="No."?"No.":"Rs billion",rawUnit:MET[m].u==="No."?"":"Rs '000",aria:"Stacked bar of sectors by province",bh:26});
  const b=card(row,"Sector composition","Share of each sector in the selected measure (Pakistan).");
  const tot=d3.sum(sc,i=>N(mv(m,0,i))); const top=sc.map(i=>({i,v:N(mv(m,0,i))})).sort((x,y)=>y.v-x.v);
  const items=top.slice(0,8).map((d,k)=>({label:trunc(nameOf(d.i),26),value:d.v,color:PALETTE[k]}));
  if(top.length>8)items.push({label:`Other ${top.length-8} sectors`,value:d3.sum(top.slice(8),d=>d.v),color:"#c9d6cd"});
  donut(b.c.append("div"),items,{unit:MET[m].u==="No."?"No.":"Rs '000",size:210,center:fN(tot)});
  /* table */
  const t=card(v,`All ${lvName(effLevel()).toLowerCase()} industries`,"Pakistan totals with the production of each province. Numbers in Rs '000 unless stated.");
  const cols=[codeCol(),nameCol(),
    {h:"Establishments",v:r=>mv("est",0,r),num:1},{h:"Persons engaged",v:r=>mv("emp",0,r),num:1},{h:"Employment cost",v:r=>mv("ecost",0,r),num:1},
    {h:"Value of production",v:r=>mv("vop",0,r),num:1},{h:"Value added (factor cost)",v:r=>mv("cva",0,r),num:1},{h:"Fixed assets",v:r=>mv("fa",0,r),num:1},{h:"Fixed capital formation",v:r=>mv("gfcf",0,r),num:1},
    ...PROV.map(r=>({h:`Production – ${RS[r]}`,v:i=>mv("vop",r,i),num:1})),
    {h:"Leading province (production)",v:i=>{const a=provVals("vop",i);return d3.max(a)>0?RS[PROV[a.indexOf(d3.max(a))]]:null}}];
  dataTable(t.c,cols,sc,{csv:"cmi_overview",sort:5});
  setDataset("cmi_overview",cols,sc);
}});

PAGES.push({id:"shares",nav:"Provincial Shares",tag:"Who holds what",title:"Provincial Shares & Specialisation",sub:"How the five regions divide each sector – and where each one specialises",
render(v){
  const sc=scopeIdx(), si=selIdx(), m=state.shMetric, M=MET[m], unit=M.u==="No."?"No.":"Rs '000";
  const top=card(v,"Choose a measure","The whole page recalculates for the selected measure and sector scope.");
  metricSelect(top.h,m,x=>{state.shMetric=x;refresh()});
  /* province tiles */
  const tv=PROV.map(r=>N(mv(m,r,si))), tt=d3.sum(tv), ranks=d3.rank?null:null;
  const sorted=tv.map((x,k)=>[x,k]).sort((a,b)=>b[0]-a[0]).map(x=>x[1]);
  const tiles=v.append("div").attr("class","kpis");
  PROV.forEach((r,k)=>{const d=tiles.append("div").attr("class","kpi").style("border-top","3px solid "+PCOL[r]);d.append("div").attr("class","k").text(RN[r]);
    d.append("div").attr("class","v").text(fP(tt?tv[k]/tt:null));d.append("div").attr("class","u").text(`${fN(tv[k])} ${unit} · rank #${sorted.indexOf(k)+1}`);
    d.append("div").attr("class","bar-mini").style("margin-top","8px").append("i").style("width",(tt?tv[k]/tt*100:0)+"%").style("background",PCOL[r])});
  /* 100% stacked + donut */
  const row=v.append("div").attr("class","grid g-a");
  const a=card(row,`${M.label}: provincial split by sector`,"Each bar sums to 100%; sectors are ordered by their size at national level.");
  legendRow(a.c,provSeries);
  hstack(a.c.append("div"),topCats(sc,m,20,false),provSeries,{norm:true,aria:"100 percent stacked bar by province",bh:25,rawUnit:M.u==="No."?"":"Rs '000"});
  const b=card(row,"Provincial split of the selection",scopeLabel());
  donut(b.c.append("div"),PROV.map((r,k)=>({label:RN[r],value:tv[k],color:PCOL[r]})),{unit,size:220,center:fN(tt)});
  /* sector mix inside each province */
  const mix=card(v,"Sector mix inside each province","Top six sectors of each region (share of that region's total for the selected measure).");
  const mg=mix.c.append("div").attr("class","grid g3");
  PROV.forEach(r=>{const arr=sc.map(i=>({i,v:N(mv(m,r,i))})).sort((x,y)=>y.v-x.v);const tot=d3.sum(arr,d=>d.v);
    const it=arr.slice(0,6).map((d,k)=>({label:trunc(nameOf(d.i),24),value:d.v,color:PALETTE[k]}));
    if(arr.length>6)it.push({label:`Other ${arr.length-6}`,value:d3.sum(arr.slice(6),d=>d.v),color:"#c9d6cd"});
    donut(mg.append("div"),it,{title:RN[r],unit,size:170,center:fN(tot)})});
  /* LQ heatmap */
  const hm=card(v,"Specialisation heatmap (location quotient)","LQ = a sector's share in the region ÷ its share nationally. Green = region over-specialised (>1), orange = under-represented (<1).");
  const pt=PROV.map(r=>d3.sum(sc,i=>N(mv(m,r,i)))), nt=d3.sum(pt);
  const hs=topCats(sc,m,18,false);
  let h="<div class='tbl-wrap'><table class='t heat'><thead><tr><th>Sector</th>"+PROV.map(r=>`<th class="num">${RS[r]}</th>`).join("")+"</tr></thead><tbody>";
  const lqOf=(i,k)=>{const nat=d3.sum(PROV,r=>N(mv(m,r,i)))/nt;return nat&&pt[k]?(N(mv(m,PROV[k],i))/pt[k])/nat:null};
  hs.forEach(c=>{h+=`<tr><td class="nm">${esc(trunc(c.label,46))}</td>`+PROV.map((r,k)=>{const q=lqOf(c.i,k);const bg=q==null?"#fff":divScale.domain([-1.6,0,1.6])(Math.max(-1.6,Math.min(1.6,Math.log2(Math.max(q,.0001)))));
    return `<td class="h" style="background:${bg};color:${q==null?"#999":textOn(bg)}" title="LQ ${q==null?"n/a":f2(q)}">${q==null?"–":f2(q)}</td>`}).join("")+"</tr>"});
  hm.c.append("div").html(h+"</tbody></table></div>");
  /* table */
  const t=card(v,`${M.label} by ${lvName(effLevel()).toLowerCase()} and province`,"Values and shares for every sector in scope.");
  const cols=[codeCol(),nameCol(),{h:"Pakistan",v:i=>mv(m,0,i),num:1},
    ...PROV.map(r=>({h:RS[r],v:i=>mv(m,r,i),num:1})),
    ...PROV.map((r,k)=>({h:`${RS[r]} share`,v:i=>{const s=d3.sum(PROV,x=>N(mv(m,x,i)));return s?N(mv(m,r,i))/s:null},num:1,f:fP,raw:v=>+v.toFixed(6)})),
    ...PROV.map((r,k)=>({h:`${RS[r]} LQ`,v:i=>lqOf(i,k),num:1,f:f2}))];
  dataTable(t.c,cols,sc,{csv:"cmi_provincial_shares_"+m,sort:2});
  setDataset("cmi_provincial_shares_"+m,cols,sc);
}});

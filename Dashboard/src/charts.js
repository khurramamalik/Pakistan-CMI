/* ===== charts (d3) ===== */
const PALETTE=["#01411c","#11823b","#4fb97c","#c9a227","#2e86ab","#d1603d","#7b5ea7","#8fa89a","#e0b0c0","#5c7a6a","#a3c97b","#d98c3a"];
const widthOf=el=>Math.max(260,(el.node().clientWidth||600));

function donut(host,items,o){
  o=o||{}; const tot=d3.sum(items,d=>d.value)||0;
  const wrap=host.append("div").attr("class","donut-wrap");
  if(o.title)wrap.append("div").attr("class","donut-t").text(o.title);
  const S=o.size||190, svg=wrap.append("svg").attr("viewBox",`0 0 ${S} ${S}`).attr("width",S).attr("height",S).attr("role","img").attr("aria-label",(o.title||"Donut")+" shares");
  const g=svg.append("g").attr("transform",`translate(${S/2},${S/2})`);
  const arc=d3.arc().innerRadius(S*.31).outerRadius(S*.48).cornerRadius(3).padAngle(.012);
  const pie=d3.pie().sort(null).value(d=>Math.max(0,d.value));
  g.selectAll("path").data(pie(items.filter(d=>d.value>0))).join("path").attr("d",arc).attr("fill",d=>d.data.color)
    .on("mousemove",(e,d)=>showTip(e,`<b>${esc(d.data.label)}</b><br>${fN(d.data.value)} ${o.unit||""}<br>${fP(d.data.value/tot)} of total`)).on("mouseleave",hideTip);
  g.append("text").attr("text-anchor","middle").attr("y",-2).style("font-weight",800).style("font-size","14px").style("fill","#013d1e").text(o.center!=null?o.center:fN(tot));
  g.append("text").attr("text-anchor","middle").attr("y",14).style("font-size","10.5px").style("fill","#7c9183").text(o.unit||"");
  if(o.legend!==false){
    const lg=wrap.append("div").attr("class","legend");
    items.forEach(d=>{const r=lg.append("div");r.append("i").style("background",d.color);r.append("span").attr("class","n").text(d.label);r.append("span").attr("class","p").text(fP(tot?d.value/tot:null));r.append("span").attr("class","a").text(fN(d.value))});
  }
  return wrap;
}

/* horizontal stacked bars. cats:[{label,vals:[...]}], series:[{name,color}] */
function hstack(host,cats,series,o){
  o=o||{}; const W=widthOf(host), m={t:8,r:18,b:34,l:Math.min(250,W*.34)}, bh=o.bh||24;
  const H=m.t+m.b+cats.length*bh;
  const svg=host.append("svg").attr("width",W).attr("height",H).attr("role","img").attr("aria-label",o.aria||"Stacked bar chart");
  const rows=cats.map(c=>{const tot=d3.sum(c.vals);let acc=0;return {c,tot,seg:c.vals.map((v,i)=>{const a=o.norm?(tot?acc/tot:0):acc;acc+=v;const b=o.norm?(tot?acc/tot:0):acc;return {v,a,b,i,share:tot?v/tot:0}})}});
  const mx=o.norm?1:d3.max(rows,r=>r.tot)||1;
  const x=d3.scaleLinear([0,mx],[m.l,W-m.r]).nice(); const y=d3.scaleBand(cats.map((_,i)=>i),[m.t,H-m.b]).padding(.22);
  const ax=svg.append("g").attr("class","ax gridl").attr("transform",`translate(0,${H-m.b})`).call(d3.axisBottom(x).ticks(W<500?4:7).tickSize(-(H-m.t-m.b)).tickFormat(o.norm?d3.format(".0%"):(v=>fI(v/(o.div||1)))));
  ax.select(".domain").remove();
  svg.append("text").attr("x",W-m.r).attr("y",H-4).attr("text-anchor","end").style("font-size","11px").style("fill","#7c9183").text(o.norm?"share of total":o.unit||"");
  const g=svg.append("g");
  rows.forEach((r,ri)=>{
    const gr=g.append("g").attr("transform",`translate(0,${y(ri)})`);
    gr.append("text").attr("class","lab").attr("x",m.l-8).attr("y",y.bandwidth()/2).attr("dy","0.33em").attr("text-anchor","end").text(trunc(r.c.label,Math.floor(m.l/6.3)));
    gr.selectAll("rect").data(r.seg).join("rect").attr("x",d=>x(d.a)).attr("width",d=>Math.max(0,x(d.b)-x(d.a))).attr("height",y.bandwidth()).attr("rx",3).attr("fill",d=>series[d.i].color)
      .on("mousemove",(e,d)=>showTip(e,`<b>${esc(r.c.label)}</b><br>${esc(series[d.i].name)}: ${fN(d.v)} ${o.rawUnit||""}<br>${fP(d.share)} of sector · sector total ${fN(r.tot)}`)).on("mouseleave",hideTip);
  });
  return svg;
}
function legendRow(host,series){
  const d=host.append("div").style("display","flex").style("gap","14px").style("flex-wrap","wrap").style("margin","0 0 6px 0");
  series.forEach(s=>{const i=d.append("span").style("display","inline-flex").style("align-items","center").style("gap","6px").style("font-size","12px").style("color","#46604f");
    i.append("i").style("width","11px").style("height","11px").style("border-radius","3px").style("background",s.color);i.append("span").text(s.name)});
}

/* single-series horizontal bars. items:[{label,value,color?,sub?}] */
function hbars(host,items,o){
  o=o||{}; const W=widthOf(host), m={t:6,r:60,b:26,l:Math.min(270,W*.4)}, bh=o.bh||24, H=m.t+m.b+items.length*bh;
  const svg=host.append("svg").attr("width",W).attr("height",H).attr("role","img").attr("aria-label",o.aria||"Bar chart");
  const lo=Math.min(0,d3.min(items,d=>d.value)||0), hi=Math.max(0,d3.max(items,d=>d.value)||1);
  const x=d3.scaleLinear([lo,hi],[m.l,W-m.r]).nice(), y=d3.scaleBand(items.map((_,i)=>i),[m.t,H-m.b]).padding(.22);
  const ax=svg.append("g").attr("class","ax gridl").attr("transform",`translate(0,${H-m.b})`).call(d3.axisBottom(x).ticks(W<500?4:6).tickSize(-(H-m.t-m.b)).tickFormat(o.tf||(v=>fI(v))));ax.select(".domain").remove();
  const fmt=o.vf||fN;
  items.forEach((d,i)=>{
    const g=svg.append("g").attr("transform",`translate(0,${y(i)})`);
    g.append("text").attr("class","lab").attr("x",m.l-8).attr("y",y.bandwidth()/2).attr("dy","0.33em").attr("text-anchor","end").text(trunc(d.label,Math.floor(m.l/6.2)));
    g.append("rect").attr("x",Math.min(x(0),x(d.value))).attr("width",Math.abs(x(d.value)-x(0))).attr("height",y.bandwidth()).attr("rx",3).attr("fill",d.color||"#11823b")
      .on("mousemove",e=>showTip(e,`<b>${esc(d.label)}</b><br>${fmt(d.value)} ${o.unit||""}${d.sub?"<br>"+d.sub:""}`)).on("mouseleave",hideTip);
    g.append("text").attr("class","lab").attr("x",d.value>=0?x(d.value)+5:x(d.value)-5).attr("text-anchor",d.value>=0?"start":"end").attr("y",y.bandwidth()/2).attr("dy","0.33em").style("font-weight",600).text(fmt(d.value));
  });
  svg.append("line").attr("x1",x(0)).attr("x2",x(0)).attr("y1",m.t).attr("y2",H-m.b).attr("stroke","#9db5a6");
  return svg;
}

/* bubble / scatter. pts:[{x,y,r,color,label,tt}] */
function scatter(host,pts,o){
  const W=widthOf(host),H=o.h||420,m={t:14,r:20,b:46,l:64};
  const svg=host.append("svg").attr("width",W).attr("height",H).attr("role","img").attr("aria-label",o.aria||"Scatter plot");
  const xs=pts.map(p=>p.x),ys=pts.map(p=>p.y);
  const x=(o.xlog?d3.scaleLog():d3.scaleLinear()).domain(o.xd||d3.extent(xs)).range([m.l,W-m.r]);if(!o.xlog)x.nice();
  const y=(o.ylog?d3.scaleLog():d3.scaleLinear()).domain(o.yd||d3.extent(ys)).range([H-m.b,m.t]);if(!o.ylog)y.nice();
  const r=d3.scaleSqrt([0,d3.max(pts,p=>p.r)||1],[3,o.rmax||24]);
  const tickf=o.xf||(v=>fI(v));
  svg.append("g").attr("class","ax gridl").attr("transform",`translate(0,${H-m.b})`).call(d3.axisBottom(x).ticks(7,o.xlog?",.0f":undefined).tickSize(-(H-m.t-m.b)).tickFormat(o.xlog?d3.format(",.0f"):tickf)).select(".domain").remove();
  svg.append("g").attr("class","ax gridl").attr("transform",`translate(${m.l},0)`).call(d3.axisLeft(y).ticks(6,o.ylog?",.0f":undefined).tickSize(-(W-m.l-m.r)).tickFormat(o.ylog?d3.format(",.0f"):(o.yf||(v=>fI(v))))).select(".domain").remove();
  svg.append("text").attr("x",(m.l+W-m.r)/2).attr("y",H-8).attr("text-anchor","middle").style("font-size","12px").style("fill","#46604f").text(o.xl);
  svg.append("text").attr("transform","rotate(-90)").attr("x",-(m.t+H-m.b)/2).attr("y",14).attr("text-anchor","middle").style("font-size","12px").style("fill","#46604f").text(o.yl);
  if(o.vline!=null&&x(o.vline)>m.l&&x(o.vline)<W-m.r)svg.append("line").attr("x1",x(o.vline)).attr("x2",x(o.vline)).attr("y1",m.t).attr("y2",H-m.b).attr("stroke","#c9a227").attr("stroke-dasharray","5 4");
  if(o.hline!=null)svg.append("line").attr("x1",m.l).attr("x2",W-m.r).attr("y1",y(o.hline)).attr("y2",y(o.hline)).attr("stroke","#c9a227").attr("stroke-dasharray","5 4");
  svg.append("g").selectAll("circle").data(pts.slice().sort((a,b)=>b.r-a.r)).join("circle").attr("cx",d=>x(d.x)).attr("cy",d=>y(d.y)).attr("r",d=>r(d.r)).attr("fill",d=>d.color).attr("fill-opacity",.62).attr("stroke",d=>d.color).attr("stroke-width",1.2)
    .on("mousemove",(e,d)=>showTip(e,d.tt)).on("mouseleave",hideTip);
  if(o.labels){const top=pts.slice().sort((a,b)=>b.r-a.r).slice(0,o.labels);svg.append("g").selectAll("text").data(top).join("text").attr("x",d=>x(d.x)).attr("y",d=>y(d.y)-r(d.r)-3).attr("text-anchor","middle").style("font-size","10.5px").style("fill","#0f2418").style("paint-order","stroke").style("stroke","#fff").style("stroke-width",3).text(d=>trunc(d.label,22))}
  return svg;
}

/* sankey. spec:{nodes:[{id,cat}],links:[{s,t,v}],total,unit,div,dec} */
const SKCOL={in:"#11823b",mid:"#01411c",out:"#c9a227",neg:"#d1603d",lab:"#2e86ab",tax:"#7b5ea7"};
function sankey(host,spec,o){
  o=o||{}; const links=spec.links.filter(l=>l.v>0&&isFinite(l.v));
  if(!links.length){host.append("div").attr("class","empty").text("No data reported for this selection.");return}
  const ids=[...new Set(links.flatMap(l=>[l.s,l.t]))];
  const cat=Object.fromEntries(spec.nodes.map(n=>[n.id,n.cat]));
  const W=widthOf(host),H=Math.max(o.h||380,ids.length*26);
  const svg=host.append("svg").attr("class","sankey").attr("width",W).attr("height",H).attr("role","img").attr("aria-label",o.aria||"Flow diagram");
  const mg=Math.round(Math.min(190,W*.25));
  const sk=d3.sankey().nodeId(d=>d.id).nodeWidth(14).nodePadding(14).nodeAlign(d3.sankeyJustify).extent([[mg,6],[W-mg,H-6]]);
  const g=sk({nodes:ids.map(id=>({id,cat:cat[id]||"mid"})),links:links.map(l=>({source:l.s,target:l.t,value:l.v}))});
  const total=spec.total||d3.max(g.nodes,d=>d.value);
  const col=d=>SKCOL[d.cat]||"#01411c"; const div=spec.div||1, dec=spec.dec==null?1:spec.dec, fm=d3.format(",."+dec+"f");
  const lg=svg.append("defs");
  g.links.forEach((l,i)=>{const gr=lg.append("linearGradient").attr("id",`lg${o.uid||0}_${i}`).attr("gradientUnits","userSpaceOnUse").attr("x1",l.source.x1).attr("x2",l.target.x0);
    gr.append("stop").attr("offset","0").attr("stop-color",col(l.source));gr.append("stop").attr("offset","1").attr("stop-color",col(l.target))});
  svg.append("g").attr("fill","none").selectAll("path").data(g.links).join("path").attr("d",d3.sankeyLinkHorizontal()).attr("stroke",(d,i)=>`url(#lg${o.uid||0}_${i})`).attr("stroke-opacity",.38).attr("stroke-width",d=>Math.max(1,d.width))
    .on("mousemove",(e,d)=>showTip(e,`<b>${esc(d.source.id)} → ${esc(d.target.id)}</b><br>${fN(d.value)} ${spec.unit||""}<br>${fP(d.value/total)} of ${esc(spec.ref||"total")}`)).on("mouseleave",hideTip);
  const n=svg.append("g").selectAll("g").data(g.nodes).join("g");
  n.append("rect").attr("x",d=>d.x0).attr("y",d=>d.y0).attr("width",d=>d.x1-d.x0).attr("height",d=>Math.max(1,d.y1-d.y0)).attr("rx",3).attr("fill",col)
    .on("mousemove",(e,d)=>showTip(e,`<b>${esc(d.id)}</b><br>${fN(d.value)} ${spec.unit||""}<br>${fP(d.value/total)} of ${esc(spec.ref||"total")}`)).on("mouseleave",hideTip);
  const cl=Math.max(10,Math.floor(mg/6.3));
  const isL=d=>!d.targetLinks.length, isR=d=>!d.sourceLinks.length;
  n.each(function(d){const t=d3.select(this).append("text").attr("y",(d.y0+d.y1)/2);
    const val=fm(d.value/div);
    if(isL(d)||isR(d)){t.attr("x",isL(d)?d.x0-7:d.x1+7).attr("text-anchor",isL(d)?"end":"start");
      t.append("tspan").attr("x",isL(d)?d.x0-7:d.x1+7).attr("dy","-0.1em").text(trunc(d.id,cl));
      t.append("tspan").attr("x",isL(d)?d.x0-7:d.x1+7).attr("dy","1.15em").style("font-weight",700).style("fill","#013d1e").text(val)}
    else{t.attr("x",d.x1+7).attr("dy","0.35em").html(`${esc(trunc(d.id,26))} <tspan style="font-weight:700;fill:#013d1e">${val}</tspan>`)}});
}

/* colour scales */
const greenScale=d3.scaleSequential(d3.interpolateRgb("#f2f9f5","#0a5a2d"));
const divScale=d3.scaleDiverging(d3.interpolateRgbBasis(["#d1603d","#f7f3e3","#11823b"]));
const textOn=c=>{const k=d3.rgb(c);return (k.r*.299+k.g*.587+k.b*.114)>150?"#0f2418":"#fff"};

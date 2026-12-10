/* ===== pages: flows (sankey), insights, complexity ===== */
function SB(unit,div,dec,ref){const nodes=[],links=[],seen=new Set();
  return {n(id,cat){if(!seen.has(id)){seen.add(id);nodes.push({id,cat})}return id},
    l(s,t,v){if(v>0&&isFinite(v))links.push({s,t,v})},
    spec(total){return {nodes,links,unit,div,dec,ref,total}}}}
const RM=(unit)=>unit;
const dv="Rs billion";

/* each area returns {diagrams:[{t,d,spec,h}], ratios:[[label,value,fmt]]} */
const AREAS=[
{id:"prod",label:"Production & value added",tag:"Inputs → output",build(reg,i){
  const g=k=>N(G(reg,k,i)); const b=SB("Rs '000",1e6,1,"total production");
  const rm=g("T05_3")-g("T05_6"), fuel=g("T05_4"), rep=g("T05_5"), ic=rm+fuel+rep, prod=g("T07_2"), va=prod-ic, lab=g("T02_6"), sur=va-lab;
  b.n("Raw materials (net of stock change)","in");b.n("Fuel, electricity & water","in");b.n("Repairs & contract work","in");b.n("Industrial cost (inputs)","mid");
  b.n("Employment cost (labour)","lab");b.n("Operating surplus & other","in");b.n("Value added","mid");b.n("Total production","mid");
  b.l("Raw materials (net of stock change)","Industrial cost (inputs)",rm);b.l("Fuel, electricity & water","Industrial cost (inputs)",fuel);b.l("Repairs & contract work","Industrial cost (inputs)",rep);
  b.l("Industrial cost (inputs)","Total production",ic);
  b.l("Employment cost (labour)","Value added",Math.min(lab,Math.max(va,0)));if(sur>0)b.l("Operating surplus & other","Value added",sur);b.l("Value added","Total production",Math.max(va,0));
  const outs=[["Sales of own products","T07_4"],["Fixed assets made for own use","T07_5"],["Electricity sold","T07_6"],["Change in work-in-progress","T07_7"],["Trade margin","T07_8"],["Receipts from other activities","T07_9"],["Subsidies","T07_10"],["Production taxes","T07_11"]];
  outs.forEach(([n,k])=>{const v=g(k);if(v>=0){b.n(n,k==="T07_4"?"out":k==="T07_11"?"tax":"out");b.l("Total production",n,v)}else{b.n(n+" (drawn down)","neg");b.l(n+" (drawn down)","Total production",-v)}});
  const emp=g("T02_5");
  return {diagrams:[{t:"From inputs to output",d:"Inputs and factor payments on the left combine into total production at basic prices; the right shows what that production consists of. Labels are in Rs billion.",spec:b.spec(prod),h:430}],
   ratios:[["Input cost ÷ output",nz(ic,prod),fP],["Value added ÷ output",nz(va,prod),fP],["Labour share of value added",nz(lab,va),fP],["Operating surplus ÷ value added",nz(sur,va),fP],["Energy & water ÷ output",nz(fuel,prod),fP],["Raw materials ÷ output",nz(rm,prod),fP],["Value added per worker (Rs '000)",nz(va,emp),fN],["Output per worker (Rs '000)",nz(prod,emp),fN],["Output per establishment (Rs '000)",nz(prod,g("T02_1")),fN]]};
}},
{id:"labour",label:"Labour",tag:"Persons & pay",build(reg,i){
  const g=k=>N(G(reg,k,i)); const b=SB("persons",1,0,"persons engaged"), c=SB("Rs '000",1e6,1,"employment cost");
  const pe=g("T02_5"), e=g("T03A_2"), pr=g("T03B_2"), fm=g("T03B_5");
  b.n("Persons engaged","mid");b.n("Paid employees","lab");b.n("Working proprietors","lab");b.n("Contributing family workers","lab");b.n("Male","out");b.n("Female","neg");
  b.l("Persons engaged","Paid employees",e);b.l("Persons engaged","Working proprietors",pr);b.l("Persons engaged","Contributing family workers",fm);
  b.l("Paid employees","Male",g("T03A_3"));b.l("Paid employees","Female",g("T03A_4"));b.l("Working proprietors","Male",g("T03B_3"));b.l("Working proprietors","Female",g("T03B_4"));b.l("Contributing family workers","Male",g("T03B_6"));b.l("Contributing family workers","Female",g("T03B_7"));
  const ec=g("T03A_5");c.n("Employment cost","mid");c.n("Wages & salaries","out");c.n("Other cash payments","out");c.n("Payments in kind","out");
  c.l("Employment cost","Wages & salaries",g("T03A_6"));c.l("Employment cost","Other cash payments",g("T03A_7"));c.l("Employment cost","Payments in kind",g("T03A_8"));
  const fem=g("T03A_4")+g("T03B_4")+g("T03B_7");
  return {diagrams:[{t:"Who works: persons engaged by status and sex",d:"Average daily persons engaged. Counts are in persons.",spec:b.spec(pe),h:330},{t:"What workers are paid",d:"Employment cost split by form of payment (Rs billion).",spec:c.spec(ec),h:240}],
   ratios:[["Female share of persons engaged",nz(fem,pe),fP],["Paid employees ÷ persons engaged",nz(e,pe),fP],["Employment cost per employee (Rs '000)",nz(ec,e),fN],["Wages ÷ employment cost",nz(g("T03A_6"),ec),fP],["Persons engaged per establishment",nz(pe,g("T02_1")),fD],["Employment cost ÷ value of production",nz(ec,g("T07_2")),fP]]};
}},
{id:"capital",label:"Capital & investment",tag:"Fixed assets",build(reg,i){
  const g=k=>N(G(reg,k,i)); const b=SB("Rs '000",1e6,1,"asset pool"), a=SB("Rs '000",1e6,1,"asset formation");
  const op=g("T04A_2"),acq=g("T04A_3"),own=g("T04A_5"),sale=g("T04A_4"),dep=g("T04A_7"),cl=g("T04A_8"),gf=g("T04A_6");
  b.n("Opening fixed assets","in");b.n("Acquisitions & improvements","in");b.n("Own-account capital formation","in");b.n("Fixed-asset pool","mid");b.n("Closing fixed assets","out");b.n("Depreciation","neg");b.n("Sales proceeds of disposals","tax");
  b.l("Opening fixed assets","Fixed-asset pool",op);b.l("Acquisitions & improvements","Fixed-asset pool",acq);b.l("Own-account capital formation","Fixed-asset pool",own);
  b.l("Fixed-asset pool","Closing fixed assets",cl);b.l("Fixed-asset pool","Depreciation",dep);b.l("Fixed-asset pool","Sales proceeds of disposals",sale);
  a.n("Acquisitions","in");a.n("Own-account formation","in");a.n("Gross fixed capital formation","mid");a.n("Disposals","neg");
  [["Buildings & structures",2,3,4,5],["Machinery & equipment",6,7,8,9],["Intellectual property",10,11,12,13]].forEach(([n,ac,sl,ow,gf2])=>{
    a.n(n,"lab");a.l("Acquisitions",n,g("T04B_"+ac));a.l("Own-account formation",n,g("T04B_"+ow));a.l(n,"Gross fixed capital formation",g("T04B_"+gf2));a.l(n,"Disposals",g("T04B_"+sl))});
  const emp=g("T02_5");
  return {diagrams:[{t:"Fixed-asset stock-flow",d:"Opening assets plus new capital formation equal closing assets plus depreciation and disposals.",spec:b.spec(op+acq+own),h:330},{t:"Where new capital goes: asset types",d:"Acquisition and own-account formation by asset class; disposals are netted off to reach gross fixed capital formation.",spec:a.spec(g("T04B_14")+g("T04B_16")),h:330}],
   ratios:[["Investment rate (GFCF ÷ opening assets)",nz(gf,op),fP],["Depreciation rate",nz(dep,op),fP],["Machinery share of GFCF",nz(g("T04B_9"),g("T04B_17")),fP],["Fixed assets per worker (Rs '000)",nz(cl,emp),fN],["Fixed assets ÷ output",nz(cl,g("T07_2")),f2],["GFCF per worker (Rs '000)",nz(gf,emp),fN]]};
}},
{id:"gdp",label:"Value added → GDP",tag:"Taxes & bridge",build(reg,i){
  const g=k=>N(G(reg,k,i)); const b=SB("Rs '000",1e6,1,"census value added (market)");
  const fc=g("T10_10"), mk=g("T10_8"), rec=g("T11_3"), pay=g("T11_4"), gdp=g("T11_5");
  const tx=[["Sales tax (net)","T12_4"],["Import duty","T12_5"],["Excise duty","T12_6"],["District / provincial taxes","T12_7"],["Land & vehicle tax","T12_8"],["Other taxes on production","T12_9"]];
  b.n("Value added at factor cost","in");b.n("Value added incl. taxes","mid");b.n("Less: subsidies received","neg");b.n("Census value added (market prices)","mid");b.n("Non-industrial receipts","in");b.n("Receipts pool","mid");b.n("Non-industrial payments","neg");b.n("Contribution to GDP (market prices)","out");
  b.l("Value added at factor cost","Value added incl. taxes",fc);tx.forEach(([n,k])=>{b.n(n,"tax");b.l(n,"Value added incl. taxes",g(k))});
  b.l("Value added incl. taxes","Less: subsidies received",g("T12_10"));b.l("Value added incl. taxes","Census value added (market prices)",mk);
  b.l("Census value added (market prices)","Receipts pool",mk);b.l("Non-industrial receipts","Receipts pool",rec);
  b.l("Receipts pool","Non-industrial payments",pay);b.l("Receipts pool","Contribution to GDP (market prices)",gdp);
  return {diagrams:[{t:"From census value added to GDP contribution",d:"Value added at factor cost plus indirect taxes less subsidies gives value added at market prices; non-industrial receipts and payments then lead to the GDP contribution.",spec:b.spec(fc+g("T12_3")),h:470}],
   ratios:[["Net indirect taxes ÷ value added (factor cost)",nz(g("T12_2"),fc),fP],["Sales tax ÷ value added (factor cost)",nz(g("T12_4"),fc),fP],["Subsidies ÷ gross indirect taxes",nz(g("T12_10"),g("T12_3")),fP],["GDP contribution ÷ census VA (market)",nz(gdp,mk),fP],["GDP contribution per worker (Rs '000)",nz(gdp,g("T02_5")),fN],["GDP contribution ÷ output",nz(gdp,g("T07_2")),fP]]};
}},
{id:"cost",label:"Cost structure & energy",tag:"Where each rupee goes",build(reg,i){
  const g=k=>N(G(reg,k,i)); const b=SB("Rs '000",1e6,1,"total production");
  const prod=g("T07_2"), ic=g("T05_2"), lab=g("T02_6"), ni=g("T06_2"), int=g("T15_3"), res=prod-ic-lab-ni-int;
  b.n("Total production","mid");b.n("Industrial cost (inputs)","mid");b.n("Employment cost","lab");b.n("Non-industrial costs","mid");b.n("Interest paid","neg");b.n("Residual surplus (pre-tax, pre-depreciation)","out");
  b.l("Total production","Industrial cost (inputs)",ic);b.l("Total production","Employment cost",lab);b.l("Total production","Non-industrial costs",ni);b.l("Total production","Interest paid",int);
  if(res>=0)b.l("Total production","Residual surplus (pre-tax, pre-depreciation)",res);else{b.n("Operating deficit (balancing)","neg");b.l("Operating deficit (balancing)","Total production",-res)}
  b.n("Raw materials (net)","in");b.n("Fuel, electricity & water","mid");b.n("Repairs & contract work","in");
  b.l("Industrial cost (inputs)","Raw materials (net)",g("T05_3")-g("T05_6"));b.l("Industrial cost (inputs)","Fuel, electricity & water",g("T05_4"));b.l("Industrial cost (inputs)","Repairs & contract work",g("T05_5"));
  [["Diesel, petrol & furnace oil","T14_2"],["Coal & firewood","T14_3"],["Electricity","T14_4"],["Gas","T14_5"],["Water","T14_6"]].forEach(([n,k])=>{b.n(n,"tax");b.l("Fuel, electricity & water",n,g(k))});
  [["Transport","T06_3"],["Royalties & copyrights","T06_4"],["Postage & telecom","T06_5"],["Printing & stationery","T06_6"],["Legal & professional","T06_7"],["Advertising","T06_8"],["Travelling","T06_9"],["Other expenses","T06_10"]].forEach(([n,k])=>{b.n(n,"lab");b.l("Non-industrial costs",n,g(k))});
  const en=g("T14_7");
  return {diagrams:[{t:"Cost structure of production, with energy mix",d:"Production is split into inputs, labour, non-industrial costs, interest and a residual; inputs and non-industrial costs are opened up further, including the energy and water mix.",spec:b.spec(prod),h:620}],
   ratios:[["Energy & water ÷ output",nz(en,prod),fP],["Electricity share of energy bill",nz(g("T14_4"),en),fP],["Gas share of energy bill",nz(g("T14_5"),en),fP],["Non-industrial costs ÷ output",nz(ni,prod),fP],["Interest paid ÷ output",nz(int,prod),fP],["Net interest ÷ value added",nz(g("T15_5"),prod-ic),fP],["Residual surplus ÷ output",nz(res,prod),fP]]};
}},
{id:"stocks",label:"Stocks",tag:"Inventories",build(reg,i){
  const g=k=>N(G(reg,k,i)); const b=SB("Rs '000",1e6,1,"stock pool");
  b.n("Stock pool","mid");let tot=0;
  [["Input materials",5,6,7],["Goods for resale",8,9,10],["Work in process",11,12,13],["Finished products",14,15,16]].forEach(([n,o,c,d])=>{
    const op=g("T13_"+o),cl=g("T13_"+c),net=g("T13_"+d);tot+=op+Math.max(net,0);
    b.n("Opening: "+n,"in");b.n("Closing: "+n,"out");b.l("Opening: "+n,"Stock pool",op);
    if(net>=0){b.n("Net increase: "+n,"lab");b.l("Net increase: "+n,"Stock pool",net)}else{b.n("Run-down: "+n,"neg");b.l("Stock pool","Run-down: "+n,-net)}
    b.l("Stock pool","Closing: "+n,cl)});
  const op=g("T13_2"),cl=g("T13_3");
  return {diagrams:[{t:"Stock-flow of inventories by type",d:"Opening stocks plus net additions lead to closing stocks, shown for each type of inventory.",spec:b.spec(tot),h:420}],
   ratios:[["Closing stocks ÷ output",nz(cl,g("T07_2")),fP],["Net stock change ÷ opening",nz(g("T13_4"),op),fP],["Finished goods share of stock",nz(g("T13_15"),cl),fP],["Input materials share of stock",nz(g("T13_6"),cl),fP],["Work-in-process share of stock",nz(g("T13_12"),cl),fP],["Stock cover (days of output)",nz(cl,g("T07_2"))==null?null:cl/g("T07_2")*365,fD]]};
}},
{id:"trade",label:"Trade & other receipts",tag:"Resale & side income",build(reg,i){
  const g=k=>N(G(reg,k,i)); const b=SB("Rs '000",1e6,1,"total receipts"), t=SB("Rs '000",1e6,1,"sales of goods for resale");
  b.n("Transport services","in");b.n("Rental, lease & storage","in");b.n("Repair & contract work","lab");b.n("Industrial waste & scrap","lab");b.n("Agency commission","lab");b.n("Other output receipts","lab");
  b.n("Non-industrial receipts","mid");b.n("Industrial receipts","mid");b.n("Total receipts from other activities","out");
  b.l("Transport services","Non-industrial receipts",g("T09_3"));b.l("Rental, lease & storage","Non-industrial receipts",g("T09_4"));
  b.l("Repair & contract work","Industrial receipts",g("T09_5"));b.l("Industrial waste & scrap","Industrial receipts",g("T09_6"));b.l("Agency commission","Industrial receipts",g("T09_7"));b.l("Other output receipts","Industrial receipts",g("T09_8"));
  b.l("Non-industrial receipts","Total receipts from other activities",g("T09_2"));b.l("Industrial receipts","Total receipts from other activities",g("T09_9"));
  const sales=g("T08_3"),cost=g("T08_4"),dst=g("T08_5"),tm=g("T08_2");
  t.n("Sales of goods bought for resale","in");t.n("Resale pool","mid");t.n("Cost of goods purchased","neg");t.n("Trade margin","out");
  t.l("Sales of goods bought for resale","Resale pool",sales);if(dst>=0){t.n("Stock increase","lab");t.l("Stock increase","Resale pool",dst)}else{t.n("Stock run-down","lab");t.l("Resale pool","Stock run-down",-dst)}
  t.l("Resale pool","Cost of goods purchased",cost);t.l("Resale pool","Trade margin",tm);
  return {diagrams:[{t:"Receipts from other activities",d:"Side income of manufacturers by source (Rs billion).",spec:b.spec(g("T09_10")),h:360},{t:"Goods bought for resale: margin on trading",d:"Sales of purchased goods, their cost, and the resulting trade margin.",spec:t.spec(sales),h:260}],
   ratios:[["Other receipts ÷ output",nz(g("T09_10"),g("T07_2")),fP],["Scrap & waste share of receipts",nz(g("T09_6"),g("T09_10")),fP],["Contract-work share of receipts",nz(g("T09_5"),g("T09_10")),fP],["Trade margin ÷ resale sales",nz(tm,sales),fP],["Trade margin ÷ output",nz(g("T08_2"),g("T07_2")),fP]]};
}}];

/* ratio table columns, built per region */
function ratioCols(reg){const g=(k,i)=>N(G(reg,k,i));
  const va=i=>g("T07_2",i)-g("T05_2",i);
  return [codeCol(),nameCol(),
   {h:"Output (Rs '000)",v:i=>G(reg,"T07_2",i),num:1},
   {h:"Input cost ÷ output",v:i=>nz(g("T05_2",i),g("T07_2",i)),num:1,f:fP,tt:"Total industrial cost ÷ total production"},
   {h:"Value added ÷ output",v:i=>nz(va(i),g("T07_2",i)),num:1,f:fP},
   {h:"Labour share of VA",v:i=>nz(g("T02_6",i),va(i)),num:1,f:fP},
   {h:"Energy ÷ output",v:i=>nz(g("T05_4",i),g("T07_2",i)),num:1,f:fP},
   {h:"Raw materials ÷ output",v:i=>nz(g("T05_3",i),g("T07_2",i)),num:1,f:fP},
   {h:"VA per worker (Rs '000)",v:i=>nz(va(i),g("T02_5",i)),num:1},
   {h:"Fixed assets per worker (Rs '000)",v:i=>nz(g("T02_2",i),g("T02_5",i)),num:1},
   {h:"Output per establishment (Rs '000)",v:i=>nz(g("T07_2",i),g("T02_1",i)),num:1},
   {h:"Female share of employees",v:i=>nz(g("T03A_4",i),g("T03A_2",i)),num:1,f:fP},
   {h:"Net indirect tax ÷ VA",v:i=>nz(g("T12_2",i),va(i)),num:1,f:fP},
   {h:"Interest paid ÷ VA",v:i=>nz(g("T15_3",i),va(i)),num:1,f:fP}]}

PAGES.push({id:"flows",nav:"Flows & Ratios",tag:"Sankey diagrams",title:"Flow Variables & Input–Output Ratios",sub:"Follow the money: inputs, use and outputs for each area of the census",region:"all",
render(v){
  const reg=state.region, si=selIdx(), area=AREAS.find(a=>a.id===state.flow)||AREAS[0];
  const tabs=v.append("div").attr("class","tabs");
  AREAS.forEach(a=>tabs.append("button").attr("class",a.id===area.id?"on":"").text(a.label).on("click",()=>{state.flow=a.id;refresh()}));
  const out=area.build(reg,si);
  out.diagrams.forEach((dg,k)=>{const c=card(v,dg.t,dg.d);const sub=c.c.append("div").attr("class","note").style("margin-bottom","6px").text(`${RN[reg]} · ${scopeLabel()} · ${dg.spec.unit==="persons"?"persons":"Rs billion"}`);
    sankey(c.c.append("div"),dg.spec,{h:dg.h,uid:area.id+k,aria:dg.t})});
  const rc=card(v,"Key ratios for this area",`${RN[reg]} · ${scopeLabel()}`);
  const rg=rc.c.append("div").attr("class","ratio-grid");
  out.ratios.forEach(([k,val,f])=>{const r=rg.append("div").attr("class","ratio");r.append("div").attr("class","k").text(k);r.append("div").attr("class","v").text(val==null?"–":f(val))});
  const sc=scopeIdx(), cols=ratioCols(reg);
  const t=card(v,`Input–output ratios by ${lvName(effLevel()).toLowerCase()}`,`${RN[reg]} · value added = total production − industrial cost. Click a header to sort.`);
  dataTable(t.c,cols,sc,{csv:"cmi_ratios_"+REGK[reg],sort:2});
  setDataset("cmi_ratios_"+REGK[reg],cols,sc);
}});

/* ---------------------------------------------------------------- insights */
function secStats(idxs){
  return idxs.map(i=>{const g=(k,r)=>N(G(r==null?0:r,k,i));
    const emp=g("T02_5"),vop=g("T02_8"),cva=g("T02_10"),fa=g("T02_2");
    return {i,div:ROWS[i].c.slice(0,2),name:nameOf(i),code:ROWS[i].c,est:g("T02_1"),emp,vop,cva,fa,ecost:g("T02_6"),
      prod:nz(cva,emp),kl:nz(fa,emp),size:nz(vop,g("T02_1")),fem:nz(g("T03A_4"),g("T03A_2")),en:nz(g("T14_7"),vop),vaR:nz(cva,vop),lab:nz(g("T02_6"),cva),
      intr:nz(g("T15_3"),cva),tax:nz(g("T12_2"),cva),inv:nz(g("T04A_6"),g("T04A_2")),empSz:nz(emp,g("T02_1"))}}).filter(s=>s.vop>0&&s.emp>0);
}
PAGES.push({id:"insights",nav:"Insights",tag:"Hidden patterns",title:"Insights & Hidden Patterns",sub:"Computed automatically from the current scope and aggregation level",
render(v){
  const sc=scopeIdx(), S=secStats(sc); const lv=lvName(effLevel()).toLowerCase();
  if(S.length<2){v.append("div").attr("class","card empty").text("Choose a broader scope or a higher aggregation level – there are too few sectors with reported data to analyse.");return}
  const elig=S.filter(s=>s.emp>=(S.length>40?800:300));const E=elig.length>=3?elig:S;
  const totV=d3.sum(S,s=>s.vop), totE=d3.sum(S,s=>s.emp), totC=d3.sum(S,s=>s.cva), totF=d3.sum(S,s=>s.fa), totEst=d3.sum(S,s=>s.est);
  const by=(a,k,desc=true)=>a.filter(s=>s[k]!=null&&isFinite(s[k])).sort((x,y)=>desc?y[k]-x[k]:x[k]-y[k]);
  const sorted=by(S,"vop"); let cum=0,n50=0;for(const s of sorted){cum+=s.vop;n50++;if(cum>=totV/2)break}
  const top3=d3.sum(sorted.slice(0,3),s=>s.vop)/totV;
  const pv=PROV.map(r=>d3.sum(sc,i=>N(mv("vop",r,i)))), pt=d3.sum(pv);
  const big2=pv.map((x,k)=>[x,k]).sort((a,b)=>b[0]-a[0]);
  const femTot=d3.sum(sc,i=>N(G(0,"T03A_4",i)))/d3.sum(sc,i=>N(G(0,"T03A_2",i)));
  const avgProd=totC/totE, avgKL=totF/totE;
  const P=by(E,"prod")[0], KL=by(E,"kl")[0], EN=by(E,"en")[0], FM=by(E.filter(s=>s.fem!=null),"fem")[0], SZ=by(S,"size")[0], VD=by(E,"vaR",false)[0], VH=by(E,"vaR")[0], IN=by(E,"intr")[0], TX=by(E,"tax")[0], IV=by(E.filter(s=>s.inv<3),"inv")[0], JB=by(S,"emp")[0];
  const cards=[
   ["Concentration",fP(top3),`Three ${lv} sectors – ${sorted.slice(0,3).map(s=>trunc(s.name,70)).join(", ")} – generate ${fP(top3)} of production. Just ${n50} of ${S.length} sectors make half of it.`,""],
   ["Regional dominance",fP((big2[0][0]+big2[1][0])/pt),`${RS[PROV[big2[0][1]]]} and ${RS[PROV[big2[1][1]]]} together produce ${fP((big2[0][0]+big2[1][0])/pt)} of the output in scope. The smallest region, ${RS[PROV[big2[4][1]]]}, adds ${fP(big2[4][0]/pt)}.`,"gold"],
   ["Productivity champion",P?fN(P.prod):"–",P?`${trunc(P.name,70)} earns Rs ${fN(P.prod)} thousand of value added per worker – ${f1(P.prod/avgProd)}× the average of Rs ${fN(avgProd)} thousand.`:"",""],
   ["Capital hungry",KL?fN(KL.kl):"–",KL?`${trunc(KL.name,70)} ties up Rs ${fN(KL.kl)} thousand of fixed assets per worker (${f1(KL.kl/avgKL)}× the average) – the most capital-intensive sector with meaningful employment.`:"","blue"],
   ["Jobs engine",JB?fP(JB.emp/totE):"–",JB?`${trunc(JB.name,70)} employs ${fN(JB.emp)} people, ${fP(JB.emp/totE)} of all persons engaged, but only ${fP(JB.vop/totV)} of production.`:"","gold"],
   ["Women at work",fP(femTot),FM?`Women are ${fP(femTot)} of paid employees overall. ${trunc(FM.name,70)} is the most gender-balanced sector at ${fP(FM.fem)}.`:`Women are ${fP(femTot)} of paid employees overall.`,"red"],
   ["Energy hog",EN?fP(EN.en):"–",EN?`${trunc(EN.name,70)} spends ${fP(EN.en)} of its output value on energy and water, the heaviest energy burden among sizeable sectors.`:"","red"],
   ["Deep vs shallow value added",VH?fP(VH.vaR):"–",VH&&VD?`${trunc(VH.name,70)} retains ${fP(VH.vaR)} of production as value added, while ${trunc(VD.name,70)} keeps only ${fP(VD.vaR)} – it mostly passes inputs through.`:"","blue"],
   ["Debt weight",IN?fP(IN.intr):"–",IN?`Interest payments absorb ${fP(IN.intr)} of value added in ${trunc(IN.name,70)} – the heaviest financing burden among sizeable sectors.`:"","red"],
   ["Tax load",TX?fP(TX.tax):"–",TX?`Net indirect taxes equal ${fP(TX.tax)} of value added in ${trunc(TX.name,70)}; the overall average is ${fP(d3.sum(sc,i=>N(G(0,"T12_2",i)))/totC)}.`:"","gold"],
   ["Investment appetite",IV?fP(IV.inv):"–",IV?`${trunc(IV.name,70)} added capital equal to ${fP(IV.inv)} of its asset base this year – the fastest expansion among sizeable sectors.`:"",""],
   ["Scale of the average unit",SZ?fN(SZ.size):"–",SZ?`${trunc(SZ.name,70)} has the largest average establishment: Rs ${fN(SZ.size)} thousand of output each, against Rs ${fN(totV/totEst)} thousand for the average unit.`:"","blue"]];
  const cg=v.append("div").attr("class","grid g3");
  cards.forEach(([t,b,p,c])=>{const d=cg.append("section").attr("class","card ins "+c);d.append("div").attr("class","t").text(t);d.append("div").attr("class","big").text(b);d.append("p").text(p)});
  /* scatter */
  const sc1=card(v,"Capital intensity vs productivity",`Each bubble is a ${lv} sector (size = persons engaged). Sectors above the dotted line produce more value added per worker than average; those right of the vertical line are more capital-heavy.`);
  const pts=S.filter(s=>s.prod>0&&s.kl>0).map(s=>({x:s.kl,y:s.prod,r:s.emp,color:PALETTE[(+s.div)%PALETTE.length],label:s.name,tt:`<b>${esc(s.code)} · ${esc(s.name)}</b><br>Fixed assets/worker: Rs ${fN(s.kl)}k<br>Value added/worker: Rs ${fN(s.prod)}k<br>Persons engaged: ${fN(s.emp)}<br>Output: Rs ${fN(s.vop)}k`}));
  scatter(sc1.c.append("div"),pts,{xl:"Fixed assets per worker (Rs '000, log scale)",yl:"Value added per worker (Rs '000, log scale)",xlog:true,ylog:true,vline:avgKL,hline:avgProd,labels:8,h:440,rmax:26,aria:"Capital intensity versus productivity"});
  /* shift-share */
  const row=v.append("div").attr("class","grid g2");
  const sh=card(row,"Why do provinces differ in productivity?","Gap to the national average value added per worker, split into the effect of the sector mix and the effect of doing the same sector better or worse (shift-share).");
  const natLP=i=>{const e=N(G(0,"T02_5",i));return e?N(G(0,"T02_10",i))/e:0};
  const dec=PROV.map(r=>{const E_=d3.sum(sc,i=>N(G(r,"T02_5",i)));if(!E_)return null;let tot=0,mix=0,within=0;const natE=d3.sum(sc,i=>N(G(0,"T02_5",i)));
    sc.forEach(i=>{const e=N(G(r,"T02_5",i)),lpr=e?N(G(r,"T02_10",i))/e:0,sp=e/E_,sn=N(G(0,"T02_5",i))/natE,ln=natLP(i);mix+=(sp-sn)*ln;within+=e?sp*(lpr-ln):0});
    return {r,mix,within,tot:mix+within}}).filter(Boolean);
  const items=[];dec.forEach(d=>{items.push({label:RS[d.r]+" · sector mix",value:d.mix,color:"#c9a227"});items.push({label:RS[d.r]+" · within-sector",value:d.within,color:"#11823b"})});
  hbars(sh.c.append("div"),items,{unit:"Rs '000 per worker",bh:22,aria:"Shift-share decomposition"});
  sh.c.append("p").attr("class","note").text("Gold bars: the region has a richer (positive) or poorer (negative) mix of sectors. Green bars: its workers are more (positive) or less productive than the national workers in the same sectors.");
  /* diversification */
  const dv_=card(row,"How diversified is each region?","Effective number of sectors = 1 ÷ Herfindahl index of production shares. A higher number means output is spread across more sectors.");
  const dvItems=[0,...PROV].map(r=>{const arr=sc.map(i=>N(G(r,"T02_8",i))),t=d3.sum(arr);if(!t)return null;const h=d3.sum(arr,x=>(x/t)**2);const t3=d3.sum(arr.slice().sort((a,b)=>b-a).slice(0,3))/t;return {label:RS[r],value:1/h,color:PCOL[r],sub:`Top-3 sectors hold ${fP(t3)}`}}).filter(Boolean);
  hbars(dv_.c.append("div"),dvItems,{vf:f1,unit:"effective sectors",bh:30,aria:"Diversification"});
  /* LQ hot spots */
  const hs=card(v,"Regional specialisation hot-spots","For each region, the sectors where its share of national production is the most over-represented (location quotient), among sectors that matter nationally.");
  const nat=S.filter(s=>s.vop/totV>=.003);
  let h="<div class='tbl-wrap'><table class='t'><thead><tr><th>Region</th><th>Top specialisations (LQ = regional sector share ÷ national share)</th></tr></thead><tbody>";
  PROV.forEach((r,k)=>{const t=pv[k];const lq=nat.map(s=>({s,q:t?(N(G(r,"T02_8",s.i))/t)/(s.vop/totV):0})).filter(x=>x.q>0).sort((a,b)=>b.q-a.q).slice(0,4);
    h+=`<tr><td><b style="color:${PCOL[r]}">${RN[r]}</b></td><td class="nm" style="white-space:normal">${lq.map(x=>`<span class="pill" style="background:${PCOL[r]}1f;color:#0f2418;margin:2px 4px 2px 0">${esc(trunc(x.s.name,30))} · ${f1(x.q)}×</span>`).join("")||"–"}</td></tr>`});
  hs.c.append("div").html(h+"</tbody></table></div>");
  /* table */
  const t=card(v,"Sector scorecard","Derived indicators behind the insights (Pakistan).");
  const cols=[{h:"Code",v:s=>s.code},{h:"Industry",v:s=>s.name,cls:"nm"},{h:"Output (Rs '000)",v:s=>s.vop,num:1},{h:"Persons engaged",v:s=>s.emp,num:1},{h:"VA per worker (Rs '000)",v:s=>s.prod,num:1},{h:"Fixed assets per worker (Rs '000)",v:s=>s.kl,num:1},{h:"Value added ÷ output",v:s=>s.vaR,num:1,f:fP},{h:"Labour share of VA",v:s=>s.lab,num:1,f:fP},{h:"Energy ÷ output",v:s=>s.en,num:1,f:fP},{h:"Female share of employees",v:s=>s.fem,num:1,f:fP},{h:"Interest ÷ VA",v:s=>s.intr,num:1,f:fP},{h:"Net tax ÷ VA",v:s=>s.tax,num:1,f:fP},{h:"Investment rate",v:s=>s.inv,num:1,f:fP},{h:"Output per establishment (Rs '000)",v:s=>s.size,num:1}];
  dataTable(t.c,cols,S,{csv:"cmi_insights",sort:2});
  setDataset("cmi_insights",cols,S);
}});

/* ---------------------------------------------------------------- complexity */
const CW={vop:["T02_8","Value of production"],cva:["T02_10","Value added"],emp:["T02_5","Persons engaged"],est:["T02_1","Establishments"],fa:["T02_2","Fixed assets"]};
const CLS4=ROWS.map((r,i)=>({c:r.c,i})).filter(x=>ROWS[x.i].l===4);
const clsVals=Object.values(PCI);
const cPci=c=>{const p=PCI[c];return p?(state.cplx.mode==="trade"?p.pci:p.pci_s):null};
function pciNode(i,reg){
  const r=ROWS[i], wk=CW[state.cplx.w][0];
  if(r.l>=4){const v=cPci(r.c.slice(0,4));return v==null?null:{pci:v,cov:1,n:1,of:1,inh:r.l===5}}
  const pre=r.c==="C"?"":r.c; let sw=0,sp=0,sa=0,n=0,of=0;
  CLS4.forEach(x=>{if(!x.c.startsWith(pre))return;of++;const w=N(G(reg,wk,x.i)),p=cPci(x.c);sa+=w;if(p!=null){sw+=w;sp+=w*p;n++}});
  return sw>0?{pci:sp/sw,cov:sa?sw/sa:0,n,of}:null;
}
function tierCuts(){const a=CLS4.map(x=>cPci(x.c)).filter(x=>x!=null).sort(d3.ascending);return [d3.quantile(a,1/3),d3.quantile(a,2/3)]}
const TIERS=[["Low complexity","#d1603d"],["Medium complexity","#c9a227"],["High complexity","#11823b"],["Not scored","#c9d6cd"]];
const tierOf=(p,cuts)=>p==null?3:p<cuts[0]?0:p<cuts[1]?1:2;

PAGES.push({id:"complexity",nav:"Product Complexity",tag:"PCI × provinces",title:"Product Complexity Ranking",sub:"HS 4-digit Product Complexity Index linked to CMI industries through HS → ISIC concordance",region:"all",
render(v){
  const sc=scopeIdx(), si=selIdx(), cx=state.cplx, wk=CW[cx.w][0];
  /* method */
  const m=card(v,"How product complexity reaches the census industries","CMI industry codes follow ISIC Revision 4, while the supplied HS 2012 concordance points to ISIC Revision 3. The two are bridged with the UN ISIC 3.1 → 4 correspondence, so each HS product lands in the right CMI class.");
  const flow=m.c.append("div").style("display","grid").style("grid-template-columns","repeat(auto-fit,minmax(190px,1fr))").style("gap","10px");
  [[fI(ST.pci_total),"HS 4-digit products with a PCI score (2024)"],[fI(ST.hs6)+" → ISIC 3","HS 2012 6-digit lines concordanced; "+fI(ST.hs6_unmatched)+" fall outside manufacturing classes"],["ISIC 3 → ISIC 4","UN correspondence; split evenly where one code feeds several classes"],[fI(ST.classes_with_pci)+" of "+ST.cmi_classes,"CMI 4-digit classes scored ("+fI(ST.pci_matched)+" products matched)"],[fI(ST.naive)+" classes","would be scored by naively treating CMI codes as ISIC 3 – the bridge is essential"]]
   .forEach(([a,b],k)=>{const d=flow.append("div").attr("class","ratio");d.append("div").attr("class","v").text(a);d.append("div").attr("class","k").text(b)});
  const ctl=m.c.append("div").style("display","flex").style("gap","18px").style("flex-wrap","wrap").style("margin-top","14px").style("align-items","center");
  const w1=ctl.append("div").style("display","flex").style("gap","8px").style("align-items","center");w1.append("span").attr("class","lbl").text("Weights for aggregation");
  const s1=w1.append("select").attr("aria-label","Weights");Object.entries(CW).forEach(([k,x])=>s1.append("option").attr("value",k).property("selected",k===cx.w).text(x[1]));s1.on("change",function(){cx.w=this.value;refresh()});
  const w2=ctl.append("div").style("display","flex").style("gap","8px").style("align-items","center");w2.append("span").attr("class","lbl").text("Class score");
  const s2=w2.append("div").attr("class","seg");[["trade","World-trade weighted"],["simple","Simple average"]].forEach(([k,l])=>s2.append("button").attr("class",cx.mode===k?"on":"").text(l).on("click",()=>{cx.mode=k;refresh()}));
  m.c.append("p").attr("class","note").style("margin-top","10px").html("4-digit class = exact score; 2- and 3-digit = weighted average of the classes below; 5-digit sub-classes inherit the score of their 4-digit class. PCI uses HS 2012 codes at 4-digit level; products added in later HS revisions cannot be traced and stay unscored.");
  /* province comparison */
  const cuts=tierCuts();
  const row=v.append("div").attr("class","grid g2");
  const a=card(row,"Complexity score by province",`Average PCI of ${scopeLabel().toLowerCase()}, weighted by ${CW[cx.w][1].toLowerCase()}. Higher = production shifted to more complex products.`);
  const sc0=[0,...PROV].map(r=>{const p=pciNode(si,r);return {r,p}});
  hbars(a.c.append("div"),sc0.filter(x=>x.p).map(x=>({label:RN[x.r],value:x.p.pci,color:PCOL[x.r],sub:`Coverage of ${CW[cx.w][1].toLowerCase()}: ${fP(x.p.cov)}`})),{vf:f3,tf:d3.format(".1f"),unit:"PCI",bh:34,aria:"Complexity score by province"});
  const rk=sc0.filter(x=>x.p&&x.r>0).sort((x,y)=>y.p.pci-x.p.pci);
  a.c.append("p").attr("class","note").text(rk.length?`Ranking: ${rk.map((x,k)=>`${k+1}. ${RS[x.r]} (${f3(x.p.pci)})`).join(" · ")}`:"No scored classes in this scope.");
  const b=card(row,"Production by complexity tier",`Share of each region's production in the bottom, middle and top third of complexity (cut-offs at PCI ${f2(cuts[0])} and ${f2(cuts[1])}).`);
  legendRow(b.c,TIERS.map(t=>({name:t[0],color:t[1]})));
  const cl=sc.map(i=>({i,l:ROWS[i].l,p:pciNode(i,0)}));
  const tierRows=[0,...PROV].map(r=>{const vals=[0,0,0,0];sc.forEach(i=>{const w=N(G(r,CW[cx.w][0],i)),p=pciNode(i,0);vals[tierOf(p?p.pci:null,cuts)]+=w});return {label:RN[r],vals}});
  hstack(b.c.append("div"),tierRows,TIERS.map(t=>({name:t[0],color:t[1]})),{norm:true,bh:34,aria:"Production by complexity tier"});
  /* heatmap */
  const scored=sc.map(i=>({i,p:pciNode(i,0)})).filter(x=>x.p).sort((x,y)=>y.p.pci-x.p.pci);
  const hm=card(v,"Complexity × province heatmap","Sectors ordered from most to least complex. Switch between each region's sector mix and each region's share of the national sector.");
  const tb=hm.h.append("div").attr("class","seg");[["mix","Sector share of region's output"],["share","Region share of national sector"]].forEach(([k,l])=>tb.append("button").attr("class",cx.heat===k?"on":"").text(l).on("click",()=>{cx.heat=k;refresh()}));
  const topN=scored.slice(0,22), tots=[0,...PROV].map(r=>d3.sum(sc,i=>N(G(r,wk,i))));
  const cell=(i,r)=>{const w=N(G(r,wk,i));if(cx.heat==="mix")return tots[r]?w/tots[r]:null;const nat=N(G(0,wk,i));return r===0?1:(nat?w/nat:null)};
  let h="<div class='tbl-wrap'><table class='t heat'><thead><tr><th>Sector</th><th class='num'>PCI</th>"+[0,...PROV].map(r=>`<th class="num">${RS[r]}</th>`).join("")+"</tr></thead><tbody>";
  const mx=cx.heat==="mix"?d3.max(topN,x=>d3.max(PROV,r=>cell(x.i,r))||0):1;
  topN.forEach(x=>{h+=`<tr><td class="nm">${esc(ROWS[x.i].c+" · "+trunc(nameOf(x.i),38))}</td><td class="num"><b>${f2(x.p.pci)}</b></td>`+[0,...PROV].map(r=>{const c=cell(x.i,r);const bg=c==null?"#fff":greenScale(Math.min(1,c/(mx||1)));return `<td class="h" style="background:${bg};color:${c==null?"#999":textOn(bg)}">${c==null?"–":fP(c)}</td>`}).join("")+"</tr>"});
  hm.c.append("div").html(h+"</tbody></table></div>");
  /* scatter */
  const sp=card(v,"Does complexity pay?","PCI against value added per worker (Pakistan). Bubble size = production.");
  const pts=scored.map(x=>{const e=N(G(0,"T02_5",x.i)),va=N(G(0,"T02_10",x.i));return {x:x.p.pci,y:e?va/e:0,r:N(G(0,"T02_8",x.i)),color:TIERS[tierOf(x.p.pci,cuts)][1],label:nameOf(x.i),tt:`<b>${esc(ROWS[x.i].c+" · "+nameOf(x.i))}</b><br>PCI ${f2(x.p.pci)}<br>VA/worker Rs ${fN(e?va/e:0)}k<br>Output Rs ${fN(N(G(0,"T02_8",x.i)))}k`}}).filter(p=>p.y>0&&p.r>0);
  if(pts.length>2){const lx=pts.map(p=>p.x),ly=pts.map(p=>Math.log(p.y)),mx_=d3.mean(lx),my=d3.mean(ly);const cr=d3.sum(lx,(x,k)=>(x-mx_)*(ly[k]-my))/Math.sqrt(d3.sum(lx,x=>(x-mx_)**2)*d3.sum(ly,y=>(y-my)**2));
    sp.c.append("p").attr("class","note").text(`Correlation between PCI and log value added per worker across ${pts.length} sectors: ${f2(cr)}.`);
    scatter(sp.c.append("div"),pts,{xl:"Product Complexity Index",yl:"Value added per worker (Rs '000, log)",ylog:true,xf:v=>v.toFixed(1),vline:0,labels:7,h:400,rmax:28,aria:"PCI versus productivity"})}
  else sp.c.append("div").attr("class","empty").text("Not enough scored sectors in this selection.");
  /* opportunities */
  const op=card(v,"Complexity opportunities for a region",state.region>0?`${RN[state.region]}: sectors with above-median complexity where it is under-represented (LQ < 1), ranked by national size.`:"Select a province in the Region box (top right) to see its under-represented complex sectors.");
  if(state.region>0){const r=state.region,med=d3.median(scored,x=>x.p.pci);const pt=tots[r],nt=tots[0];
    const rows=scored.filter(x=>x.p.pci>=med&&N(G(0,wk,x.i))>0).map(x=>{const lq=pt&&nt?(N(G(r,wk,x.i))/pt)/(N(G(0,wk,x.i))/nt):null;return {i:x.i,p:x.p.pci,nat:N(G(0,wk,x.i)),reg:N(G(r,wk,x.i)),lq}}).filter(x=>x.lq!=null&&x.lq<1).sort((a,b)=>b.nat-a.nat).slice(0,12);
    const oc=[codeCol(),nameCol(),{h:"PCI",v:x=>x.p,num:1,f:f2},{h:CW[cx.w][1]+" – Pakistan",v:x=>x.nat,num:1},{h:CW[cx.w][1]+" – "+RS[r],v:x=>x.reg,num:1},{h:"Location quotient",v:x=>x.lq,num:1,f:f2},{h:"Region's share of national",v:x=>x.nat?x.reg/x.nat:null,num:1,f:fP}];
    const ocr=oc.map((c,k)=>k<2?{...c,v:x=>c.v(x.i)}:c);
    dataTable(op.c,ocr,rows,{csv:"cmi_opportunities_"+REGK[r],sort:3});
  }
  /* ranking table */
  const t=card(v,`Product complexity ranking – ${lvName(effLevel()).toLowerCase()}`,"Rank 1 = most complex. The province columns show each region's share of the national value of the chosen weight in that sector.");
  const rankOf=new Map(scored.map((x,k)=>[x.i,k+1]));
  const cols=[{h:"Rank",v:i=>rankOf.get(i)||null,num:1,f:v=>v},codeCol(),nameCol(),
   {h:"PCI",v:i=>{const p=pciNode(i,0);return p?p.pci:null},num:1,f:f3},
   {h:"Tier",v:i=>{const p=pciNode(i,0);return TIERS[tierOf(p?p.pci:null,cuts)][0]},html:(v)=>{const k=TIERS.findIndex(t=>t[0]===v);return `<span class="pill" style="background:${TIERS[k][1]}33">${v}</span>`}},
   {h:"Coverage",v:i=>{const p=pciNode(i,0);return p?p.cov:null},num:1,f:fP,tt:"Share of the sector's weight that sits in scored classes"},
   {h:"Classes scored",v:i=>{const p=pciNode(i,0);return p?(p.inh?"inherited":p.n+" / "+p.of):null}},
   {h:CW[cx.w][1]+" – Pakistan",v:i=>G(0,wk,i),num:1},
   ...PROV.map(r=>({h:RS[r]+" share",v:i=>{const nat=N(G(0,wk,i));return nat?N(G(r,wk,i))/nat:null},num:1,f:fP})),
   {h:"Leading province",v:i=>{const a=PROV.map(r=>N(G(r,wk,i)));return d3.max(a)>0?RS[PROV[a.indexOf(d3.max(a))]]:null}},
   ...PROV.map(r=>({h:RS[r]+" PCI",v:i=>{const p=pciNode(i,r);return p?p.pci:null},num:1,f:f3,tt:"Complexity score of this sector's classes weighted by the province's own activity"}))];
  dataTable(t.c,cols,sc,{csv:"cmi_complexity_ranking",sort:3});
  setDataset("cmi_complexity_ranking",cols,sc);
  /* mapping explorer */
  const mp=card(v,"Concordance explorer: HS products behind each class","Select a CMI 4-digit class to see the HS 4-digit products allocated to it and their complexity.");
  const sel=mp.h.append("div").style("display","flex").style("gap","10px").style("flex-wrap","wrap").style("align-items","center");
  const cs=sel.append("select").attr("aria-label","CMI class").style("max-width","340px");
  Object.keys(PCI).sort().forEach(c=>cs.append("option").attr("value",c).property("selected",c===cx.cls).text(`${c} · ${nameOf(RI[c])}`));
  cs.on("change",function(){cx.cls=this.value;refresh()});
  sel.append("button").attr("class","btn").text("Download full mapping CSV").on("click",()=>{
    const rows=[];Object.entries(PCI).forEach(([c,o])=>o.prods.forEach(p=>rows.push({c,p})));
    download("hs4_to_cmi_class_mapping.csv",[{h:"HS4",v:x=>x.p[0]},{h:"Product",v:x=>x.p[1]},{h:"PCI",v:x=>x.p[2]},{h:"PCI rank",v:x=>x.p[3]},{h:"CMI class (ISIC rev.4)",v:x=>x.c},{h:"CMI class name",v:x=>nameOf(RI[x.c])},{h:"Share of HS4 allocated",v:x=>x.p[4]},{h:"World trade (US$)",v:x=>x.p[5]}],rows)});
  if(!PCI[cx.cls])cx.cls=Object.keys(PCI)[0];
  const o=PCI[cx.cls];
  mp.c.append("p").attr("class","note").style("margin","8px 0").text(`${cx.cls} · class score ${f3(cPci(cx.cls))} (${cx.mode==="trade"?"world-trade weighted":"simple average"}) · ${o.n} HS 4-digit products`);
  const pc=[{h:"HS4",v:p=>p[0]},{h:"Product",v:p=>p[1],cls:"nm"},{h:"PCI",v:p=>p[2],num:1,f:f3},{h:"PCI rank",v:p=>p[3],num:1,f:v=>v},{h:"Share allocated",v:p=>p[4],num:1,f:fP},{h:"World trade (US$)",v:p=>p[5],num:1}];
  dataTable(mp.c,pc,o.prods,{csv:"hs_products_"+cx.cls,sort:5});
}});

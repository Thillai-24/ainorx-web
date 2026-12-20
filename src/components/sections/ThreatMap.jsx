import {useMemo,useRef} from "react";
import {useKev,kevStats,kevType,useAttacks} from "../../utils/feeds";
import {CC,VM} from "../../data/geo";
import Globe from "./Globe";

// attack type -> colour (DDoS by layer 3/4 protocol, as reported by Cloudflare Radar)
const PC={TCP:"#ff4d6d",UDP:"#ffb020",ICMP:"#b48cff",GRE:"#36d27a",L3:"#ff4d6d"};
const KC="#e879f9";
// Real code lines describing what this very page does (not event logs).
const CODE=["// ainorx · threat globe","const routes = await fetch('/api/attacks')","for (const r of routes) {","  arc = slerp(origin(r), target(r), t)","  draw(arc, color[r.protocol])","}","kev = await fetch(CISA_KEV_JSON)","kev.recent.forEach(v =>","  beacon(vendorHQ(v)))","type = classify(v.name)","// rce | priv | auth | inj | mem","rotate(globe, dragDelta)","if (!feed.connected)","  show('not connected')"];
const Mon=({lines,side})=><div className={"mon "+side} aria-hidden="true"><div className="mh"><i/><i/><i/></div><div className="mv"><div className="mt">{[0,1].map(j=><div key={j}>{lines.map((l,k)=><div key={k} className={"ml "+l[0]}>{l[1]}</div>)}</div>)}</div></div></div>;
export default function ThreatMap({u}){
  const g=useRef(null),d=useKev(),S=kevStats(d.k),A=useAttacks();
  const routes=useMemo(()=>A.routes.filter(r=>CC[r.o]&&CC[r.t]&&r.o!==r.t).map(r=>({...r,oc:CC[r.o],tc:CC[r.t],color:PC[r.p]||PC.L3,oLL:[CC[r.o][0],CC[r.o][1]],tLL:[CC[r.t][0],CC[r.t][1]]})),[A.routes]);
  const gRoutes=useMemo(()=>routes.map(r=>({o:r.oLL,t:r.tLL,v:r.v,color:r.color})),[routes]);
  const beacons=useMemo(()=>{const m={};(d.live?S.recent:d.k).forEach(v=>{const n=v.vendorProject.toLowerCase(),k=Object.keys(VM).find(x=>n.includes(x));if(k)m[k]=(m[k]||0)+1});return Object.keys(m).map(k=>({n:m[k],lon:VM[k][0],lat:VM[k][1],color:KC}))},[d]);
  const top=[...routes].sort((a,b)=>b.v-a.v).slice(0,8);
  const nf=v=>d.live?v.toLocaleString("en-US"):"–";
  const sim=A.status==="sim",rl=routes.slice(0,14).map(r=>["a",(sim?"sim ":"")+r.o+" > "+r.t+"  "+r.p+(sim?"":"  "+r.v.toFixed(2)+"%")]);
  const kl=S.latest.map(v=>["k",v.cveID+"  "+v.vendorProject+"  "+u["t_"+kevType(v)]]);
  const cl=CODE.map(c=>["cd",c]);
  const left=[...cl,...(rl.length?rl:[["cd","// attack-route feed not connected"]]),...cl];
  const right=[...kl,...cl,...kl];
  const nodes=useMemo(()=>{const m={};routes.forEach(r=>{m[r.o]=r.color;m[r.t]=r.color});return Object.keys(m).map(k=>({lat:CC[k][0],lon:CC[k][1],color:m[k]}))},[routes]);
  const typeName=p=>p==="L3"?u.d3:"DDoS · "+p;
  return <div className="sec"><h2>{u.lt}</h2><p style={{color:"var(--mu)",fontSize:14}}>{sim?u.lnSim:u.ln}</p>
    <div className="scene">
      <Mon lines={left} side="l"/><Mon lines={right} side="r"/>
      <div className="gw"><Globe ref={g} routes={gRoutes} beacons={beacons} nodes={nodes} homeLabel={u.home}/><div className="hint">{u.drag}</div></div>
      <div className="floor"/>
    </div>
    <div className="fl2">
      <div className="fd">
        <b style={{color:A.status==="live"?"#36d27a":"#ffb020"}}>● {A.status==="live"?u.live:sim?u.sim:u.off}</b>
        <div className="fh">{sim?u.arhSim:u.arh}</div>
        {A.status==="live"||sim?top.map((r,k)=><button key={k} className="fr fb" onClick={()=>g.current&&g.current.focus(r.tc[0],r.tc[1])}>
          <span style={{color:r.color}}>{typeName(r.p)}</span>{r.oc[2]} → {r.tc[2]}<br/><small>{sim?u.sim:r.v.toFixed(2)+"%"}</small></button>)
          :<div className="fr">{A.status==="loading"?"…":u.fo}</div>}
      </div>
      <div className="fd">
        <b style={{color:d.live?"#36d27a":"#ffb020"}}>● {d.live?u.live:u.snap}</b>
        <div className="fh">{u.kt}</div>
        {S.latest.map(v=>{const n=v.vendorProject.toLowerCase(),k=Object.keys(VM).find(x=>n.includes(x));
          return <button key={v.cveID} className="fr fb" onClick={()=>k&&g.current&&g.current.focus(VM[k][1],VM[k][0])}><span style={{color:KC}}>{u["t_"+kevType(v)]}</span>
            <a href={"https://nvd.nist.gov/vuln/detail/"+v.cveID} target="_blank" rel="noreferrer" onClick={e=>e.stopPropagation()}>{v.cveID}</a> · {v.vendorProject} {v.product}<br/><small>{u.da}: {v.dateAdded}</small></button>})}
      </div>
    </div>
    <div className="lg">{["TCP","UDP","ICMP","GRE"].map(p=><span key={p}><i style={{background:PC[p]}}/>DDoS · {p}</span>)}<span><i style={{background:KC}}/>{u.lgK}</span><span><i style={{background:"#7cf0b4"}}/>{u.home}</span></div>
    <div className="g">{[[nf(S.total),u.r1],[nf(S.m30),u.r2],[nf(S.r),u.r3]].map((s,k)=><div className="c" key={k}><b style={{fontSize:32,color:"var(--pr)"}}>{s[0]}</b><p>{s[1]}</p></div>)}</div>
    <p className="src">{sim?"":u.src1+" "}{sim?null:<a href="https://radar.cloudflare.com" target="_blank" rel="noreferrer">Cloudflare Radar</a>}{sim?"":". "} {u.src2} <a href="https://www.cisa.gov/known-exploited-vulnerabilities-catalog" target="_blank" rel="noreferrer">CISA KEV</a> (CC0).</p></div>;
}

import {useState,useEffect} from "react";
import {SNAP} from "../data/snapshot";
// CISA KEV catalog, CC0 / public domain. GitHub raw serves CORS headers, so the browser can load it directly.
const URLS=["https://raw.githubusercontent.com/cisagov/kev-data/refs/heads/develop/known_exploited_vulnerabilities.json","https://raw.githubusercontent.com/cisagov/kev-data/main/known_exploited_vulnerabilities.json"];
let cache;
const load=()=>cache||(cache=(async()=>{
  for(const u of URLS){try{const r=await fetch(u);if(!r.ok)continue;const j=await r.json();if(j.vulnerabilities&&j.vulnerabilities.length)return{k:j.vulnerabilities,live:true}}catch(err){}}
  return{k:SNAP,live:false};
})());
export const useKev=()=>{const[d,s]=useState({k:SNAP,live:false});useEffect(()=>{load().then(s)},[]);return d};
export const kevStats=k=>{
  const now=Date.now(),within=n=>k.filter(v=>now-Date.parse(v.dateAdded)<n*864e5);
  return{total:k.length,m30:within(30).length,r:k.filter(v=>v.knownRansomwareCampaignUse==="Known").length,recent:within(90),
    latest:[...k].sort((a,b)=>b.dateAdded.localeCompare(a.dateAdded)).slice(0,6)};
};

// Classify a KEV entry by its public name/description (keyword match, no guessing beyond the text).
const KT=[["rce",/remote code execution|code execution|arbitrary code/i],["priv",/privilege|elevation/i],["auth",/authentication bypass|auth(entication)? bypass|missing authentication|improper authentication|authorization bypass/i],["inj",/injection/i],["mem",/buffer overflow|use[- ]after[- ]free|memory corruption|out-of-bounds|heap|stack-based|type confusion/i],["path",/path traversal|directory traversal/i],["xss",/cross-site scripting|xss/i],["deser",/deserializ/i]];
export const kevType=v=>{const t=(v.vulnerabilityName||"")+" "+(v.shortDescription||"");for(const[k,r]of KT)if(r.test(t))return k;return"other"};

// Attack routes: aggregated DDoS (layer 3/4) origin->target pairs from Cloudflare Radar,
// served by our Pages Function (/api/attacks) so the API token stays on the server.
// Illustrative fallback used ONLY while the real feed is not connected. Clearly labelled "SIMULATION" in the UI.
// Pairs are generic examples, not measurements.
const SIM=[["CN","US","TCP",9],["RU","DE","UDP",8],["US","GB","TCP",7],["BR","US","UDP",6],["IN","SG","TCP",5],["DE","NL","ICMP",5],["RU","UA","UDP",7],["KR","JP","TCP",5],["US","CA","GRE",4],["ID","AU","TCP",4],["TR","DE","UDP",4],["VN","US","TCP",5],["IR","IL","UDP",5],["IN","AE","TCP",4],["GB","FR","ICMP",3],["ZA","GB","TCP",3],["JP","US","UDP",4],["CN","IN","TCP",6],["PK","IN","UDP",4],["US","BR","TCP",4],["FR","DE","GRE",3],["NG","GB","TCP",3],["SA","AE","UDP",3],["AU","SG","TCP",3]];
const SIMR=SIM.map(([o,t,p,v])=>({o,t,p,v}));
export const useAttacks=()=>{
  const[s,set]=useState({routes:[],status:"loading",updated:null});
  useEffect(()=>{
    let dead=false,t;
    const run=async()=>{
      try{
        const r=await fetch("/api/attacks");if(!r.ok)throw 0;
        const j=await r.json();if(!j.routes||!j.routes.length)throw 0;
        if(!dead)set({routes:j.routes,status:"live",updated:j.updated});
      }catch(e){if(!dead)set(p=>p.status==="live"?p:{routes:SIMR,status:"sim",updated:null})}
      if(!dead)t=setTimeout(run,15*60*1000);
    };
    run();return()=>{dead=true;clearTimeout(t)};
  },[]);
  return s;
};

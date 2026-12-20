// Cloudflare Pages Function: GET /api/attacks
// Proxies Cloudflare Radar "top layer 3 attack pairs (origin -> target)" so the API token never reaches the browser.
// Setup: Cloudflare dashboard -> Pages project -> Settings -> Variables and Secrets -> add secret CF_RADAR_TOKEN
// (an API token with Radar read access). Data is aggregated over the last 24 h and updates about every 15 minutes.
const PROTOCOLS=["TCP","UDP","ICMP","GRE"];
const BASE="https://api.cloudflare.com/client/v4/radar/attacks/layer3/top/attacks";
const J=(b,s=200,h={})=>new Response(JSON.stringify(b),{status:s,headers:{"content-type":"application/json",...h}});

async function pull(token,protocol){
  const q=new URLSearchParams({dateRange:"1d",limit:"10",format:"json"});
  if(protocol)q.set("protocol",protocol);
  const r=await fetch(BASE+"?"+q,{headers:{Authorization:"Bearer "+token}});
  if(!r.ok)return[];
  const j=await r.json();
  return((j.result&&j.result.top_0)||[])
    .filter(x=>x.originCountryAlpha2&&x.targetCountryAlpha2)
    .map(x=>({o:x.originCountryAlpha2,t:x.targetCountryAlpha2,v:parseFloat(x.value)||0,p:protocol||"L3"}));
}

export async function onRequestGet({env}){
  if(!env.CF_RADAR_TOKEN)return J({error:"not_configured"},503,{"cache-control":"no-store"});
  let routes=(await Promise.all(PROTOCOLS.map(p=>pull(env.CF_RADAR_TOKEN,p).catch(()=>[])))).flat();
  if(!routes.length)routes=await pull(env.CF_RADAR_TOKEN,null).catch(()=>[]); // unfiltered fallback
  if(!routes.length)return J({error:"no_data"},502,{"cache-control":"no-store"});
  return J({updated:new Date().toISOString(),source:"Cloudflare Radar",routes},200,{"cache-control":"public, max-age=300, s-maxage=900"});
}

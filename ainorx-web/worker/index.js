// Cloudflare Worker entry: serves /api/attacks, everything else comes from the static assets (dist).
import {onRequestGet} from "../functions/api/attacks.js";
export default {
  async fetch(req,env){
    const u=new URL(req.url);
    if(u.pathname==="/api/attacks"&&req.method==="GET")return onRequestGet({env});
    return env.ASSETS.fetch(req);
  }
};

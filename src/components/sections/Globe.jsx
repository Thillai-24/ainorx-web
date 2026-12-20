import {useEffect,useRef,forwardRef,useImperativeHandle} from "react";
import land from "../../data/landDots.json";
import {LM,HOME} from "../../data/geo";

const D=Math.PI/180;
const vec=(lat,lon)=>{const a=lat*D,b=lon*D,c=Math.cos(a);return[c*Math.sin(b),Math.sin(a),c*Math.cos(b)]};
const LAND=(()=>{const n=land.length/2,a=new Float32Array(n*3);for(let i=0;i<n;i++){const v=vec(land[2*i]/10,land[2*i+1]/10);a[3*i]=v[0];a[3*i+1]=v[1];a[3*i+2]=v[2]}return a})();
const slerp=(a,b,w,t)=>{const s=Math.sin(w),k1=Math.sin((1-t)*w)/s,k2=Math.sin(t*w)/s;return[a[0]*k1+b[0]*k2,a[1]*k1+b[1]*k2,a[2]*k1+b[2]*k2]};

// props: routes [{o:[lat,lon],t:[lat,lon],v,color}], beacons [{lat,lon,n,color}], reduced (bool)
const Globe=forwardRef(function Globe({routes,beacons,homeLabel,nodes=[]},ref){
  const cv=useRef(null),P=useRef({routes,beacons,homeLabel,nodes}),st=useRef({lon:HOME.lon,lat:18,tl:null,tt:null,drag:false});
  P.current={routes,beacons,homeLabel,nodes};
  useImperativeHandle(ref,()=>({focus:(lat,lon)=>{st.current.tl=lon;st.current.tt=Math.max(-60,Math.min(60,lat))}}));
  useEffect(()=>{
    const c=cv.current,x=c.getContext("2d"),S=st.current;
    const reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
    let W=0,H=0,R=0,raf=0,vis=true,last=performance.now(),spawn=0,arcs=[],hits=[];
    const sx=new Float32Array(LAND.length/3),sy=new Float32Array(LAND.length/3),sz=new Float32Array(LAND.length/3);
    const rs=()=>{const dp=Math.min(devicePixelRatio||1,2);W=c.clientWidth||320;H=c.clientHeight||W;c.width=W*dp;c.height=H*dp;x.setTransform(dp,0,0,dp,0,0);R=Math.min(W,H)*.42};
    rs();const ro=new ResizeObserver(rs);ro.observe(c);
    const io=new IntersectionObserver(e=>{vis=e[0].isIntersecting});io.observe(c);
    // rotate world vector to view space
    let cl,sl,cp,sp;
    const rot=v=>{const x1=v[0]*cl-v[2]*sl,z1=v[0]*sl+v[2]*cl;return[x1,v[1]*cp-z1*sp,v[1]*sp+z1*cp]};
    const scr=r=>[W/2+R*r[0],H/2-R*r[1]];
    const front=r=>r[2]>0||(r[0]*r[0]+r[1]*r[1])>1; // lifted arc points may clear the limb
    let down=null;
    const pd=e=>{down={x:e.clientX,y:e.clientY};S.drag=true;S.tl=null;c.setPointerCapture(e.pointerId);c.style.cursor="grabbing"};
    const pm=e=>{if(!down)return;S.lon-=(e.clientX-down.x)/R/D;S.lat=Math.max(-70,Math.min(70,S.lat+(e.clientY-down.y)/R/D));down={x:e.clientX,y:e.clientY}};
    const pu=()=>{down=null;S.drag=false;c.style.cursor="grab"};
    c.addEventListener("pointerdown",pd);c.addEventListener("pointermove",pm);c.addEventListener("pointerup",pu);c.addEventListener("pointercancel",pu);

    const pick=()=>{const L=P.current.routes;if(!L.length)return null;let t=0;L.forEach(r=>t+=r.v);let k=Math.random()*t;for(const r of L){k-=r.v;if(k<=0)return r}return L[0]};
    const frame=now=>{
      raf=requestAnimationFrame(frame);
      const dt=Math.min(now-last,50);last=now;
      if(!vis)return;
      if(S.tl!=null){let d=((S.tl-S.lon+540)%360)-180;S.lon+=d*.08;S.lat+=(S.tt-S.lat)*.08;if(Math.abs(d)<.3)S.tl=null}
      else if(!S.drag&&!reduce)S.lon+=dt*.0065;
      cl=Math.cos(S.lon*D);sl=Math.sin(S.lon*D);cp=Math.cos(S.lat*D);sp=Math.sin(S.lat*D);
      x.clearRect(0,0,W,H);
      const cx=W/2,cy=H/2;
      // atmosphere + sphere
      let g=x.createRadialGradient(cx,cy,R*.9,cx,cy,R*1.28);g.addColorStop(0,"rgba(45,183,255,.28)");g.addColorStop(1,"rgba(45,183,255,0)");
      x.fillStyle=g;x.beginPath();x.arc(cx,cy,R*1.28,0,7);x.fill();
      g=x.createRadialGradient(cx-R*.35,cy-R*.4,R*.1,cx,cy,R);g.addColorStop(0,"#12395a");g.addColorStop(.7,"#0a1f34");g.addColorStop(1,"#06111e");
      x.fillStyle=g;x.beginPath();x.arc(cx,cy,R,0,7);x.fill();
      x.strokeStyle="rgba(45,183,255,.45)";x.lineWidth=1;x.stroke();
      // land dots in 3 depth buckets
      const n=LAND.length/3;
      for(let i=0;i<n;i++){const X=LAND[3*i],Y=LAND[3*i+1],Z=LAND[3*i+2];const x1=X*cl-Z*sl,z1=X*sl+Z*cl;sx[i]=cx+R*x1;sy[i]=cy-R*(Y*cp-z1*sp);sz[i]=Y*sp+z1*cp}
      const sz0=R>140?1.9:1.5;
      [[.0,.3,.22],[.3,.65,.5],[.65,1.01,.85]].forEach(([a,b,al])=>{x.fillStyle="rgba(120,205,255,"+al+")";x.beginPath();for(let i=0;i<n;i++)if(sz[i]>a&&sz[i]<=b)x.rect(sx[i],sy[i],sz0,sz0);x.fill()});
      // spawn arcs
      if(!reduce&&P.current.routes.length){spawn-=dt;if(spawn<=0&&arcs.length<36){spawn=260+Math.random()*220;const r=pick();if(r){const a=vec(r.o[0],r.o[1]),b=vec(r.t[0],r.t[1]);const w=Math.acos(Math.max(-1,Math.min(1,a[0]*b[0]+a[1]*b[1]+a[2]*b[2])));if(w>.05)arcs.push({a,b,w,c:r.color,t0:now,dur:1500+w*900,lift:.1+.28*w/Math.PI,tb:r.t,tg:b})}}}
      else if(reduce&&!arcs.length&&P.current.routes.length){P.current.routes.slice(0,12).forEach(r=>{const a=vec(r.o[0],r.o[1]),b=vec(r.t[0],r.t[1]);const w=Math.acos(Math.max(-1,Math.min(1,a[0]*b[0]+a[1]*b[1]+a[2]*b[2])));if(w>.05)arcs.push({a,b,w,c:r.color,t0:now-9e5,dur:1,lift:.1+.28*w/Math.PI,tb:r.t,tg:b,still:true})})}
      // arcs
      arcs=arcs.filter(A=>{
        const p=(now-A.t0)/A.dur;
        if(p>=1&&!A.hit&&!A.still){A.hit=now;hits.push({v:A.tg,c:A.c,t:now})}
        if(p>=1.35&&!A.still)return false;
        const head=Math.min(p,1),tail=A.still?0:Math.max(0,head-.55),K=26;
        x.lineWidth=1.8;x.lineCap="round";x.shadowColor=A.c;x.shadowBlur=R>140?9:0;
        let prev=null;
        for(let k=0;k<=K;k++){
          const t=tail+(head-tail)*k/K,L=1+A.lift*Math.sin(Math.PI*t),v=slerp(A.a,A.b,A.w,t),r=rot(v.map(q=>q*L));
          const ok=front(r);const s=scr(r);
          if(prev&&ok&&prev.ok){x.strokeStyle=A.c;x.globalAlpha=A.still?.5:.15+.85*k/K;x.beginPath();x.moveTo(prev.s[0],prev.s[1]);x.lineTo(s[0],s[1]);x.stroke()}
          prev={s,ok};
        }
        if(!A.still&&p<1&&prev&&prev.ok){x.globalAlpha=1;x.fillStyle="#fff";x.beginPath();x.arc(prev.s[0],prev.s[1],2.2,0,7);x.fill()}
        x.globalAlpha=1;x.shadowBlur=0;return true;
      });
      // impact rings
      hits=hits.filter(h=>{const k=(now-h.t)/900;if(k>=1)return false;const r=rot(h.v);if(r[2]<=0)return true;const s=scr(r);x.strokeStyle=h.c;x.globalAlpha=.9*(1-k);x.lineWidth=1.6;x.beginPath();x.arc(s[0],s[1],3+k*16,0,7);x.stroke();x.globalAlpha=1;return true});
      // nodes: countries present in the real route feed
      P.current.nodes.forEach(b=>{const r=rot(vec(b.lat,b.lon));if(r[2]<=.02)return;const s=scr(r),k=(Math.sin(now*.003+b.lon*.1)+1)/2;
        x.shadowColor=b.color;x.shadowBlur=R>140?10:0;x.fillStyle=b.color;x.globalAlpha=.55+.45*k;x.beginPath();x.arc(s[0],s[1],2.2,0,7);x.fill();x.shadowBlur=0;x.globalAlpha=1});
      // vulnerability beacons
      P.current.beacons.forEach(b=>{const r=rot(vec(b.lat,b.lon));if(r[2]<=.02)return;const s=scr(r),k=(Math.sin(now*.004+b.lon)+1)/2,rr=3+Math.min(b.n,12)*.6;
        x.fillStyle=b.color;x.beginPath();x.arc(s[0],s[1],2.6,0,7);x.fill();
        x.strokeStyle=b.color;x.globalAlpha=.7-k*.55;x.lineWidth=1.4;x.beginPath();x.arc(s[0],s[1],rr+k*9,0,7);x.stroke();x.globalAlpha=1});
      // landmarks
      const big=W>520;
      x.textAlign="center";
      LM.forEach(m=>{const r=rot(vec(m[1],m[2]));if(r[2]<=.12)return;const s=scr(r);
        x.globalAlpha=Math.min(1,r[2]*1.6);x.fillStyle="#2db7ff";x.beginPath();x.arc(s[0],s[1],1.8,0,7);x.fill();
        x.font=(big?17:13)+"px serif";x.fillText(m[3],s[0],s[1]-6);
        if(big&&r[2]>.4){x.font="10px sans-serif";x.fillStyle="#cfe3f5";x.fillText(m[0],s[0],s[1]+13)}
        x.globalAlpha=1});
      // home: Madurai
      {const r=rot(vec(HOME.lat,HOME.lon));if(r[2]>.05){const s=scr(r),k=(now%2200)/2200;
        x.strokeStyle="#7cf0b4";x.globalAlpha=1-k;x.lineWidth=1.6;x.beginPath();x.arc(s[0],s[1],4+k*18,0,7);x.stroke();x.globalAlpha=1;
        x.fillStyle="#7cf0b4";x.beginPath();x.arc(s[0],s[1],3.2,0,7);x.fill();
        x.font=(big?18:14)+"px serif";x.fillText(HOME.emoji,s[0],s[1]-8);
        x.font="700 "+(big?11:10)+"px sans-serif";x.fillStyle="#bfffd9";x.fillText(P.current.homeLabel||HOME.name,s[0],s[1]+(big?17:15))}}
    };
    raf=requestAnimationFrame(frame);
    return()=>{cancelAnimationFrame(raf);ro.disconnect();io.disconnect();c.removeEventListener("pointerdown",pd);c.removeEventListener("pointermove",pm);c.removeEventListener("pointerup",pu);c.removeEventListener("pointercancel",pu)};
  },[]);
  return <canvas ref={cv} className="gb" role="img" aria-label="3D rotating globe with threat routes"/>;
});
export default Globe;

import {useState} from "react";
import {useLang} from "../context/LangContext";
import {SITE,MAPS} from "../data/site";
import {TP} from "../data/content";
import PageHead from "../components/ui/PageHead";
const P={
  mail:"M3 6h18v12H3z M3 7l9 7 9-7",
  tel:"M6 3h4l2 5-2.5 1.5a11 11 0 005 5L16 12l5 2v4a2 2 0 01-2 2A16 16 0 014 5a2 2 0 012-2z",
  pin:"M12 21s-7-6.2-7-11a7 7 0 0114 0c0 4.8-7 11-7 11z M12 12.5a2.5 2.5 0 100-5 2.5 2.5 0 000 5z"
};
const Ico=({d})=><svg className="ic" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#2db7ff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d}/></svg>;
export default function Contact(){
  const {u,lang}=useLang(),[f,setF]=useState({n:"",m:"",t:"",k:0}),[st,setSt]=useState("");
  const on=k=>x=>setF({...f,[k]:x.target.value});
  // No backend yet: the form opens the visitor's email app addressed to the business mailbox.
  const go=e=>{
    e.preventDefault();
    const tp=TP.en[f.k],s=encodeURIComponent("Website enquiry: "+tp+" – "+f.n),b=encodeURIComponent("Topic: "+tp+"\n\n"+f.t+"\n\n"+f.n+"\n"+f.m);
    setSt(u.mailOpen);
    window.location.href="mailto:"+SITE.email+"?subject="+s+"&body="+b;
  };
  return <>
    <PageHead t={u.conT} p={u.conP}/>
    <div className="ct">
      <div className="ci">
        <a className="c ck" href={"mailto:"+SITE.email}><Ico d={P.mail}/><div><small>{u.email}</small><span dir="ltr">{SITE.email}</span></div></a>
        <a className="c ck" href={"tel:"+SITE.tel}><Ico d={P.tel}/><div><small>{u.ph}</small><span dir="ltr">{SITE.phone}</span></div></a>
        <a className="c ck" href={MAPS} target="_blank" rel="noreferrer"><Ico d={P.pin}/><div><small>{u.ad}</small><span dir="ltr" style={{textAlign:"start"}}>{SITE.addr}</span></div></a>
      </div>
      <form className="c fm" onSubmit={go}>
        <h3>{u.reach}</h3>
        <label htmlFor="ck">{u.topic}</label><select id="ck" value={f.k} onChange={x=>setF({...f,k:+x.target.value})}>{TP[lang].map((t,k)=><option key={k} value={k}>{t}</option>)}</select>
        <label htmlFor="cn">{u.name}</label><input id="cn" required autoComplete="name" value={f.n} onChange={on("n")}/>
        <label htmlFor="cm">{u.email}</label><input id="cm" required type="email" autoComplete="email" inputMode="email" value={f.m} onChange={on("m")}/>
        <label htmlFor="ct">{u.msg}</label><textarea id="ct" required rows={5} value={f.t} onChange={on("t")}/>
        <button className="btn" type="submit">{u.send}</button>
        <p className="fs" role="status">{st}</p>
      </form>
    </div>
  </>;
}

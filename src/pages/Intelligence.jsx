import {useState} from "react";
import {AR,CATS} from "../data/content";
import {useLang} from "../context/LangContext";
import PageHead from "../components/ui/PageHead";
import ArticleCard from "../components/ui/ArticleCard";
export default function Intelligence(){
  const {u,pick,ct}=useLang(),[q,setQ]=useState(""),[cat,setCat]=useState("all");
  const L=AR.filter(a=>(cat==="all"||a.c===cat)&&(pick(a)[0]+pick(a)[1]).toLowerCase().includes(q.toLowerCase()));
  return <><PageHead t={u.intT} p={u.intP}/>
    <input value={q} placeholder={u.search} onChange={x=>setQ(x.target.value)}/>
    <div className="pills">{["all",...Object.keys(CATS)].map(c=><button key={c} className={cat===c?"on":""} onClick={()=>setCat(c)}>{c==="all"?u.all:ct(c)}</button>)}</div>
    <div className="g">{L.length?L.map(a=><ArticleCard key={a.s} a={a}/>):<p>{u.none}</p>}</div></>;
}

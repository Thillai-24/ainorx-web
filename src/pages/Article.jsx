import {Link,useParams} from "react-router-dom";
import {AR} from "../data/content";
import {useLang} from "../context/LangContext";
export default function Article(){
  const {slug}=useParams(),{u,pick,ct}=useLang(),a=AR.find(x=>x.s===slug);
  if(!a)return <div className="sec"><h2>404</h2><Link to="/intelligence" className="bd">{u.back}</Link></div>;
  return <div className="sec art"><Link to="/intelligence" className="bd">{u.back}</Link>
    <h1 style={{fontSize:"clamp(28px,5vw,42px)"}}>{pick(a)[0]}</h1>
    <p style={{color:"var(--mu)"}}>{ct(a.c)} · {a.d}</p><p>{pick(a)[1]}</p></div>;
}

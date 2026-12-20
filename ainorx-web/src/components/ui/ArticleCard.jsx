import {Link} from "react-router-dom";
import {useLang} from "../../context/LangContext";
export default function ArticleCard({a}){
  const {u,pick,ct}=useLang();
  const bg=`radial-gradient(circle at 20% 30%,hsl(${a.s.length*23%360},80%,50%,.55),transparent 55%),radial-gradient(circle at 80% 70%,#2db7ff55,transparent 50%),#0b1b2d`;
  return <Link to={"/intelligence/"+a.s} className="c"><div className="ban" style={{background:bg}}/>
    <span className="bd">{ct(a.c)}</span><h3>{pick(a)[0]}</h3><p>{a.d}</p><p style={{color:"var(--pr)"}}>{u.read}</p></Link>;
}

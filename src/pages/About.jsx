import {VA} from "../data/content";
import {useLang} from "../context/LangContext";
import PageHead from "../components/ui/PageHead";
export default function About(){
  const {u,pick}=useLang();
  return <><PageHead t={u.aboutT} p={u.aboutP}/><div className="g">
    <div className="c"><h3>{u.mis}</h3><p>{u.misP}</p></div><div className="c"><h3>{u.vis}</h3><p>{u.visP}</p></div></div><div className="sec"><h2>{u.valT}</h2><div className="g">{VA.map((v,k)=><div className="c" key={k}><h3>{pick(v)[0]}</h3><p>{pick(v)[1]}</p></div>)}</div></div></>;
}

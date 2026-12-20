import {Link} from "react-router-dom";
import {JB} from "../data/content";
import {useLang} from "../context/LangContext";
import PageHead from "../components/ui/PageHead";
export default function Careers(){
  const {u,i}=useLang();
  return <><PageHead t={u.carT} p={u.carP}/><div className="g">{JB.map((s,k)=><div className="c" key={k}><h3>{s[[0,2,3][i]]}</h3><p>{s[1]}</p><Link to="/contact" className="btn">{u.apply}</Link></div>)}</div></>;
}

import {PR} from "../data/content";
import {useLang} from "../context/LangContext";
import PageHead from "../components/ui/PageHead";
import Icon from "../components/ui/Icon";
export default function Products(){
  const {u,pick}=useLang();
  return <><PageHead t={u.prodT} p={u.prodP}/><div className="g">{PR.map((s,k)=><div className="c" key={k}><Icon k={k+1}/><span className="bd">{u[s.s]}</span><h3>{pick(s)[0]}</h3><p>{pick(s)[1]}</p></div>)}</div></>;
}

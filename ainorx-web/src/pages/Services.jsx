import {SV} from "../data/content";
import {useLang} from "../context/LangContext";
import PageHead from "../components/ui/PageHead";
import Icon from "../components/ui/Icon";
export default function Services(){
  const {u,pick}=useLang();
  return <><PageHead t={u.svcT} p={u.svcP}/><div className="g">{SV.map((s,k)=><div className="c" key={k}><Icon k={k}/><h3>{pick(s)[0]}</h3><p>{pick(s)[1]}</p><div className="inc"><b>{u.inc}</b>{pick(s)[2]}</div></div>)}</div></>;
}

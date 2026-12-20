import {HV} from "../data/content";
import {useLang} from "../context/LangContext";
import PageHead from "../components/ui/PageHead";
import Icon from "../components/ui/Icon";
export default function Research(){
  const {u,pick}=useLang();
  return <><div className="eye" style={{marginTop:24}}>{u.hivE}</div><PageHead t={u.resT} p={u.resP}/><div className="g">{HV.map((s,k)=><div className="c" key={k}><Icon k={k}/><h3>{pick(s)[0]}</h3><p>{pick(s)[1]}</p></div>)}</div></>;
}

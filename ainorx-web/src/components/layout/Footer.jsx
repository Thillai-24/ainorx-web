import {useLang} from "../../context/LangContext";
import {SITE,MAPS} from "../../data/site";
import logo from "../../assets/ainorx-logo.png";
export default function Footer(){
  const {u}=useLang();
  return <footer style={{textAlign:"center"}}><div className="w">
    <img src={logo} alt="AINORX – Intelligence Beyond Threats" className="fl"/>
    <div className="fct">
      <a href={"mailto:"+SITE.email} dir="ltr">{SITE.email}</a>
      <a href={"tel:"+SITE.tel} dir="ltr">{SITE.phone}</a>
      <a href={MAPS} target="_blank" rel="noreferrer" dir="ltr">{SITE.addr}</a>
    </div>
    © 2026 AINORX. {u.rights}
  </div></footer>;
}

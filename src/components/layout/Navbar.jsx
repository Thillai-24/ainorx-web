import {useState,useEffect} from "react";
import icon from "../../assets/ainorx-icon.png";
import {Link,NavLink,useLocation} from "react-router-dom";
import {NK} from "../../data/content";
import {useLang} from "../../context/LangContext";
export default function Navbar(){
  const {u,lang,setLang}=useLang(),[open,setOpen]=useState(false),loc=useLocation();
  useEffect(()=>setOpen(false),[loc.pathname]);
  return <nav><div className="w">
    <Link to="/" className="logo"><img src={icon} alt=""/><span>AINOR<b>X</b></span></Link>
    <button className="mb" aria-label="Menu" aria-expanded={open} onClick={()=>setOpen(!open)}>{open?"✕":"☰"}</button>
    <div className={"links"+(open?" open":"")}>
      {NK.map((k,j)=><NavLink key={k} to={k==="home"?"/":"/"+k} end={k==="home"} className={({isActive})=>isActive?"on":""}>{u.nav[j]}</NavLink>)}
      <div className="lang">{[["en","English"],["ta","தமிழ்"],["ar","العربية"]].map(([l,n])=><button key={l} className={lang===l?"on":""} onClick={()=>setLang(l)}>{n}</button>)}</div>
    </div></div></nav>;
}

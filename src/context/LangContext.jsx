import {createContext,useContext,useEffect,useState} from "react";
import {U,CATS,CA} from "../data/content";
const Ctx=createContext();
export const useLang=()=>useContext(Ctx);
export function LangProvider({children}){
  const [lang,setLang]=useState("en");
  useEffect(()=>{document.documentElement.dir=lang==="ar"?"rtl":"ltr";document.documentElement.lang=lang},[lang]);
  const v={lang,setLang,u:U[lang],i:{en:0,ta:1,ar:2}[lang],pick:o=>o[lang],ct:c=>lang==="en"?c:(lang==="ta"?CATS:CA)[c]};
  return <Ctx.Provider value={v}>{children}</Ctx.Provider>;
}

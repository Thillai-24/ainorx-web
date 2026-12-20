import {createElement as e,useState,useEffect,useRef} from "react";
export default function Counter({v}){const[n,s]=useState(0);useEffect(()=>{let k=0;const t=setInterval(()=>{k+=Math.ceil(v/30);if(k>=v){k=v;clearInterval(t)}s(k)},30);return()=>clearInterval(t)},[v]);return n}

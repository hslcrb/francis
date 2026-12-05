'use client';
import {useEffect,useRef,useState} from 'react';
// React owns the wrapper only. jQuery exclusively owns all descendants.
export default function LegacyLab(){const island=useRef<HTMLDivElement>(null);const [ticks,setTicks]=useState(0);const [loaded,setLoaded]=useState(false);
 useEffect(()=>{const node=island.current;if(!node)return;let disposed=false;let clean=()=>{};
 const listener=(event:Event)=>{const n=(event as CustomEvent<number>).detail;if(Number.isSafeInteger(n)&&n>=0)setTicks(n)};
 node.addEventListener('francis:legacy-tick',listener);
 void import('jquery').then(({default:$})=>{if(disposed)return;const root=$(node);let count=0;const button=$('<button>',{type:'button',class:'legacy-button',text:'jQuery: 클릭해 보세요 ↗'});const output=$('<span>',{class:'legacy-count',text:'00'});root.append(button,output);button.on('click.francis',()=>{count++;output.text(String(count).padStart(2,'0'));node.dispatchEvent(new CustomEvent('francis:legacy-tick',{detail:count}));if(!window.matchMedia('(prefers-reduced-motion: reduce)').matches)output.stop(true,true).fadeTo(90,.25).fadeTo(150,1)});setLoaded(true);clean=()=>{button.off('.francis');output.stop(true,true);root.empty();};}).catch(()=>{if(!disposed)setLoaded(false)});
 return()=>{disposed=true;node.removeEventListener('francis:legacy-tick',listener);clean()};},[]);
 return <div className="lab-grid"><div><span className="eyebrow">01 / REACT DOM</span><p className="counter">{String(ticks).padStart(2,'0')}</p><p>React가 소유하는 상태. 이벤트만 전달받습니다.</p></div><div><span className="eyebrow">02 / JQUERY ISLAND</span><div ref={island} className="legacy-island" aria-label="jQuery DOM 실험"/><p>{loaded?'jQuery가 소유하는 독립 DOM.':'jQuery 모듈 로딩 중'}</p></div></div>}

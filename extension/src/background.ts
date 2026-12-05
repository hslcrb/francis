import {resolve,isNavigation,suggestions} from '../../core/resolver.js';
import {readAliases} from './storage.js';
import {navigate} from './navigation.js';
const xml=(s:string)=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]!));
let revision=0;
chrome.omnibox.setDefaultSuggestion({description:'francis · 별칭, 도메인 또는 검색어 입력'});
chrome.omnibox.onInputChanged.addListener((text,suggest)=>{
 const id=++revision;
 void readAliases().then(aliases=>{
   if(id!==revision)return;
   const r=resolve(text,aliases);
   chrome.omnibox.setDefaultSuggestion({description:isNavigation(r)?`<match>${xml(r.url)}</match> · ${xml(r.kind)}`:r.kind==='search'?`검색 · ${xml(r.label)}`:'francis · 주소 또는 별칭 입력'});
   suggest(suggestions(text,aliases).map(a=>({content:a.name,description:`<match>${xml(a.name)}</match> <dim>${xml(a.url)}</dim>`})));
 }).catch(()=>{if(id===revision)suggest([]);});
});
chrome.omnibox.onInputEntered.addListener((text,disposition)=>{++revision;void readAliases().then(a=>navigate(text,a,disposition)).catch(err=>console.warn('francis navigation failed',err instanceof Error?err.message:'unknown'));});

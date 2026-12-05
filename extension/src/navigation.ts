import {resolve,isNavigation,type Alias} from '../../core/resolver.js';
export async function navigate(input:string,aliases:Alias[],disposition:Disposition='currentTab') {
 const result=resolve(input,aliases);
 if(isNavigation(result)) {
   if(disposition==='currentTab') await chrome.tabs.update({url:result.url});
   else await chrome.tabs.create({url:result.url,active:disposition==='newForegroundTab'});
 } else if(result.kind==='search') {
   if(disposition==='newBackgroundTab') {const tab=await chrome.tabs.create({active:false});if(tab.id!==undefined) await chrome.search.query({text:result.label,tabId:tab.id});}
   else await chrome.search.query({text:result.label,disposition:disposition==='currentTab'?'CURRENT_TAB':'NEW_TAB'});
 } else throw new Error(result.label||'주소 또는 별칭을 입력하세요.');
}

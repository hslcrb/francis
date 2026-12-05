interface ChromeEvent<T extends (...args: any[])=>void> {addListener(listener:T):void; removeListener(listener:T):void;}
type Disposition = 'currentTab'|'newForegroundTab'|'newBackgroundTab';
declare const chrome: {
 storage:{local:{get(key:string):Promise<Record<string,unknown>>;set(data:Record<string,unknown>):Promise<void>};onChanged:ChromeEvent<(changes:Record<string,unknown>,area:string)=>void>};
 runtime:{openOptionsPage():Promise<void>;getURL(path:string):string;onInstalled:ChromeEvent<()=>void>};
 omnibox:{setDefaultSuggestion(s:{description:string}):void;onInputChanged:ChromeEvent<(text:string,suggest:(items:{content:string;description:string}[])=>void)=>void>;onInputEntered:ChromeEvent<(text:string,disposition:Disposition)=>void>};
 tabs:{create(options:{url?:string;active?:boolean}):Promise<{id?:number}>;update(options:{url:string}):Promise<unknown>};
 search:{query(options:{text:string;disposition?:'CURRENT_TAB'|'NEW_TAB';tabId?:number}):Promise<void>};
};

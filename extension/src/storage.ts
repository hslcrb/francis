import {DEFAULT_ALIASES,validateAliases,type Alias} from '../../core/resolver.js';
export const STORAGE_KEY = 'francis.aliases.v1';
export async function readAliases(): Promise<Alias[]> {
 const store=await chrome.storage.local.get(STORAGE_KEY);
 return store[STORAGE_KEY]===undefined?DEFAULT_ALIASES.map(a=>({...a})):validateAliases(store[STORAGE_KEY]);
}
export async function saveAliases(aliases:Alias[]) {await chrome.storage.local.set({[STORAGE_KEY]:validateAliases(aliases)});}

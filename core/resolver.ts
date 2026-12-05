/** Local-only, deterministic address interpretation. SPDX-License-Identifier: Apache-2.0 */
export type Alias = { name: string; url: string };
export type Resolution = { kind: 'alias' | 'url' | 'corrected'; url: string; label: string } | {kind: 'search' | 'empty' | 'blocked'; label: string};
export const DEFAULT_ALIASES: readonly Alias[] = Object.freeze([
  {name:'유튜브',url:'https://www.youtube.com/'},{name:'유튜',url:'https://www.youtube.com/'},
  {name:'youtube',url:'https://www.youtube.com/'},{name:'yt',url:'https://www.youtube.com/'},
  {name:'네이버',url:'https://www.naver.com/'},{name:'naver',url:'https://www.naver.com/'},
  {name:'깃허브',url:'https://github.com/'},{name:'github',url:'https://github.com/'},
  {name:'구글',url:'https://www.google.com/'},{name:'google',url:'https://www.google.com/'},
  {name:'챗지피티',url:'https://chatgpt.com/'},{name:'chatgpt',url:'https://chatgpt.com/'}
]);
const CONTROL = /[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u202a-\u202e\u2060-\u206f\ufeff]/u;
export const keyOf = (s: string) => s.normalize('NFKC').trim().toLocaleLowerCase('en-US');
export function safeUrl(raw: string): string | null {
  if (!raw || raw.length > 4096 || CONTROL.test(raw) || /\s|\\/u.test(raw)) return null;
  const authority = /^https?:\/\/([^/?#]+)/i.exec(raw)?.[1];
  if (!authority || authority.includes('@')) return null;
  try {
    const url = new URL(raw);
    if (!['http:','https:'].includes(url.protocol) || url.username || url.password || !url.hostname || /[,\s]/u.test(url.hostname)) return null;
    return url.href;
  } catch { return null; }
}
export function validateAlias(input: unknown): Alias {
  if (!input || typeof input !== 'object') throw new Error('별칭 형식이 올바르지 않습니다.');
  const {name,url} = input as Partial<Alias>;
  if (typeof name !== 'string' || typeof url !== 'string') throw new Error('별칭과 주소는 텍스트여야 합니다.');
  const key = keyOf(name);
  if (!key || key.length > 64 || CONTROL.test(name) || !/^[\p{L}\p{N}_ -]+$/u.test(key)) throw new Error('별칭에는 문자, 숫자, 공백, -와 _만 사용할 수 있습니다.');
  const target = CONTROL.test(url) ? null : safeUrl(url.trim());
  if (!target) throw new Error('http 또는 https 주소만 허용합니다.');
  return {name:key,url:target};
}
export function validateAliases(input: unknown): Alias[] {
  if (!Array.isArray(input) || input.length > 500) throw new Error('최대 500개의 별칭 배열을 사용할 수 있습니다.');
  const result = input.map(validateAlias); const keys = new Set<string>();
  for (const a of result) { if (keys.has(a.name)) throw new Error(`중복 별칭: ${a.name}`); keys.add(a.name); }
  return result;
}
const HOST = /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}(?::[0-9]{1,5})?$/i;
// Correction is intentionally narrow: only the hostname, only allowlisted familiar TLDs.
const CORRECTABLE_TLDS = new Set(['com','net','org','io','dev','app','kr','co','me','life','edu','gov','au','uk','jp']);
function correctHost(host:string): string | null {
  // Do not fold arbitrary Unicode lookalikes into navigation targets.
  const normalized = host.replace(/[Ａ-Ｚａ-ｚ０-９－：]/g,c=>String.fromCharCode(c.charCodeAt(0)-0xfee0)).replace(/[。．｡,，]/g,'.');
  if (!HOST.test(normalized)) return null;
  if (normalized !== host && !CORRECTABLE_TLDS.has(normalized.split(':')[0].split('.').at(-1)!.toLowerCase())) return null;
  return normalized;
}
export function resolve(input: string, aliases: readonly Alias[] = DEFAULT_ALIASES): Resolution {
  const raw = input.trim();
  if (CONTROL.test(input) || input.length > 4096) return {kind:'blocked',label:'안전하지 않은 입력'};
  if (!raw) return {kind:'empty',label:''};
  // Explicit scheme first, so an unsafe scheme never becomes a navigation target.
  if (/^[a-z][a-z0-9+.-]*:/i.test(raw) && !/^[a-z0-9-]+(?:\.[a-z0-9-]+)+:\d+(?:[/?#]|$)/i.test(raw)) {
    const explicit = /^(https?:\/\/)([^/?#]+)(.*)$/i.exec(raw);
    if (explicit) {
      const corrected = correctHost(explicit[2]);
      if (corrected && corrected !== explicit[2]) {
        const url = safeUrl(explicit[1]+corrected+explicit[3]);
        if (url) return {kind:'corrected',url,label:raw};
      }
    }
    const url = safeUrl(raw); return url ? {kind:'url',url,label:raw} : {kind:'blocked',label:'지원하지 않는 주소 형식'};
  }
  const key = keyOf(raw); const matched = aliases.find(a=>keyOf(a.name)===key);
  if (matched) {const url=safeUrl(matched.url);return url ? {kind:'alias',url,label:matched.name} : {kind:'blocked',label:'잘못된 별칭 주소'};}
  if (/\s|\\/u.test(raw)) return {kind:'search',label:raw};
  const split = raw.search(/[/?#]/); const host = split<0?raw:raw.slice(0,split); const suffix = split<0?'':raw.slice(split);
  const normalized = correctHost(host);
  const changed = normalized !== host;
  if (normalized) {
    const url = safeUrl('https://'+normalized+suffix);
    if (url) return {kind:changed?'corrected':'url',url,label:raw};
  }
  return {kind:'search',label:raw};
}
export function isNavigation(r: Resolution): r is Extract<Resolution,{url:string}> { return 'url' in r; }
export function suggestions(input: string, aliases: readonly Alias[], limit=5): Alias[] {
  const k=keyOf(input); if(!k) return aliases.slice(0,limit);
  return aliases.filter(a=>keyOf(a.name).startsWith(k)&&keyOf(a.name)!==k).slice(0,limit);
}

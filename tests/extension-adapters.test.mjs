import {test} from 'node:test';
import assert from 'node:assert/strict';
import {navigate} from '../dist/extension/extension/src/navigation.js';
import {readAliases,saveAliases,STORAGE_KEY} from '../dist/extension/extension/src/storage.js';
import {DEFAULT_ALIASES} from '../dist/extension/core/resolver.js';
function mockChrome(initial={}) {
 const calls=[];let state=structuredClone(initial);
 globalThis.chrome={
  tabs:{update:async options=>{calls.push(['update',options])},create:async options=>{calls.push(['create',options]);return {id:42}}},
  search:{query:async options=>{calls.push(['search',options])}},
  storage:{local:{get:async key=>Object.hasOwn(state,key)?{[key]:structuredClone(state[key])}:{},set:async data=>{calls.push(['set',data]);state={...state,...structuredClone(data)}}}}
 };return calls;
}
test('alias opens current tab',async()=>{const calls=mockChrome();await navigate('유튜브',[...DEFAULT_ALIASES]);assert.deepEqual(calls,[['update',{url:'https://www.youtube.com/'}]])});
test('corrected URL opens foreground tab',async()=>{const calls=mockChrome();await navigate('youtube,com',[],'newForegroundTab');assert.deepEqual(calls,[['create',{url:'https://youtube.com/',active:true}]])});
test('URL opens background tab',async()=>{const calls=mockChrome();await navigate('naver.com',[],'newBackgroundTab');assert.deepEqual(calls,[['create',{url:'https://naver.com/',active:false}]])});
test('unknown phrase preserves configured search provider',async()=>{const calls=mockChrome();await navigate('유튜브 음악 추천',[]);assert.deepEqual(calls,[['search',{text:'유튜브 음악 추천',disposition:'CURRENT_TAB'}]])});
test('background search targets its new tab',async()=>{const calls=mockChrome();await navigate('unknown phrase',[],'newBackgroundTab');assert.deepEqual(calls,[['create',{active:false}],['search',{text:'unknown phrase',tabId:42}]])});
test('blocked and empty inputs invoke no browser navigation',async()=>{const calls=mockChrome();await assert.rejects(navigate('javascript:alert(1)',[]));await assert.rejects(navigate('',[]));assert.deepEqual(calls,[])});
test('default aliases are returned as independent copies',async()=>{mockChrome();const a=await readAliases();a[0].url='https://example.com/';assert.deepEqual(await readAliases(),DEFAULT_ALIASES)});
test('local storage accepts validated aliases and preserves empty dictionary',async()=>{const calls=mockChrome();await saveAliases([{name:' Blog ',url:'https://example.com'}]);assert.deepEqual(await readAliases(),[{name:'blog',url:'https://example.com/'}]);await saveAliases([]);assert.deepEqual(await readAliases(),[]);assert.equal(calls.length,2)});
test('invalid aliases never reach storage and corrupt data fails explicitly',async()=>{const calls=mockChrome({[STORAGE_KEY]:[{name:'x',url:'javascript:alert(1)'}]});await assert.rejects(readAliases());await assert.rejects(saveAliases([{name:'x',url:'file:///a'}]));assert.deepEqual(calls,[])});

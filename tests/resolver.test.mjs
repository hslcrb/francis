import {test} from 'node:test';import assert from 'node:assert/strict';import {resolve,validateAliases,validateAlias,suggestions,DEFAULT_ALIASES,safeUrl} from '../dist/extension/core/resolver.js';
const cases=[['유튜브','alias','https://www.youtube.com/'],['유튜','alias','https://www.youtube.com/'],['YouTube','alias','https://www.youtube.com/'],['  네이버  ','alias','https://www.naver.com/'],['ｙｔ','alias','https://www.youtube.com/'],['youtube,com','corrected','https://youtube.com/'],['youtube，com','corrected','https://youtube.com/'],['youtube。com','corrected','https://youtube.com/'],['youtube.com/watch?v=a,b','url','https://youtube.com/watch?v=a,b'],['youtube,com/watch?v=a,b','corrected','https://youtube.com/watch?v=a,b'],['https://youtube.com/?q=a,b','url','https://youtube.com/?q=a,b'],['유튜브 음악 추천','search'],['hello, world','search'],['foo,bar','search'],['youtube','alias','https://www.youtube.com/'],['unknown','search'],['','empty'],['javascript:alert(1)','blocked'],['file:///etc/passwd','blocked'],['data:text/html,x','blocked'],['https://a@b.com','blocked'],['https://a.com\\@b.com','blocked'],['https://a.com\n','blocked'],['a\u202eb.com','blocked'],['user@example.com','search'],['example.com:8080','url','https://example.com:8080/']];
for(const [input,kind,url] of cases)test(`resolve ${JSON.stringify(input)}`,()=>{const r=resolve(input);assert.equal(r.kind,kind);if(url)assert.equal(r.url,url)});
test('custom alias overrides built-ins when selected',()=>assert.equal(resolve('유튜브',[{name:'유튜브',url:'https://example.com/'}]).url,'https://example.com/'));
test('no partial auto redirect',()=>{assert.equal(resolve('유튜브노래').kind,'search');assert.ok(suggestions('유',DEFAULT_ALIASES).length)});
test('valid aliases / duplicate NFKC / malformed targets',()=>{assert.deepEqual(validateAlias({name:' Blog ',url:'https://example.com'}),{name:'blog',url:'https://example.com/'});assert.throws(()=>validateAliases([{name:'Ａ',url:'https://a.com'},{name:'a',url:'https://b.com'}]));assert.throws(()=>validateAlias({name:'x',url:'javascript:alert(1)'}));assert.throws(()=>validateAliases(null));assert.throws(()=>validateAliases(Array(501).fill({name:'x',url:'https://x.com'})));});
test('credential and backslash blocking',()=>{assert.equal(safeUrl('https://username:password@example.com'),null);assert.equal(safeUrl('https://a.com\\b'),null);assert.equal(safeUrl('ftp://a.com'),null);});
const edgeCases = [
 ['https://youtube,com/watch?v=a,b','corrected','https://youtube.com/watch?v=a,b'],
 ['http://youtube。com/a','corrected','http://youtube.com/a'],
 ['example.com/@channel','url','https://example.com/@channel'],
 ['example.com/?q=a@b','url','https://example.com/?q=a@b'],
 ['https:example.com','blocked'], ['https:///example.com','blocked'],
 ['https://@example.com','blocked'], ['\n','blocked'],
 ['ⓔxample,com','search'], ['foo,unknown','search'],
];
for(const [input,kind,url] of edgeCases)test(`edge ${JSON.stringify(input)}`,()=>{const r=resolve(input);assert.equal(r.kind,kind);if(url)assert.equal(r.url,url)});
test('alias rejects malformed scheme and trailing control',()=>{assert.throws(()=>validateAlias({name:'x',url:'https:example.com'}));assert.throws(()=>validateAlias({name:'x',url:'https://example.com\n'}));});

import {DEFAULT_ALIASES,resolve,isNavigation,suggestions,validateAlias,validateAliases,keyOf,type Alias} from '../../core/resolver.js';
import {readAliases,saveAliases} from './storage.js';
import {navigate} from './navigation.js';
const $=<T extends HTMLElement>(id:string)=>document.getElementById(id) as T;
const input=$<HTMLInputElement>('query'), form=$<HTMLFormElement>('launch'), status=$<HTMLElement>('status'), output=$<HTMLElement>('result'), matches=$<HTMLElement>('matches');
let aliases:Alias[]=[],active=-1,choices:Alias[]=[],editing:string|null=null,ready=false,busy=false,launching=false,syncVersion=0;
const report=(s:string)=>{status.textContent=s;};
function show(){
 const r=resolve(input.value,aliases);output.textContent=isNavigation(r)?`${r.kind==='corrected'?'교정':r.kind==='alias'?'별칭':'주소'} → ${r.url}`:r.kind==='search'?'기본 검색 엔진에서 검색':r.kind==='blocked'?r.label:'이름을 입력하면 주소가 나타나요.';
 choices=suggestions(input.value,aliases); matches.replaceChildren();active=-1;input.removeAttribute('aria-activedescendant');
 choices.forEach((a,i)=>{const b=document.createElement('button');b.type='button';b.className='match';b.id=`match-${i}`;b.setAttribute('role','option');b.setAttribute('aria-selected','false');b.tabIndex=-1;b.textContent=`${a.name}  ↗  ${a.url}`;b.addEventListener('click',()=>{input.value=a.name;active=-1;void launch();});matches.append(b);});
 input.setAttribute('aria-expanded',String(choices.length>0));
}
async function launch(){if(!ready||busy||launching)return;launching=true;try{await navigate(active>=0?choices[active].name:input.value,aliases,document.body.dataset.page==='popup'?'currentTab':'newForegroundTab');if(document.body.dataset.page==='popup')window.close();}catch(e){report(String((e as Error).message));}finally{launching=false;}}
input.addEventListener('input',show);input.addEventListener('keydown',e=>{if(e.isComposing||e.keyCode===229){if(e.key==='Enter')e.preventDefault();return;}if(e.key==='ArrowDown'||e.key==='ArrowUp'){if(!choices.length)return;e.preventDefault();active=active<0?(e.key==='ArrowDown'?0:choices.length-1):(active+(e.key==='ArrowDown'?1:-1)+choices.length)%choices.length;Array.from(matches.children).forEach((el,i)=>el.setAttribute('aria-selected',String(i===active)));input.setAttribute('aria-activedescendant',`match-${active}`);}if(e.key==='Escape'){input.value='';show();}});form.addEventListener('submit',e=>{e.preventDefault();void launch();});
$('manage')?.addEventListener('click',()=>void chrome.runtime.openOptionsPage());
const list=$<HTMLElement>('alias-list'),editor=$<HTMLFormElement>('editor'),nameInput=$<HTMLInputElement>('alias-name'),urlInput=$<HTMLInputElement>('alias-url');
function updateControls(){
 const locked=!ready||busy;input.disabled=locked;
 for(const el of document.querySelectorAll<HTMLButtonElement|HTMLInputElement>('#editor input,#editor button,#alias-list button,#export,#import,#restore'))el.disabled=locked;
}
function renderList(){if(!list)return;list.replaceChildren();for(const a of aliases){const row=document.createElement('li'),label=document.createElement('div'),title=document.createElement('strong'),url=document.createElement('small');title.textContent=a.name;url.textContent=a.url;label.append(title,url);const edit=document.createElement('button');edit.type='button';edit.textContent='수정';edit.setAttribute('aria-label',`${a.name} 수정`);edit.onclick=()=>{editing=a.name;nameInput.value=a.name;urlInput.value=a.url;$('save').textContent='변경 저장';nameInput.focus();};const del=document.createElement('button');del.type='button';del.textContent='삭제';del.setAttribute('aria-label',`${a.name} 삭제`);del.onclick=()=>void commit(aliases.filter(x=>x.name!==a.name));row.append(label,edit,del);list.append(row);} $('count').textContent=String(aliases.length);}
function resetEditor(){if(!editor)return;editing=null;editor.reset();$('save').textContent='별칭 추가';}
async function commit(next:Alias[]){
 if(!ready||busy)return;busy=true;updateControls();
 try{
  const fresh=await readAliases();
  if(JSON.stringify(fresh)!==JSON.stringify(aliases))throw Error('다른 창에서 별칭이 변경되었습니다. 목록을 확인하고 다시 시도하세요.');
  await saveAliases(next);aliases=next;resetEditor();report('이 기기에 저장했습니다.');
 }catch(e){report((e as Error).message);}finally{busy=false;await sync();}
}
editor?.addEventListener('submit',e=>{e.preventDefault();try{const a=validateAlias({name:nameInput.value,url:urlInput.value});if(aliases.some(x=>keyOf(x.name)===a.name&&x.name!==editing))throw Error('이미 등록된 별칭입니다.');void commit([...aliases.filter(x=>x.name!==editing),a]);}catch(err){report((err as Error).message);}});
$('cancel')?.addEventListener('click',resetEditor);$('restore')?.addEventListener('click',()=>{if(confirm('모든 별칭을 기본값으로 되돌릴까요?'))void commit(DEFAULT_ALIASES.map(a=>({...a})));});
$('export')?.addEventListener('click',()=>{if(!ready||busy)return;const url=URL.createObjectURL(new Blob([JSON.stringify(aliases,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='francis-aliases.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);});
$<HTMLInputElement>('import')?.addEventListener('change',async e=>{const file=(e.target as HTMLInputElement).files?.[0];if(!file)return;try{if(file.size>2_000_000)throw Error('파일이 너무 큽니다.');const imported=validateAliases(JSON.parse(await file.text()));if(confirm('현재 별칭을 가져온 목록으로 교체할까요?'))await commit(imported);}catch(err){report((err as Error).message);}finally{(e.target as HTMLInputElement).value='';}});
async function sync(){
 if(busy)return;const revision=++syncVersion;ready=false;updateControls();
 try{const fresh=await readAliases();if(revision!==syncVersion||busy)return;aliases=fresh;ready=true;renderList();show();}
 catch(e){if(revision===syncVersion)report((e as Error).message);}
 finally{if(revision===syncVersion)updateControls();}
}
chrome.storage.onChanged.addListener((_c,area)=>{if(area==='local')void sync();});void sync().then(()=>input.focus());

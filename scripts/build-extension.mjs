import {cpSync,mkdirSync,rmSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';
const root=fileURLToPath(new URL('../',import.meta.url));const dist=join(root,'dist/extension');
rmSync(dist,{recursive:true,force:true});mkdirSync(dist,{recursive:true});
execFileSync(process.platform==='win32'?'tsc.cmd':'tsc',['-p','extension/tsconfig.json'],{cwd:root,stdio:'inherit',shell:process.platform==='win32'});
cpSync(join(root,'extension/static'),dist,{recursive:true});
console.log('Built dist/extension');

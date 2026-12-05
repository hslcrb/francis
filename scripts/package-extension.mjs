import {readFileSync, readdirSync, mkdirSync, writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {join, relative, sep} from 'node:path';
import {crc32, deflateRawSync} from 'node:zlib';
import {createHash} from 'node:crypto';

const root=fileURLToPath(new URL('../',import.meta.url));
const source=join(root,'dist/extension'), output=join(root,'site/public/downloads');
const manifest=JSON.parse(readFileSync(join(source,'manifest.json'),'utf8'));
if(manifest.name!=='francis'||!/^\d+(\.\d+){1,3}$/.test(manifest.version))throw Error('Invalid francis manifest');
readFileSync(join(source,'LICENSE'));
function walk(dir){return readdirSync(dir,{withFileTypes:true}).sort((a,b)=>a.name<b.name?-1:a.name>b.name?1:0).flatMap(e=>{const p=join(dir,e.name);if(e.isDirectory())return walk(p);if(!e.isFile())throw Error('Non-regular file in extension');return [p]})}
const files=walk(source), local=[], central=[];
if(files.length>65535)throw Error('Too many files');
let offset=0;
for(const path of files){
 const name=Buffer.from(relative(source,path).split(sep).join('/')), data=readFileSync(path), packed=deflateRawSync(data,{level:9}), crc=crc32(data);
 const h=Buffer.alloc(30);h.writeUInt32LE(0x04034b50);h.writeUInt16LE(20,4);h.writeUInt16LE(0x800,6);h.writeUInt16LE(8,8);h.writeUInt16LE(33,12);h.writeUInt32LE(crc,14);h.writeUInt32LE(packed.length,18);h.writeUInt32LE(data.length,22);h.writeUInt16LE(name.length,26);
 const c=Buffer.alloc(46);c.writeUInt32LE(0x02014b50);c.writeUInt16LE(20,4);h.copy(c,6,4,26);c.writeUInt16LE(name.length,28);c.writeUInt32LE(offset,42);
 local.push(h,name,packed);central.push(c,name);offset+=h.length+name.length+packed.length;
}
const directory=Buffer.concat(central), end=Buffer.alloc(22);
end.writeUInt32LE(0x06054b50);end.writeUInt16LE(files.length,8);end.writeUInt16LE(files.length,10);end.writeUInt32LE(directory.length,12);end.writeUInt32LE(offset,16);
const zip=Buffer.concat([...local,directory,end]), filename='francis-'+manifest.version+'.zip';
mkdirSync(output,{recursive:true});writeFileSync(join(output,filename),zip);writeFileSync(join(output,filename+'.sha256'),createHash('sha256').update(zip).digest('hex')+'  '+filename+'\n');
console.log('Packaged '+filename+' ('+files.length+' files, '+zip.length+' bytes)');

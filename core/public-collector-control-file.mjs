import {lstatSync,readFileSync,writeFileSync,renameSync,unlinkSync,openSync,closeSync,fsyncSync,mkdtempSync,rmSync} from 'node:fs';
import {join,isAbsolute} from 'node:path';
// Dedicated private marker. It cannot restore an active collector.
export function collectorControlFile(dir){
 if(typeof dir!=='string'||!isAbsolute(dir))throw Error('Absolute control directory required');
 const p=join(dir,'atlas-public-collector-stop.json');
 function load(){
  const s=lstatSync(p,{throwIfNoEntry:false});if(!s)return null;
  if(!s.isFile()||s.isSymbolicLink()||(s.mode&0o077)!==0||s.size>4096)throw Error('Invalid control marker');
  return JSON.parse(readFileSync(p,'utf8'));
 }
 function sync(path){const fd=openSync(path,'r');try{fsyncSync(fd)}finally{closeSync(fd)}}
 function save(value){
  const stage=mkdtempSync(join(dir,'.collector-stop-')),tmp=join(stage,'marker.json');
  try{
   writeFileSync(tmp,JSON.stringify(value),{flag:'wx',mode:0o600});sync(tmp);renameSync(tmp,p);sync(dir);
  }finally{rmSync(stage,{recursive:true,force:true})}
 }
 return Object.freeze({load,save});
}

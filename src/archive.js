'use strict';
window.AtlasArchive=(()=>{
const key='atlas.research.sessions.v1';
const read=()=>{try{const a=JSON.parse(localStorage.getItem(key)||'[]');return Array.isArray(a)?a:[]}catch{return[]}};
function save(rows){if(!rows.length)return false;const a=read(),id=rows[0].session; if(typeof id!=='string')return false;const next=a.filter(s=>s.id!==id);next.push({id,at:new Date().toISOString(),rows:rows.slice(-1000)});try{localStorage.setItem(key,JSON.stringify(next.slice(-20)));return true}catch{return false}}
function clear(){try{localStorage.removeItem(key);return true}catch{return false}}
function exportJSON(payload,name){const url=URL.createObjectURL(new Blob([JSON.stringify(payload,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
return{read,save,clear,exportJSON};
})();
'use strict';
globalThis.AtlasStats=(()=>{
const valid=a=>a.filter(d=>Number.isInteger(d)&&d>=0&&d<=9);
const counts=a=>{const c=Array(10).fill(0);for(const d of valid(a))c[d]++;return c};
function describe(a){a=valid(a);const n=a.length,c=counts(a),p=c.map(v=>n?v/n:0);return{n,c,p,entropy:n?-p.reduce((s,v)=>s+(v?v*Math.log2(v):0),0):null,chi2:n?c.reduce((s,v)=>s+(v-n/10)**2/(n/10),0):null,expected:n/10,adequate:n>=50}}
function transitions(a){a=valid(a);const matrix=Array.from({length:10},()=>Array(10).fill(0));for(let i=1;i<a.length;i++)matrix[a[i-1]][a[i]]++;return matrix}
function runs(a){a=valid(a);let max=0,len=0,prev=null;for(const d of a){len=d===prev?len+1:1;max=Math.max(max,len);prev=d}return{last:len,max}}
function wilson(k,n){if(!n)return null;const p=k/n,z=1.95996398454,q=1+z*z/n,mid=(p+z*z/(2*n))/q,half=z*Math.sqrt((p*(1-p)+z*z/(4*n))/n)/q;return[Math.max(0,mid-half),Math.min(1,mid+half)]}
function outcomes(rows){const n=rows.length,k=rows.filter(r=>r.win).length;let run=0,maxLoss=0;for(const r of rows){run=r.win?0:run+1;maxLoss=Math.max(maxLoss,run)}return{n,k,loss:n-k,rate:n?k/n:null,ci:wilson(k,n),maxLoss}}
function groups(rows){const map=new Map();for(const r of rows){const key=[r.source||'local',r.market,r.c,r.b].join(' / ');if(!map.has(key))map.set(key,[]);map.get(key).push(r)}return [...map].map(([key,rows])=>({key,...outcomes(rows)}))}
return {describe,transitions,runs,wilson,outcomes,groups};
})();
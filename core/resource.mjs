// Private read-only telemetry: null means no valid measurement, never zero by default.
export function normalizeResources({rss,heapUsed,uptimeSeconds,files}={}){
 const valid=n=>Number.isSafeInteger(n)&&n>=0?n:null;
 const names=['database','wal','shm'],disk={};
 for(const name of names)disk[name]=valid(files?.[name]);
 const total=names.every(n=>disk[n]!==null)?names.reduce((a,n)=>a+disk[n],0):null;
 return {rssBytes:valid(rss),heapUsedBytes:valid(heapUsed),uptimeSeconds:valid(uptimeSeconds),databaseBytes:disk.database,walBytes:disk.wal,shmBytes:disk.shm,totalDatabaseBytes:Number.isSafeInteger(total)?total:null}
}

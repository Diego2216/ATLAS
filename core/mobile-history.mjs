// Read-only technical history; never forward raw event detail, account or session identifiers.
const labels=Object.freeze({feed_state:'Estado do feed registrado',tick_rejected:'Registro de dados recusado',discontinuity:'Descontinuidade de dados registrada'});
const allowed=new Set(Object.keys(labels));
export function projectMobileHistory(input,now=Date.now()){
 const base={schema:'atlas.mobile.history.v1',execution:'disabled',available:false,checkedAt:null,events:[],scope:'latest_50_technical_records'};
 if(!Number.isSafeInteger(now)||now<=0||!Array.isArray(input)||input.length>50)return base;
 const events=[];
 for(const row of input){
  if(!row||!allowed.has(row.kind)||!Number.isSafeInteger(row.at)||row.at<=0||row.at>now)continue;
  events.push({at:row.at,kind:row.kind,label:labels[row.kind]});
 }
 events.sort((a,b)=>b.at-a.at);
 return {...base,available:true,checkedAt:now,events};
}

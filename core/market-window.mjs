import '../src/analytics.js';

// History arrives oldest first. Never bridge a disconnect or a stored gap.
export function marketWindow(rows,session,generation) {
  const digits=[];
  for(let i=rows.length-1;i>=0 && digits.length<100;i--){
    const row=rows[i];
    if(row.session!==session || row.generation!==generation) break;
    if(!Number.isInteger(row.digit) || row.digit<0 || row.digit>9 ||
       !Number.isSafeInteger(row.epoch) || (i+1<rows.length && row.epoch>=rows[i+1].epoch)) break;
    digits.push(row.digit);
    if(row.gap) break;
  }
  digits.reverse();
  const {n,c,adequate,chi2}=globalThis.AtlasStats.describe(digits);
  const {last,max}=globalThis.AtlasStats.runs(digits);
  return {n,counts:c,last,max,chi2:adequate?chi2:null};
}

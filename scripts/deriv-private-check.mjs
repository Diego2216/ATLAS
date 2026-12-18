import {pathToFileURL} from 'node:url';
import {createDerivReader} from '../core/deriv-reader.mjs';

// Only explicitly requested account reads. Never print the broker response.
export async function checkAccount(args,reader) {
  const [mode]=args;
  const report={mode:['DEMO','REAL'].includes(mode)?mode:null,execution:'disabled'};
  try {
    if(args.length!==1 || !report.mode) return {...report,status:'INVALID_ARGUMENT'};
    if(!reader.configured(mode)) return {...report,status:'NOT_CONFIGURED'};
    const result=await reader.read(mode);
    if(result?.error || result?.mode!==mode || !Number.isFinite(result.balance) ||
       !Array.isArray(result.transactions) || !Number.isSafeInteger(result.checkedAt) ||
       typeof result.balanceChanged!=='boolean') return {...report,status:'UNVERIFIED'};
    return {...report,status:result.balanceChanged?'REVIEW_BALANCE':'READ_OK',checkedAt:result.checkedAt};
  } catch {
    return {...report,status:'UNVERIFIED'};
  } finally {
    reader.close();
  }
}

if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href){
  const report=await checkAccount(process.argv.slice(2),createDerivReader(process.env));
  console.log(JSON.stringify(report));
  process.exitCode=report.status==='READ_OK'?0:1;
}

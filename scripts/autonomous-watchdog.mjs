// Explicit observer process. Run outside the monitored host. No credentials or repair actions.
import {createWatchdog,probePublicCore} from '../core/autonomous-watchdog.mjs';
if(process.argv.length!==3||!['--once','--watch'].includes(process.argv[2])){
 console.error('Usage: node scripts/autonomous-watchdog.mjs --once|--watch');
 process.exitCode=2;
}else{
 const watchdog=createWatchdog();let busy=false;
 const report=()=>console.log(JSON.stringify(watchdog.snapshot()));
 async function poll(){if(busy)return;busy=true;try{watchdog.observe(await probePublicCore());}finally{busy=false;report();}}
 if(process.argv[2]==='--once')await poll();
 else{
  const probes=setInterval(()=>{void poll();},120000),reports=setInterval(report,15000);
  const stop=()=>{clearInterval(probes);clearInterval(reports);process.exit(0);};
  process.once('SIGINT',stop);process.once('SIGTERM',stop);report();await poll();
 }
}

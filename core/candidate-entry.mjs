// Candidate entry policy: technical Mobile only; legacy browser surfaces quarantined.
export function candidateEntry(path,method){
 if(path==='/'||path==='/login')return method==='GET'?{status:302,location:'/mobile/'}:{status:405,allow:'GET',error:'method'};
 if(path==='/terminal'||path.startsWith('/terminal/')||path==='/login-client.js'||path==='/src'||path.startsWith('/src/'))return {status:410,error:'legacy_surface_suspended'};
 return null;
}

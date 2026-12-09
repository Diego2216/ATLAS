// Local visual homologation only. Never use real credentials here.
import { createServer } from 'node:http';
import { randomBytes, scryptSync } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { createLogin } from '../core/login.mjs';
const host='127.0.0.1',port=8765,origin='http://'+host+':'+port;
const email='preview@example.invalid',password=randomBytes(18).toString('hex'),salt=randomBytes(16);
const hash=scryptSync(password,salt,64,{N:32768,r:8,p:1,maxmem:64*1024*1024});
const login=createLogin({ATLAS_LOGIN_EMAIL:email,ATLAS_LOGIN_PASSWORD_HASH:'scrypt-v1:'+salt.toString('hex')+':'+hash.toString('hex')},fileURLToPath(new URL('../',import.meta.url)),{localPreview:true});
const server=createServer(async(req,res)=>{
 if(req.headers.host!==host+':'+port||!req.url?.startsWith('/')||req.url.startsWith('//')){res.writeHead(403);res.end();return}
 try{if(!await login.handle(req,res,new URL(req.url,origin))){res.writeHead(404);res.end()}}
 catch{if(!res.headersSent)res.writeHead(500);res.end()}
});
server.on('error',()=>{console.error('Nao foi possivel iniciar a porta local 8765.');process.exitCode=1});
server.listen(port,host,()=>{console.log('ATLAS - HOMOLOGACAO VISUAL LOCAL (SEM INTEGRACOES EXTERNAS)');console.log('URL: '+origin);console.log('Email ficticio: '+email);console.log('Senha temporaria: '+password);console.log('Nao insira PATs reais. Use janela anonima. Ctrl+C encerra o servidor.')});

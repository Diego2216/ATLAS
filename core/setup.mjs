import { passwordHash } from './admin.mjs';
import { randomBytes } from 'node:crypto';
const mode=process.argv[2];
if(mode==='master'||mode==='read'){console.log(randomBytes(32).toString('hex'))}
else if(mode==='password'){let p='';for await(const x of process.stdin){p+=x;if(p.length>512)throw Error('Input too long')}console.log(await passwordHash(p.replace(/\r?\n$/,'')))}
else{console.error('Usage: node core/setup.mjs master|read|password (password from protected stdin)');process.exitCode=1}

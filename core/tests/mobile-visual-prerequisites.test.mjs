import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const html=readFileSync(new URL('../mobile.html',import.meta.url),'utf8');
const manifest=JSON.parse(readFileSync(new URL('../mobile-manifest.webmanifest',import.meta.url),'utf8'));
const style=html.match(/<style>([\s\S]*?)<\/style>/)?.[1]??'';
test('document declares Portuguese language and allows viewport zoom',()=>{
 assert.match(html,/<html lang="pt-BR">/);assert.match(html,/<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">/);
 assert.doesNotMatch(html,/user-scalable\s*=\s*no|maximum-scale\s*=/i);
});
test('layout declares safe area spacing and bounded responsive content',()=>{
 assert.match(style,/padding:max\(20px,env\(safe-area-inset-top\)\) 18px max\(24px,env\(safe-area-inset-bottom\)\)/);
 assert.match(style,/main\{max-width:520px;margin:auto\}/);assert.match(style,/\.metric\{[^}]*min-width:0/);assert.match(style,/overflow-wrap:anywhere/);
});
test('controls declare touch target height and visible keyboard focus',()=>{
 assert.match(style,/input,button,a\.button\{[^}]*min-height:46px/);
 assert.match(style,/button:focus-visible,input:focus-visible,a:focus-visible\{[^}]*outline:2px solid/);
});
test('login fields are labeled and use appropriate autocomplete',()=>{
 assert.match(html,/<label>E-mail<input id="email" type="email" autocomplete="username" required[^>]*><\/label>/);
 assert.match(html,/<label>Senha<input id="password" type="password" autocomplete="current-password" required[^>]*><\/label>/);
 assert.match(html,/<button id="enter"[^>]*type="submit">Entrar<\/button>/);
});
test('status announcements and technical lists have semantic labels',()=>{
 for(const id of ['message','alertsStatus','noticesStatus'])assert.match(html,new RegExp('id="'+id+'" role="status" aria-live="polite"'));
 for(const id of ['recoveryReasons','alertsList','noticesList','historyEvents','queryList'])assert.match(html,new RegExp('<ul id="'+id+'"[^>]*aria-label="[^"]+"'));
 assert.equal((html.match(/<h1>/g)??[]).length,1);assert.match(html,/<main>/);
});
test('PWA metadata matches the HTML language theme and local entry',()=>{
 assert.equal(manifest.lang,'pt-BR');assert.equal(manifest.display,'standalone');assert.equal(manifest.start_url,'/mobile/');assert.equal(manifest.scope,'/mobile/');
 assert.ok(html.includes('<meta name="theme-color" content="'+manifest.theme_color+'">'));assert.match(html,/<link rel="manifest" href="\/mobile\/manifest\.webmanifest">/);
});
function luminance(hex){return [0,2,4].map(i=>parseInt(hex.slice(i,i+2),16)/255).map(x=>x<=0.04045?x/12.92:((x+0.055)/1.055)**2.4).reduce((a,x,i)=>a+x*[0.2126,0.7152,0.0722][i],0)}
test('selected declared text and background colors meet project contrast target',()=>{
 const pairs=[['e8fff5','06100c'],['a4c8b7','06100c'],['a4c8b7','0a1d15'],['95e8c0','0a1d15'],['042016','20e7a0'],['ffffff','15372a'],['ffd7d7','39191b']];
 for(const [fg,bg] of pairs){assert.ok(style.includes('#'+fg)||fg==='ffffff'&&style.includes('#fff'));assert.ok(style.includes('#'+bg));const a=luminance(fg),b=luminance(bg);assert.ok((Math.max(a,b)+0.05)/(Math.min(a,b)+0.05)>=4.5,fg+'/'+bg)}
});

import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {Script} from 'node:vm';
const terminal=readFileSync(new URL('../core/terminal.html',import.meta.url),'utf8');
const adapter=readFileSync(new URL('../src/interface-next.js',import.meta.url),'utf8');
const css=readFileSync(new URL('../src/interface-next.css',import.meta.url),'utf8');
test('NEXT preserves original terminal markup and scripts exactly',()=>{
 const old=terminal.replace('<link rel="stylesheet" href="src/interface-next.css">','').replace('<script src="src/interface-next.js"></script>','');
 assert.equal(createHash('sha256').update(old).digest('hex'),'d036bbfb7cae4cf4d32a51cdc8bcfb4ffc90c83143fe8f42b2b28c4a8fa8f038');
 assert.equal(new Set([...old.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1])).size,262);
});
test('NEXT adapter syntax, element references and theme declarations',()=>{
 new Script(adapter);
 const ids=new Set([...terminal.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]));
 for(const m of adapter.matchAll(/\$\('([^']+)'\)/g))assert.ok(ids.has(m[1]),m[1]);
 for(const theme of ['aurora','emerald','quantum','titanium','nebula'])assert.ok(css.includes('data-next-theme='+theme));
 assert.ok(css.includes('data-account-mode=real'));
 assert.ok(css.includes('prefers-reduced-motion:reduce'));
 assert.doesNotMatch(adapter,/\bfetch\s*\(|\.request\s*\(|\bWebSocket\b|demoRunStart[^;\n]*\.click\s*\(/);
});

test('NEXT header, radar, market tape and palette expose presentation only',()=>{
 for(const token of ['--nx-control-h:36px','.nx-radar-arc[data-ok=true]','.nx-ticker','.nx-palette','.nx-view-enter','grid-template-areas:"ready state markets markets" "ready dist risk action"'])assert.ok(css.includes(token),token);
 for(const label of ['Command Center','Market Intelligence','Strategy Lab','Demo Control','Performance','Risk Center','System Health','Settings'])assert.ok(adapter.includes(label),label);
 for(const token of ["attr(radarArcs[i],'data-ok',String(ok))",'risk.match(','atlas:visual','demoRiskStatus','riskReady&&contractMatch','themeBtns','palette.showModal()'])assert.ok(adapter.includes(token),token);
 assert.doesNotMatch(adapter,/\bMath\.random\s*\(|\bfetch\s*\(|\bWebSocket\b/);
});

test('NEXT market cards do not depend on the legacy market card DOM',()=>{
 assert.match(adapter,/marketGrid=E\('section','nx-market-grid'\)/);
 assert.match(adapter,/marketGrid\.append\(target\)/);
 assert.match(adapter,/marketGrid\.append\(qualityCard\)/);
 assert.match(adapter,/status==='recente'/);
 assert.match(adapter,/marketGrid\.hidden=pref\.legacy/);
 assert.ok(css.includes('.nx-market-grid.nx-panel-on:not([hidden])'));
});
test('NEXT login Aurora is an inline presentation enhancement only',()=>{
 const login=readFileSync(new URL('../core/login.html',import.meta.url),'utf8');
 assert.match(login,/NEXT Aurora: visual-only login shell/);
 assert.match(login,/id="login" method="post" action="\/auth\/login"/);
 assert.match(login,/id="password" name="password" type="password"/);
 assert.match(login,/src="\/login-client\.js" defer/);
 assert.match(login,/prefers-reduced-motion:reduce/);
});

test('NEXT research, DEMO review, history and risk are separate presentation modules',()=>{
 for(const token of ['nx-lab-grid','nx-demo-review','nx-risk-grid','nx-perf-stats','nx-health-status'])assert.ok(adapter.includes(token),token);
 for(const token of ['Array(100).fill(0)','cells[a[i-1]*10+a[i]]++','observed?.status===\'recente\'','riskReady=!isReal&&deriv','AtlasDemoLedger?.LIMITS?.drawdown','isReal||!deriv||!usd.length'])assert.ok(adapter.includes(token),token);
 assert.doesNotMatch(adapter,/\$\('demoRunStart'\)\s*\.click\s*\(/);
 assert.ok(css.includes('nx-risk-arc'));
 assert.ok(css.includes('nx-heat-cell'));
});

test('NEXT motion and settings preserve exact values and respect reduced-motion preferences',()=>{
 for(const token of ['nx-settings-layout','nx-settings-info','nx-value-motion','prefers-reduced-motion: reduce','document.hidden','qualitySignature','clearInterval(ageTimer)','riskReady=!isReal&&deriv'])assert.ok(adapter.includes(token),token);
 assert.match(adapter,/e\.textContent=String\(v\)/);
 assert.match(adapter,/e\.getAttribute\(k\)!==v/);
 assert.ok(adapter.includes("age>15000?'Desatualizado':'Recebido recentemente'"));
 assert.match(adapter,/setInterval\(\(\)=>\{if\(!pref\.legacy&&!document\.hidden&&latest\?\.multi\)schedule\(\)\},1000\)/);
 assert.ok(css.includes('html.ui-eco .nx-on'));
 assert.ok(css.includes('[data-nx-view=settings]'));
});

test('NEXT task workspaces preserve original controls at normal browser zoom',()=>{
 for(const token of ["let labTab='overview',marketTab='overview'","const labScope=new Map(","const marketScope=new Map(","windowControl(labTabs,'window','Janela')","windowControl(marketTabs,'mmWindow','Janela')","scope.includes(current==='lab'?labTab:marketTab)"])assert.ok(adapter.includes(token),token);
 assert.ok(css.includes('nx-subnav.nx-panel-on'));
 assert.doesNotMatch(css,/\bzoom\s*:\s*(?:0?\.[0-9]+|[0-9]{1,2}%)/);
 const login=readFileSync(new URL('../core/login.html',import.meta.url),'utf8');
 assert.ok(login.includes('nx-login-network'));
 assert.ok(login.includes('body.active .nx-login-network{display:none}'));
 assert.ok(login.includes('aria-hidden="true" focusable="false"'));
});

test('RC08 login uses interactive canvas without changing the authentication flow',()=>{
 const html=readFileSync(new URL('../core/login.html',import.meta.url),'utf8');
 const client=readFileSync(new URL('../core/login-client.js',import.meta.url),'utf8');
 const marker='// RC08: decorative login network only.';
 assert.ok(client.includes(marker));
 const visual=client.slice(client.indexOf(marker));
 new Script(visual);
 assert.match(html,/<canvas id="nxLoginCanvas" class="nx-login-canvas" aria-hidden="true"><\/canvas>/);
 assert.doesNotMatch(html,/<g class="nx-network-(?:links|nodes)"/);
 for(const token of ['pointermove','pointerleave','requestAnimationFrame','cancelAnimationFrame','prefers-reduced-motion: reduce','visibilitychange','pagehide','pageshow','mouse.tx-mouse.x'])assert.ok(visual.includes(token),token);
 assert.doesNotMatch(visual,/\b(?:fetch|localStorage|sessionStorage|password|XMLHttpRequest|WebSocket)\b/);
 assert.match(html,/body\.active \.nx-login-canvas\{display:none\}/);
});

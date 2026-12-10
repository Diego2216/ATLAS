import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const source=readFileSync(new URL('../src/beta-validator062.js',import.meta.url),'utf8');
const vault=readFileSync(new URL('../src/beta-vault060.js',import.meta.url),'utf8');
test('GitHub manual connection verifies current report and keeps feedback visible',async()=>{
 const nodes=new Map(),memory=new Map(),calls=[],session='00000000-0000-4000-8000-000000000001';
 const $=id=>{if(!nodes.has(id))nodes.set(id,{value:'',checked:false,disabled:false,textContent:'',open:true,hidden:false,addEventListener(){},showModal(){this.open=true},close(){this.open=false},focus(){}});return nodes.get(id)};
 const localStorage={setItem:(k,v)=>memory.set(k,v),getItem:k=>memory.get(k)??null,key:i=>[...memory.keys()][i],get length(){return memory.size}};
 let failure=0;
 const sandbox={document:{getElementById:$},window:{addEventListener(){},dispatchEvent(){}},crypto:{randomUUID:()=>session},localStorage,AbortController,Event:class{},setTimeout:()=>1,clearTimeout(){},setInterval:()=>1,AtlasDemoAuth:{isAuthenticated:()=>true},AtlasValidatorSnapshot:()=>({feedPhase:'live',source:'public',market:'RDBEAR',contract:'OVER',barrier:2,running:true,window:120,age:50,paper:{active:false}}),fetch:async(url,opts)=>{calls.push({url,method:opts.method});if(failure)return{ok:false,status:failure};const body=url.endsWith('/issues?state=all&per_page=100')?[]:url.endsWith('/issues/999')&&opts.method==='GET'?{number:999,title:'ATLAS diagnóstico '+session}:url.endsWith('/issues')||url.endsWith('/issues/999')?{number:999}:{private:true,visibility:'private',has_issues:true,full_name:'Diego2216/ATLAS-DIAGNOSTICOS'};return{ok:true,json:async()=>body}}};
 runInNewContext(source,sandbox);
 sandbox.AtlasVaultGithub={unlocked:()=>true,save:async token=>sandbox.AtlasValidatorAuth.enable(token)};
 const pat='github_pat_FIXTURE_only_not_real';
 async function connect(consent=true,input=pat){$('validatorPat').value=input;$('validatorConsent').checked=consent;await $('validatorConnect').onclick();for(let i=0;i<40;i++)await Promise.resolve();return $('validatorDialogStatus').textContent}
 assert.match(await connect(true,'bad'),/Token inválido/);
 assert.match(await connect(false),/Marque/);
 assert.match(await connect(),/sincronizada/);
 assert.equal($('validatorDialog').open,true);
 assert.equal($('validatorState').textContent,'GITHUB ATIVO');
 const previous=calls.length;
 assert.match(await connect(),/sincronizada/);
 assert.ok(calls.length>previous);
 assert.equal(calls.at(-1).method,'PATCH');
 for(const code of [401,403,404,500]){failure=code;assert.match(await connect(),new RegExp(String(code)));assert.equal($('validatorDialog').open,true)}
 $('validatorSync').onclick();assert.match($('validatorStatus').textContent,/Aguarde/);
 assert.ok([...memory.values()].every(x=>!x.includes(pat)));
 assert.ok(vault.includes('gitEpoch++;activated=false;root.AtlasValidatorAuth?.pause();await activateGit();'));
});

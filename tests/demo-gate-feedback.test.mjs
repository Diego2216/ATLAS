import test from 'node:test';
import assert from 'node:assert/strict';
import '../src/beta-run056.js';
const g=globalThis.AtlasDemoRunRules.gateFeedback;
test('DEMO gate reports current blockers ahead of historical events',()=>{
 assert.equal(g(false,'Preparação: 9/10 ticks',true,'Teste DEMO concluído'),'Preparação: 9/10 ticks');
 assert.equal(g(false,'Emergência ativa',true,''),'Emergência ativa');
});
test('ready DEMO clearly distinguishes required consent from manual start',()=>{
 assert.equal(g(false,null,false,''),'Pré-requisitos verificados; confirme a autorização DEMO.');
 assert.equal(g(false,null,true,''),'Pré-requisitos verificados; início manual disponível.');
 assert.equal(g(false,null,false,'Teste DEMO concluído'),'Pré-requisitos verificados; confirme a autorização DEMO. · Último evento: Teste DEMO concluído');
});
test('active operation keeps current execution status',()=>{
 assert.equal(g(true,'Emergência ativa',false,'Aguardando liquidação'),'Aguardando liquidação');
 assert.equal(g(true,null,false,''),'Teste DEMO em andamento');
});

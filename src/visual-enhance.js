import {gsap} from 'gsap';
import {createChart,LineSeries,ColorType} from 'lightweight-charts';
import * as echarts from 'echarts/core';
import {BarChart,HeatmapChart} from 'echarts/charts';
import {GridComponent,TooltipComponent,VisualMapComponent} from 'echarts/components';
import {CanvasRenderer} from 'echarts/renderers';
import {createIcons,Monitor,Activity,Network,ChartNoAxesCombined,FlaskConical,History,ShieldCheck,RotateCcw,FileSearch,ClipboardList,Radio,Brain,Settings} from 'lucide';
import '@fontsource-variable/geist';
import '@fontsource-variable/geist-mono';
echarts.use([BarChart,HeatmapChart,GridComponent,TooltipComponent,VisualMapComponent,CanvasRenderer]);
const $=id=>document.getElementById(id);
const icons={Monitor,Activity,Network,ChartNoAxesCombined,FlaskConical,History,ShieldCheck,RotateCcw,FileSearch,ClipboardList,Radio,Brain,Settings};
const map={terminal:'monitor',ultra:'activity',cross:'network',differ:'chart-no-axes-combined',lab:'flask-conical',reports:'history',risk:'shield-check',replay:'rotate-ccw',review:'file-search',audit:'clipboard-list',quality:'radio',protocol:'brain',system:'settings'};
const media=matchMedia('(prefers-reduced-motion: reduce)');const motion=()=>!media.matches&&!document.documentElement.classList.contains('no-motion');
let distribution,digitChart,digitSeries,heat,previousPage=null,last=null,queued=false;
const categories=Array.from({length:10},(_,i)=>String(i));
const visible=id=>{const el=$(id);return el&&el.closest('.screen')?.classList.contains('active')};
function enhanceIcons(){for(const b of document.querySelectorAll('nav [data-page]')){if(b.querySelector('svg'))continue;const s=b.querySelector('span');if(s){s.textContent='';s.dataset.lucide=map[b.dataset.page]||'monitor'}}createIcons({icons,attrs:{'aria-hidden':'true','stroke-width':1.6}})}
function show(id){$(id).classList.add('ready')}
function hide(id){$(id).classList.remove('ready')}
function fallback(id,f){hide(id);$(f).style.removeProperty('display')}
function chartDistribution(d){if(!visible('atlasDistribution'))return;try{show('atlasDistribution');if(!distribution)distribution=echarts.init($('atlasDistribution'),null,{renderer:'canvas'});distribution.setOption({animation:false,grid:{left:30,right:12,top:14,bottom:25},tooltip:{trigger:'axis'},xAxis:{type:'category',data:categories,axisLabel:{color:'#90b2a7'},axisLine:{lineStyle:{color:'#214238'}}},yAxis:{type:'value',minInterval:1,axisLabel:{color:'#90b2a7'},splitLine:{lineStyle:{color:'#214238'}}},series:[{type:'bar',name:'Contagem',data:d.counts,itemStyle:{color:'#20e7a0',borderRadius:[3,3,0,0]},barMaxWidth:36}]});distribution.resize();$('bars').style.display='none'}catch{fallback('atlasDistribution','bars')}}
function chartDigits(d){if(!visible('atlasDigits'))return;try{show('atlasDigits');if(!digitChart){digitChart=createChart($('atlasDigits'),{autoSize:true,layout:{background:{type:ColorType.Solid,color:'#06110c'},textColor:'#90b2a7',attributionLogo:true},grid:{vertLines:{color:'#153128'},horzLines:{color:'#153128'}},timeScale:{visible:false},rightPriceScale:{borderVisible:false},handleScroll:false,handleScale:false});digitSeries=digitChart.addSeries(LineSeries,{color:'#20e7a0',lineWidth:2,priceLineVisible:false,lastValueVisible:false,priceFormat:{type:'price',precision:0,minMove:1},autoscaleInfoProvider:()=>({priceRange:{minValue:0,maxValue:9}})})}digitSeries.setData(d.sequence.map((value,i)=>({time:1700000000+i,value})));digitChart.timeScale().fitContent();$('digitTimeline').style.display='none';$('atlasAttribution').hidden=false}catch{fallback('atlasDigits','digitTimeline');$('atlasAttribution').hidden=true}}
function chartHeat(d){if(!visible('atlasHeatmap')||!d.matrix)return;try{show('atlasHeatmap');if(!heat)heat=echarts.init($('atlasHeatmap'));const cells=d.matrix.flatMap((row,y)=>row.map((v,x)=>[x,y,v]));heat.setOption({animation:false,tooltip:{position:'top',formatter:p=>'Anterior '+p.value[1]+' → seguinte '+p.value[0]+': '+p.value[2]},grid:{left:34,right:12,top:12,bottom:45},xAxis:{type:'category',data:categories,axisLabel:{color:'#90b2a7'}},yAxis:{type:'category',data:categories,inverse:true,axisLabel:{color:'#90b2a7'}},visualMap:{min:0,max:Math.max(1,...cells.map(c=>c[2])),calculable:false,orient:'horizontal',left:'center',bottom:0,textStyle:{color:'#90b2a7'},inRange:{color:['#081710','#1a6246','#20e7a0']}},series:[{type:'heatmap',data:cells,label:{show:true,color:'#e8fff5',fontSize:10}}]});heat.resize()}catch{hide('atlasHeatmap')}}
function update(d){enhanceIcons();if(previousPage!==d.page){const panel=document.querySelector('.screen.active');if(panel&&motion()){gsap.killTweensOf(panel);gsap.fromTo(panel,{opacity:.82,y:5},{opacity:1,y:0,duration:.24,ease:'power2.out',clearProps:'opacity,transform'})}previousPage=d.page}chartDistribution(d);chartDigits(d);chartHeat(d)}
function onVisual(e){last=e.detail;if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;if(last)update(last)})}
window.addEventListener('atlas:visual',onVisual);
const stopMotion=()=>{if(!motion())for(const p of document.querySelectorAll('.screen')){gsap.killTweensOf(p);gsap.set(p,{clearProps:'opacity,transform'})}};
media.addEventListener('change',stopMotion);$('motion')?.addEventListener('change',()=>queueMicrotask(stopMotion));
const obs=new ResizeObserver(()=>{if(visible('atlasDistribution'))distribution?.resize();if(visible('atlasHeatmap'))heat?.resize()});for(const id of ['atlasDistribution','atlasHeatmap'])obs.observe($(id));
enhanceIcons();$('atlasEngine').textContent='UI avançada · GSAP / ECharts / LWC';$('atlasEngine').classList.add('enhanced');
window.addEventListener('pagehide',()=>{obs.disconnect();distribution?.dispose();heat?.dispose();digitChart?.remove()},{once:true});

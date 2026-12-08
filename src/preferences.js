'use strict';
window.AtlasPreferences=(()=>{
const key='atlas.display.v1';
function get(){try{const v=JSON.parse(localStorage.getItem(key)||'{}');return{compact:v.compact===true,motion:v.motion!==false}}catch{return{compact:false,motion:true}}}
function apply(v){document.documentElement.classList.toggle('compact',v.compact);document.documentElement.classList.toggle('no-motion',!v.motion);try{localStorage.setItem(key,JSON.stringify(v))}catch{}}
return{get,apply};
})();
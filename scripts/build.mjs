import { build } from 'vite';
import { mkdir, cp, readFile, writeFile, rm } from 'node:fs/promises';
await rm('dist',{recursive:true,force:true});
await mkdir('dist/assets',{recursive:true});
await build({configFile:false,build:{outDir:'dist/assets',emptyOutDir:true,lib:{entry:'src/visual-enhance.js',name:'AtlasVisual',formats:['iife'],fileName:()=> 'visual.js',cssFileName:'visual'},rollupOptions:{output:{inlineDynamicImports:true}}}});
await cp('src','dist/src',{recursive:true});
await cp('archive','dist/archive',{recursive:true});
const html=await readFile('index.html','utf8');
await writeFile('dist/index.html',html.replace('</head>','<link rel="stylesheet" href="assets/visual.css"></head>').replace('</body>','<script defer src="assets/visual.js"></script></body>'));

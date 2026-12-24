// 快速測試（不開瀏覽器）：node node_test.js trial|izo|flow|bal|trade
const fs=require('fs');const P=()=>new Proxy(function(){},{get:(t,k)=>k===Symbol.toPrimitive?()=>0:k==='then'?undefined:k==='length'?0:k===Symbol.iterator?function*(){}:P(),set:()=>true,apply:()=>P(),construct:()=>P()});
const h=fs.readFileSync(__dirname+'/../index.html','utf8');let c='';for(const m of h.matchAll(/<script>([\s\S]*?)<\/script>/g))c+=m[1]+'\n';
c=c.replace('async function hitFoe(f,v,m){','async function hitFoe(f,v,m){if(!(v>=0)||!(f.hp>=0))throw Error("NaN "+JSON.stringify([f.n,f.hp,f.def,v,m,TW.b]));');let cnt=0;const T0=Date.now();
global.__tick=()=>{if(++cnt>3e5)throw Error('LOOP')};
c=c.replace('function ask(items,o={}){','function ask(items,o={}){__tick();__L.push(JSON.stringify(items.slice(0,4))+JSON.stringify(B&&B.foes.map(f=>[f.k,f.hp,f.mhp]))+"|"+o.title);').replace('function say(t,o={}){','function say(t,o={}){__tick();__L.push(t);');
global.__L=[];
const doc={title:'',addEventListener(){},createElement:()=>P(),getElementById:()=>P(),querySelector:()=>P(),querySelectorAll:()=>[],body:P(),documentElement:P(),fonts:P()};
const st={};const ls={getItem:k=>st[k]??null,setItem:(k,v)=>st[k]=v,removeItem(){}};
const t=process.argv[2];
global.devicePixelRatio=1;global.requestAnimationFrame=()=>0;global.performance=global.performance||{now:()=>Date.now()};global.Path2D=function(){};const win=global;win.window=global;
const f=new Function('document','localStorage','location','addEventListener','Image','navigator','matchMedia','requestAnimationFrame','screen','innerWidth','innerHeight','AudioContext',c);
setTimeout(()=>{},1);
process.on('uncaughtException',e=>{console.log('EXC',e.message,(e.stack||'').slice(0,300),__L.slice(-12));process.exit()});process.on('unhandledRejection',e=>{console.log('REJ',e.message,(e.stack||'').slice(0,400),__L.slice(-12));process.exit()});
f(doc,ls,{search:'?t='+t,protocol:'file:',hostname:'',href:''},()=>{},function(){return P()},P(),()=>({matches:false,addEventListener(){}}),()=>0,P(),800,448,function(){return P()});
const iv=setInterval(()=>{if(doc.title&&!doc.title.startsWith('RUN')){console.log(doc.title,cnt);process.exit()}if(Date.now()-T0>60000){console.log('TO',doc.title,cnt,__L.slice(-8));process.exit()}},200);

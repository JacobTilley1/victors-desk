/*
 * Does Friday Night Legacy still start after patching, and does the account
 * save actually sync?
 *
 *   npm i -D jsdom && npm run test:fnl
 *
 * This one needs a DOM: the whole point of the patch is boot ordering, and
 * you cannot check ordering without something that runs scripts. jsdom is
 * not a dependency of the site, so if it is absent this skips rather than
 * failing a clean checkout.
 */
import fs from 'node:fs';

let JSDOM, VirtualConsole;
try {
  ({ JSDOM, VirtualConsole } = await import('jsdom'));
} catch {
  console.log('jsdom not installed — skipping. Run `npm i -D jsdom` to enable this test.');
  process.exit(0);
}
const FILE='public/games/friday-night-legacy/index.html';
const html=fs.readFileSync(FILE,'utf8');
let pass=0,fail=0;
const ok=(n,c,x='')=>{c?(pass++,console.log('  PASS  '+n)):(fail++,console.log('  FAIL  '+n+'  '+x));};
const KEY='friday-night-legacy:save:v1';

function boot({cloud=null, local=null, localT=0, signedIn=true, failApi=false}={}) {
  const errs=[], calls=[];
  const vc=new VirtualConsole();
  vc.on('jsdomError', e=>errs.push(e.message.split('\n')[0]));
  const dom=new JSDOM(html,{runScripts:'dangerously',pretendToBeVisual:true,virtualConsole:vc,
    url:'https://victorsdesk.com/games/friday-night-legacy/',
    beforeParse(w){
      if(local!==null){ w.localStorage.setItem(KEY,local); w.localStorage.setItem(KEY+':t',String(localT)); }
      w.fetch=(url,opts)=>{
        calls.push({url:String(url),method:(opts&&opts.method)||'GET',body:opts&&opts.body});
        if(failApi) return Promise.reject(new Error('down'));
        if(!signedIn) return Promise.resolve({ok:false,status:401,json:()=>Promise.resolve(null)});
        if((opts&&opts.method)==='PUT') return Promise.resolve({ok:true,json:()=>Promise.resolve({ok:true})});
        return Promise.resolve({ok:true,json:()=>Promise.resolve(cloud?{value:cloud}:{value:null})});
      };
    }});
  return {dom,w:dom.window,errs,calls};
}
const wait=(ms)=>new Promise(r=>setTimeout(r,ms));

console.log('\n--- the game still starts ---');
{
  const {w,errs}=boot({signedIn:false});
  await wait(1600);
  const d=w.document;
  ok('no uncaught errors', errs.length===0, errs.slice(0,2).join(' | '));
  ok('the engine ran', !!d.getElementById('newGame'), 'new game button missing');
  ok('the deferred block did not execute as-is',
     d.getElementById('fnl-engine')?.getAttribute('type')==='text/fnl-boot');
  ok('a real script was injected beside it',
     [...d.querySelectorAll('script')].some(s=>!s.id && !s.type && s.text.includes('const KEY=')));
  ok('title screen intact', (d.body.innerHTML||'').includes('NEW GAME'));
}

console.log('\n--- signed out, it just works locally ---');
{
  const {w,errs,calls}=boot({signedIn:false});
  await wait(1600);
  ok('still boots on a 401', !!w.document.getElementById('newGame'));
  ok('it did try the account', calls.some(c=>c.url.includes('/api/games/saves')));
  ok('no crash', errs.length===0, errs[0]||'');
  w.localStorage.setItem(KEY,'{"day":3}');
  ok('local save still written', w.localStorage.getItem(KEY)==='{"day":3}');
}

console.log('\n--- a newer account save wins ---');
{
  const cloud=JSON.stringify({t:5000,v:'{"from":"cloud","day":9}'});
  const {w}=boot({cloud, local:'{"from":"local","day":2}', localT:1000});
  await wait(1600);
  ok('cloud save applied over the older local one',
     w.localStorage.getItem(KEY)==='{"from":"cloud","day":9}', w.localStorage.getItem(KEY));
  ok('and the stamp came with it', w.localStorage.getItem(KEY+':t')==='5000');
}

console.log('\n--- a stale account save never clobbers newer progress ---');
{
  const cloud=JSON.stringify({t:1000,v:'{"from":"cloud","day":2}'});
  const {w}=boot({cloud, local:'{"from":"local","day":9}', localT:5000});
  await wait(1600);
  ok('local progress kept', w.localStorage.getItem(KEY)==='{"from":"local","day":9}', w.localStorage.getItem(KEY));
}

console.log('\n--- a first-time player on a new device ---');
{
  const cloud=JSON.stringify({t:5000,v:'{"from":"cloud","day":12}'});
  const {w}=boot({cloud});
  await wait(1600);
  ok('the account save is pulled down', w.localStorage.getItem(KEY)==='{"from":"cloud","day":12}');
}

console.log('\n--- progress gets pushed up ---');
{
  const {w,calls}=boot({});
  await wait(1200);
  calls.length=0;
  w.localStorage.setItem(KEY,'{"day":7,"scene":"the_alarm"}');
  await wait(2200);
  const put=calls.find(c=>c.method==='PUT');
  ok('a PUT was sent', !!put, 'none');
  const body=put?JSON.parse(put.body):{};
  ok('to the right game and slot', body.game==='friday-night-legacy'&&body.key==='save', JSON.stringify(body).slice(0,60));
  const payload=put?JSON.parse(body.value):{};
  ok('carrying the save and a timestamp', payload.v==='{"day":7,"scene":"the_alarm"}'&&payload.t>0);
}

console.log('\n--- it does not spam the API ---');
{
  const {w,calls}=boot({});
  await wait(1200);
  calls.length=0;
  for(let i=0;i<8;i++) w.localStorage.setItem(KEY,'{"day":'+i+'}');
  await wait(2400);
  const puts=calls.filter(c=>c.method==='PUT');
  ok('eight rapid writes became one PUT', puts.length===1, String(puts.length));
  ok('and it carried the last value',
     puts.length===1 && JSON.parse(JSON.parse(puts[0].body).value).v==='{"day":7}');
  calls.length=0;
  w.localStorage.setItem(KEY,'{"day":7}');
  await wait(2200);
  ok('an unchanged save sends nothing', calls.filter(c=>c.method==='PUT').length===0);
}

console.log('\n--- other keys are untouched ---');
{
  const {w,calls}=boot({});
  await wait(1200);
  calls.length=0;
  w.localStorage.setItem('something:else','x');
  await wait(2000);
  ok('an unrelated key is not uploaded', calls.filter(c=>c.method==='PUT').length===0);
  ok('but it is still stored', w.localStorage.getItem('something:else')==='x');
}

console.log('\n--- the API being down cannot block the game ---');
{
  const {w,errs}=boot({failApi:true});
  await wait(2900);
  ok('it still boots', !!w.document.getElementById('newGame'));
  ok('quietly', errs.length===0, errs[0]||'');
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail?1:0);

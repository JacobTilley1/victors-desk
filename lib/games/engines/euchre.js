/* eslint-disable */
// @ts-nocheck
//
// Lifted verbatim from public/games/fourth-street-euchre.html.
//
// Verbatim is the whole point. The server is the referee for online tables,
// and a referee running slightly different rules from the players is worse
// than no referee. Do not tidy this file. If the game changes, re-extract it
// with outputs/extract_engines.mjs rather than hand-editing here.
//
// Source script block: 7528 bytes, SHA 4f871206e799b8a8.
(function(root,factory){const api=factory();if(typeof module==='object')module.exports=api;else root.Euchre=api;})(globalThis,()=>{
'use strict';
const suits=['S','H','C','D'], ranks=['9','10','J','Q','K','A'], symbols={S:'♠',H:'♥',C:'♣',D:'♦'}, same={S:'C',C:'S',H:'D',D:'H'}, names={S:'Spades',H:'Hearts',C:'Clubs',D:'Diamonds'};
const deck=()=>suits.flatMap(s=>ranks.map(r=>r+s)); const suit=c=>c.slice(-1), rank=c=>c.slice(0,-1), team=i=>i%2;
function random(n){const a=new Uint32Array(1),limit=4294967296-4294967296%n;do{globalThis.crypto.getRandomValues(a)}while(a[0]>=limit);return a[0]%n}
function shuffle(a=deck()){a=a.slice();for(let i=a.length-1;i>0;i--){let j=random(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
function effective(c,t){return rank(c)==='J'&&same[suit(c)]===t?t:suit(c)}
function power(c,t,lead){let s=effective(c,t),r=rank(c);return s===t?(r==='J'?(suit(c)===t?107:106):100+ranks.indexOf(r)):s===lead?20+ranks.indexOf(r):ranks.indexOf(r)}
function winner(cards,t){let l=effective(cards[0].card,t);return cards.reduce((a,b)=>power(b.card,t,l)>power(a.card,t,l)?b:a).seat}
function legal(hand,trick,t){if(!trick.length)return hand.slice();let l=effective(trick[0].card,t),m=hand.filter(c=>effective(c,t)===l);return m.length?m:hand.slice()}
function score(made,tricks,alone){return tricks<3?{team:1-made,points:2,label:'Euchred!'}:tricks===5?{team:made,points:alone?4:2,label:alone?'Lone hand sweep!':'March!'}:{team:made,points:1,label:'Made the call'}}
function create(players,options={}){let g={players,options:{stick:options.stick!==false,target:[5,7,10].includes(options.target)?options.target:10,difficulty:options.difficulty==='casual'?'casual':'club'},scores:[0,0],dealer:random(4),handNo:0,rev:0,log:[],phase:'new',trick:[],history:[],tricks:[0,0]};deal(g);return g}
function note(g,msg){g.log.push(msg);if(g.log.length>60)g.log.shift()}
function deal(g){let d=shuffle(),h=[[],[],[],[]],p=0;let pattern=random(2)?[2,3,2,3]:[3,2,3,2];for(let round=0;round<2;round++)for(let i=0;i<4;i++){let n=round?5-pattern[i]:pattern[i];h[(g.dealer+1+i)%4].push(...d.slice(p,p+n));p+=n}Object.assign(g,{hands:h,kitty:d.slice(20),up:d[20],trump:null,maker:null,alone:false,sitting:null,turn:(g.dealer+1)%4,bidRound:1,passes:0,phase:'bid',trick:[],history:[],tricks:[0,0],lastWinner:null,result:null,handNo:g.handNo+1,rev:g.rev+1});note(g,`Hand ${g.handNo} · ${g.players[g.dealer].name} deals.`)}
function next(g,i){do{i=(i+1)%4}while(i===g.sitting);return i}
function startPlay(g){g.phase='play';g.turn=next(g,g.dealer);g.trick=[]}
function options(g,i){if(i!==g.turn)return{};if(g.phase==='bid')return {pass:!(g.options.stick&&g.bidRound===2&&g.passes===3),suits:g.bidRound===1?[suit(g.up)]:suits.filter(s=>s!==suit(g.up))};if(g.phase==='discard')return{cards:g.hands[i].slice()};if(g.phase==='play')return{cards:legal(g.hands[i],g.trick,g.trump)};return{}}
function act(g,i,a){if(i!==g.turn||!a||typeof a!=='object')throw Error('Not your turn.');let o=options(g,i),p=g.players[i].name;
 if(g.phase==='bid'){if(a.type==='pass'&&o.pass){note(g,p+' passes.');g.passes++;if(g.passes===4){if(g.bidRound===1){g.bidRound=2;g.passes=0;g.turn=next(g,g.dealer);note(g,'The upcard is turned down. Call a different suit.')}else{g.dealer=(g.dealer+1)%4;deal(g)}}else g.turn=next(g,i)}else if(a.type==='call'&&o.suits.includes(a.suit)){g.trump=a.suit;g.maker=i;g.alone=a.alone===true;g.sitting=g.alone?(i+2)%4:null;note(g,`${p} calls ${names[g.trump]}${g.alone?' — going alone!':''}.`);if(g.bidRound===1){g.hands[g.dealer].push(g.kitty.shift());g.phase='discard';g.turn=g.dealer}else startPlay(g)}else throw Error('Invalid bid.');}
 else if(g.phase==='discard'){if(a.type!=='discard'||!o.cards.includes(a.card))throw Error('Choose a card to discard.');g.hands[i].splice(g.hands[i].indexOf(a.card),1);g.kitty.push(a.card);note(g,p+' discards face down.');startPlay(g)}
 else if(g.phase==='play'){if(a.type!=='play'||!o.cards.includes(a.card))throw Error('You must follow the led suit if possible.');g.hands[i].splice(g.hands[i].indexOf(a.card),1);g.trick.push({seat:i,card:a.card});if(g.trick.length===(g.alone?3:4)){let w=winner(g.trick,g.trump);g.lastWinner=w;g.tricks[team(w)]++;g.history.push({cards:g.trick.slice(),winner:w});note(g,`${g.players[w].name} wins trick ${g.history.length}.`);g.phase='trickEnd';g.turn=null}else g.turn=next(g,i)}else throw Error('Wait for the next hand.');g.rev++;return g}
function advance(g){if(g.phase==='trickEnd'){if(g.history.length===5){let s=score(team(g.maker),g.tricks[team(g.maker)],g.alone);g.scores[s.team]+=s.points;g.result=s;note(g,`${s.label} Team ${s.team===0?'Gold':'Blue'} +${s.points}.`);g.phase=g.scores.some(x=>x>=g.options.target)?'gameEnd':'handEnd';g.turn=null}else{g.turn=g.lastWinner;g.trick=[];g.phase='play'}}else if(g.phase==='handEnd'){g.dealer=(g.dealer+1)%4;deal(g)}else return false;g.rev++;return true}
function strength(h,t){let tr=h.filter(c=>effective(c,t)===t),side=h.filter(c=>effective(c,t)!==t);return tr.reduce((a,c)=>a+({J:suit(c)===t?3.0:2.6,A:1.85,K:1.35,Q:1.05,'10':.8,'9':.65}[rank(c)]),0)+side.filter(c=>rank(c)==='A').length*1.15+(tr.length>=2&&new Set(side.map(suit)).size<=1?.55:0)}
function discard(h,t){return h.slice().sort((a,b)=>keep(a,h,t)-keep(b,h,t))[0]}
function keep(c,h,t){if(effective(c,t)===t)return 50+power(c,t,t);if(rank(c)==='A')return 20;return ranks.indexOf(rank(c))+(h.filter(x=>effective(x,t)===suit(c)).length===1?-4:0)}
function ai(g,i){let h=g.hands[i],o=options(g,i),t=g.trump,casual=g.options.difficulty==='casual';if(g.phase==='bid'){let vals=o.suits.map(s=>{let hh=h.slice();if(g.bidRound===1&&i===g.dealer){hh.push(g.up);hh.splice(hh.indexOf(discard(hh,s)),1)}let v=strength(hh,s);if(g.bidRound===1&&i!==g.dealer)v+=team(i)===team(g.dealer)?.65:-.65;return{s,v,alone:strength(hh,s)>=8.6&&hh.filter(c=>effective(c,s)===s).length>=3}}).sort((a,b)=>b.v-a.v),b=vals[0];let threshold=(casual?4.0:4.7)+({'Mabel':.1,'Dutch':.45,'Rosie':-.45,'Ace':0}[g.players[i].name]||0);return b.v>=threshold||!o.pass?{type:'call',suit:b.s,alone:b.alone}:{type:'pass'}}
 if(g.phase==='discard')return{type:'discard',card:discard(h,t)};
 if(g.phase==='play'){let c=o.cards.slice(),tr=g.trick,l=tr.length?effective(tr[0].card,t):null;let cheap=(a,b)=>keep(a,h,t)-keep(b,h,t);c.sort(cheap);if(!tr.length){let trump=c.filter(x=>effective(x,t)===t),aces=c.filter(x=>effective(x,t)!==t&&rank(x)==='A');let pick=team(i)===team(g.maker)&&trump.length>=2?trump.sort((a,b)=>power(b,t,t)-power(a,t,t))[0]:aces[0]||c[0];return{type:'play',card:pick}}let w=winner(tr,t);if(team(w)===team(i))return{type:'play',card:c[0]};let can=c.filter(card=>winner([...tr,{seat:i,card}],t)===i).sort((a,b)=>power(a,t,l)-power(b,t,l));let last=tr.length===(g.alone?2:3);return{type:'play',card:can.length?(last||casual?can[0]:can[can.length-1]):c[0]}}
 return null}
function view(g,i){let o=options(g,i);return {players:g.players.map(p=>({name:p.name,bot:p.bot,persona:p.persona})),options:g.options,scores:g.scores.slice(),dealer:g.dealer,handNo:g.handNo,rev:g.rev,phase:g.phase,trump:g.trump,maker:g.maker,alone:g.alone,sitting:g.sitting,turn:g.turn,bidRound:g.bidRound,up:g.bidRound===1&&g.phase==='bid'?g.up:null,hand:g.hands[i].slice(),counts:g.hands.map(h=>h.length),trick:g.trick.slice(),history:g.history.slice(),tricks:g.tricks.slice(),lastWinner:g.lastWinner,result:g.result,log:g.log.slice(-12),legal:o,me:i}}
return {suits,ranks,symbols,names,deck,shuffle,random,suit,rank,effective,power,winner,legal,score,create,act,advance,ai,view,options};});

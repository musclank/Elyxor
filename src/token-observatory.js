const panel=document.querySelector('#token-terminal');
const rowsEl=document.querySelector('#token-rows');
const updatedEl=document.querySelector('#token-updated');
const statusEl=document.querySelector('#token-feed-status');
let refreshTimer=null;
const openPanel=()=>{panel.classList.add('open');panel.setAttribute('aria-hidden','false');loadTokens();};
const closePanel=()=>{panel.classList.remove('open');panel.setAttribute('aria-hidden','true');if(refreshTimer){clearInterval(refreshTimer);refreshTimer=null;}};
document.querySelectorAll('[data-action="market"]').forEach(button=>button.addEventListener('click',openPanel));
document.querySelector('#token-terminal-close').addEventListener('click',closePanel);
panel.addEventListener('click',e=>{if(e.target===panel)closePanel();});
document.querySelector('#token-refresh').addEventListener('click',loadTokens);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&panel.classList.contains('open'))closePanel();});
function marketNumber(v){const n=Number(v);if(!Number.isFinite(n)||n<=0)return '—';if(n>=1e9)return '$'+(n/1e9).toFixed(2)+'B';if(n>=1e6)return '$'+(n/1e6).toFixed(2)+'M';if(n>=1e3)return '$'+(n/1e3).toFixed(2)+'K';return '$'+n.toFixed(2);}
function tokenPrice(v){const n=Number(v);if(!Number.isFinite(n)||n<=0)return '—';if(n<.0001)return '$'+n.toExponential(2);if(n<1)return '$'+n.toPrecision(4);return '$'+n.toLocaleString('en-US',{maximumFractionDigits:4});}
function field(t,keys){for(const k of keys)if(t&&t[k]!==undefined&&t[k]!==null)return t[k];return null;}
function renderTokens(data){
 let list=Array.isArray(data)?data:(data.tokens||data.items||data.rows||data.result?.tokens||data.data?.tokens||data.data||data.result||[]);
 if(!Array.isArray(list)&&list&&typeof list==='object')list=Object.values(list);
 if(!Array.isArray(list)||!list.length){rowsEl.innerHTML='<tr><td colspan="6" class="token-empty">NO TOKEN RECORDS RETURNED. OPEN EXPLORER FOR THE FULL LIST.</td></tr>';return;}
 rowsEl.replaceChildren();
 list.slice(0,30).forEach(t=>{
  const name=String(field(t,['name','token_name','title'])||'Unknown token'),symbol=String(field(t,['symbol','ticker'])||'TOKEN');
  const address=String(field(t,['address','address_hash','contract_address','contract_address_hash','token_address','hash'])||'');
  const price=field(t,['price_usd','priceUsd','usd_price','price']),change=Number(field(t,['change_24h','price_change_24h','change24h','change']));
  const tr=document.createElement('tr'),asset=document.createElement('td');asset.className='token-asset';
  const b=document.createElement('b'),small=document.createElement('small');b.textContent=symbol.slice(0,18);small.textContent=name.slice(0,30);asset.append(b,small);
  const vals=[tokenPrice(price),Number.isFinite(change)?(change>0?'+':'')+change.toFixed(2)+'%':'—',marketNumber(field(t,['mcap','market_cap','marketCap','marketcap'])),marketNumber(field(t,['vol','volume_24h','volume24h','volume'])),field(t,['holders','holder_count','holders_count'])===null?'—':Number(field(t,['holders','holder_count','holders_count'])).toLocaleString('en-US')];
  tr.append(asset);vals.forEach((v,i)=>{const td=document.createElement('td');td.textContent=v;if(i===1&&Number.isFinite(change))td.className=change>=0?'positive':'negative';tr.append(td);});
  if(address){
   tr.className='token-clickable';
   tr.setAttribute('aria-label','Open '+name+' token on Elysium Explorer');
   const link=document.createElement('a');
   link.className='token-row-link';
   link.href='https://explorer.elysiumchain.tech/token/'+encodeURIComponent(address);
   link.target='_blank';
   link.rel='noopener noreferrer';
   link.setAttribute('aria-label','View '+name+' token on Elysium Explorer');
   link.textContent='↗';
   const action=document.createElement('td');action.className='token-open-cell';action.append(link);tr.append(action);
   tr.querySelector('.token-asset').style.cursor='pointer';
   tr.querySelector('.token-asset').addEventListener('click',()=>link.click());
  }
  rowsEl.append(tr);
 });
}
async function loadTokens(){
 rowsEl.innerHTML='<tr><td colspan="6" class="token-empty">SYNCING LIVE ELYSIUM TOKEN DATA…</td></tr>';updatedEl.textContent='UPDATING…';statusEl.textContent='SOURCE: ELYSCAN TOKEN INDEXER';
 try{const response=await fetch('https://elyscan.fun/api/tokens?kind=20&sort=mcap&p=1&n=30',{headers:{Accept:'application/json'},cache:'no-store'});if(!response.ok)throw Error('HTTP '+response.status);renderTokens(await response.json());updatedEl.textContent='UPDATED '+new Date().toLocaleTimeString('en-US',{hour:'2-digit',minute:'2-digit',second:'2-digit'});statusEl.textContent='INDEXER FEED · REFRESHED ON DEMAND';}
 catch{rowsEl.innerHTML='<tr><td colspan="6" class="token-empty">LIVE FEED UNAVAILABLE IN THIS SESSION.<br>USE OPEN EXPLORER TO VIEW CURRENT ELYSIUM TOKENS.</td></tr>';updatedEl.textContent='FEED OFFLINE';statusEl.textContent='CONNECTION ERROR · EXPLORER LINK AVAILABLE';}
 if(panel.classList.contains('open')&&!refreshTimer)refreshTimer=setInterval(loadTokens,30000);
}
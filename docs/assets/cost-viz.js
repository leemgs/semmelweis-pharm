/* Read-only view of the calculator's displayed annual range; no access to inputs/storage. */
(function(){
  'use strict';
  function parseRange(text){
    const m=text.trim().match(/^([\d,]+)만원\s*–\s*([\d,]+)만원$/);
    if(!m)return null;
    const lo=Number(m[1].replace(/,/g,'')),hi=Number(m[2].replace(/,/g,''));
    return Number.isSafeInteger(lo)&&Number.isSafeInteger(hi)&&lo>=0&&hi>=lo?[lo,hi]:null;
  }
  if(typeof module!=='undefined'&&module.exports)module.exports=parseRange;
  if(typeof document==='undefined')return;
  const body=document.getElementById('yearly-body'),plot=document.getElementById('annual-cost-bars');
  if(!body||!plot)return;
  function make(tag,cls,text){const e=document.createElement(tag);e.className=cls;if(text!==undefined)e.textContent=text;return e;}
  function render(){
    plot.textContent='';
    const data=Array.from(body.querySelectorAll('tr')).map(r=>[r.cells[0]?.textContent.trim(),parseRange(r.cells[6]?.textContent||'')]);
    if(!data.length||data.some(r=>!r[0]||!r[1])){plot.textContent='계산 결과가 표시되면 범위 그래프가 갱신됩니다.';return;}
    const max=Math.max(1,...data.map(r=>r[1][1]));
    data.forEach(([label,[lo,hi]])=>{
      const row=make('div','evidence-range'), title=make('b','',label), track=make('span','evidence-range-track');
      const minimum=make('i','evidence-min'), uncertainty=make('i','evidence-uncertainty');
      minimum.style.width=(100*lo/max)+'%';uncertainty.style.left=(100*lo/max)+'%';uncertainty.style.width=(100*(hi-lo)/max)+'%';
      track.setAttribute('aria-hidden','true');track.append(minimum,uncertainty);
      row.append(title,track,make('strong','',lo.toLocaleString('ko-KR')+'–'+hi.toLocaleString('ko-KR')));plot.append(row);
    });
  }
  new MutationObserver(render).observe(body,{childList:true,subtree:true,characterData:true});render();
})();

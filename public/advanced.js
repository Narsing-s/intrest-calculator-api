(() => {
  "use strict";
  const root = document.getElementById("pro-suite");
  if (!root) return;
  const STORE = "interest-pro-history-v1";
  const fmt = (value) => new Intl.NumberFormat("en-IN", { style:"currency", currency:"INR", maximumFractionDigits:2 }).format(Number(value) || 0);
  const num = (id) => Number(root.querySelector("#" + id)?.value);
  const field = (id,label,value,step="any") => '<div class="pro-field"><label for="'+id+'">'+label+'</label><input id="'+id+'" type="number" min="0" step="'+step+'" value="'+value+'" inputmode="decimal" required></div>';
  const select = (id,label,opts) => '<div class="pro-field"><label for="'+id+'">'+label+'</label><select id="'+id+'">'+opts.map(o=>'<option value="'+o[0]+'">'+o[1]+'</option>').join("")+'</select></div>';
  const valid = (...values) => values.every(v=>Number.isFinite(v) && v >= 0);
  const readHistory = () => { try { const v=JSON.parse(localStorage.getItem(STORE)||"[]"); return Array.isArray(v)?v.slice(0,50):[]; } catch { return []; } };
  const saveHistory = (entry) => { try { const items=readHistory(); items.unshift({...entry,createdAt:new Date().toISOString()}); localStorage.setItem(STORE,JSON.stringify(items.slice(0,50))); } catch {} };
  const nav = [
    ["emi","Loan & EMI"],["sip","SIP Planner"],["deposit","FD / RD"],["compare","Compare"],["history","History"]
  ];
  root.innerHTML = '<section class="pro-hero"><div class="pro-hero-top"><div><div class="pro-kicker">Financial planning suite</div><h2>Plan smarter. See the growth.</h2><div class="pro-muted">Loan, savings and investment projections in one place.</div></div><span class="pro-pill">Local-first · No account required</span></div></section><nav class="pro-nav" aria-label="Financial tools" role="tablist">'+nav.map((n,i)=>'<button type="button" role="tab" data-tab="'+n[0]+'" aria-selected="'+(i===0)+'">'+n[1]+'</button>').join("")+'</nav><div id="pro-content"></div>';
  const content = root.querySelector("#pro-content");
  let current = "emi";
  let lastRows = [];
  const panel = (title,desc,form,sideTitle="Projection") => '<div class="pro-layout"><section class="pro-panel"><h3>'+title+'</h3><div class="pro-muted">'+desc+'</div>'+form+'<div class="pro-actions"><button class="pro-btn primary" type="button" data-action="calculate">Calculate</button><button class="pro-btn" type="button" data-action="reset">Reset</button></div><div class="pro-error" role="status" aria-live="polite"></div></section><section class="pro-panel"><h3>'+sideTitle+'</h3><div class="pro-muted">Your results update after calculation.</div><div id="pro-output"><div class="pro-empty">Enter values and tap Calculate.</div></div></section></div>';
  const forms = {
    emi: () => panel("Loan EMI calculator","Estimate your monthly repayment and total loan cost.",'<div class="pro-fields">'+field("loan-principal","Loan amount (₹)",500000)+field("loan-rate","Annual interest rate (%)",9)+field("loan-years","Loan tenure (years)",5)+'</div>'),
    sip: () => panel("Monthly investment planner","Illustrative monthly contribution with monthly compounding.",'<div class="pro-fields">'+field("sip-monthly","Monthly investment (₹)",5000)+field("sip-rate","Expected annual return (%)",12)+field("sip-years","Investment period (years)",10)+'</div>'),
    deposit: () => panel("Fixed / recurring deposit planner","Compare a one-time deposit with monthly recurring savings.",'<div class="pro-fields">'+select("deposit-type","Deposit type",[["fd","Fixed deposit"],["rd","Recurring deposit"]])+field("deposit-amount","Deposit amount (₹)",100000)+field("deposit-rate","Annual interest rate (%)",7)+field("deposit-years","Tenure (years)",3)+select("deposit-frequency","Compounding frequency",[["1","Yearly"],["2","Half-yearly"],["4","Quarterly"],["12","Monthly"]])+'</div>'),
    compare: () => panel("Investment scenario comparison","Compare two compound-growth scenarios using the same starting principal.",'<div class="pro-fields">'+field("cmp-principal","Starting principal (₹)",100000)+field("cmp-rate-a","Scenario A rate (%)",7)+field("cmp-rate-b","Scenario B rate (%)",9)+field("cmp-years","Time (years)",5)+select("cmp-frequency","Compounding",[["1","Yearly"],["2","Half-yearly"],["4","Quarterly"],["12","Monthly"]])+'</div>',"Side-by-side comparison"),
    history: () => '<section class="pro-panel"><div class="pro-hero-top"><div><h3>Calculation history</h3><div class="pro-muted">Saved privately in this browser on this device.</div></div><div class="pro-actions"><button class="pro-btn" data-action="export">Export CSV</button><button class="pro-btn" data-action="clear-history">Clear history</button></div></div><div id="pro-history-list" class="pro-history"></div><p class="pro-note">History is stored in local browser storage. Clearing browser data or using another device may remove or hide it.</p></section>'
  };
  function showTab(tab) {
    current=tab;
    root.querySelectorAll("[data-tab]").forEach(b=>b.setAttribute("aria-selected",String(b.dataset.tab===tab)));
    content.innerHTML=forms[tab]();
    if(tab==="history") renderHistory();
  }
  function metric(label,value,primary=false) { return '<div class="pro-metric'+(primary?' primary-metric':'')+'"><span>'+label+'</span><strong>'+value+'</strong></div>'; }
  function chart(points) {
    if(!points.length) return "";
    const w=520,h=180,pad=22,max=Math.max(1,...points.map(x=>x.value));
    const coords=points.map((x,i)=>[pad+i*(w-2*pad)/Math.max(1,points.length-1),h-pad-(x.value/max)*(h-2*pad)]);
    const d=coords.map((p,i)=>(i?"L":"M")+p[0].toFixed(1)+" "+p[1].toFixed(1)).join(" ");
    const area=d+" L "+coords[coords.length-1][0]+" "+(h-pad)+" L "+coords[0][0]+" "+(h-pad)+" Z";
    return '<svg class="pro-chart" viewBox="0 0 '+w+' '+h+'" role="img" aria-label="Projected balance growth chart"><path class="axis" d="M'+pad+' '+pad+'V'+(h-pad)+'H'+(w-pad)+'"/><path class="area" d="'+area+'"/><path class="line" d="'+d+'"/></svg>';
  }
  function renderResult(title,metrics,points,rows,entry) {
    const output=root.querySelector("#pro-output");
    if(!output) return;
    output.innerHTML='<div class="pro-results">'+metrics.join("")+'</div>'+chart(points)+(rows?'<div class="pro-table-wrap"><table class="pro-table"><thead><tr><th>Period</th><th>Opening</th><th>Interest</th><th>Closing</th></tr></thead><tbody>'+rows.map(r=>'<tr><td>'+r.period+'</td><td>'+fmt(r.opening)+'</td><td>'+fmt(r.interest)+'</td><td>'+fmt(r.closing)+'</td></tr>').join("")+'</tbody></table></div>':"")+'<div class="pro-actions"><button class="pro-btn" data-action="report">Print / Save PDF</button><button class="pro-btn" data-action="export-result">Export CSV</button></div><p class="pro-note">Illustrative estimate only. Actual rates, taxes, fees, lender rules and deposit terms may change the result. Not financial advice.</p>';
    lastRows=rows||[];
    saveHistory({type:current,title,summary:entry,rows:lastRows});
  }
  function fail(message) { const e=root.querySelector(".pro-error"); if(e)e.textContent=message; }
  function calculate() {
    const out=root.querySelector("#pro-output"); if(out)out.innerHTML='<div class="pro-empty">Calculating…</div>';
    if(current==="emi") {
      const p=num("loan-principal"),r=num("loan-rate"),years=num("loan-years");
      if(!valid(p,r,years)||p<=0||years<=0||years>50||r>100){fail("Enter a positive loan amount, a rate up to 100%, and a tenure up to 50 years.");return;}
      const months=Math.round(years*12),mr=r/1200;
      const emi=mr===0?p/months:p*mr*Math.pow(1+mr,months)/(Math.pow(1+mr,months)-1);
      let balance=p,rows=[],points=[{value:p}];
      for(let y=1;y<=years;y++){let opening=balance,interest=0;for(let m=0;m<12&&balance>0;m++){const i=balance*mr;interest+=i;balance=Math.max(0,balance-(emi-i));}rows.push({period:"Year "+y,opening,interest,closing:balance});points.push({value:balance});}
      const total=emi*months,interest=total-p;
      renderResult("Loan estimate",[metric("Monthly EMI",fmt(emi),true),metric("Total interest",fmt(interest)),metric("Total repayment",fmt(total)),metric("Principal",fmt(p))],points,rows,{principal:p,rate:r,tenure:years,emi,total,interest});
    } else if(current==="sip") {
      const monthly=num("sip-monthly"),rate=num("sip-rate"),years=num("sip-years");
      if(!valid(monthly,rate,years)||monthly<=0||years<=0||years>60||rate>100){fail("Enter a monthly amount, a rate up to 100%, and a period up to 60 years.");return;}
      const months=Math.round(years*12),m=rate/1200;let balance=0,rows=[],points=[{value:0}];
      for(let y=1;y<=years;y++){let opening=balance,invested=0;for(let k=0;k<12;k++){balance=(balance+monthly)*(1+m);invested+=monthly;}rows.push({period:"Year "+y,opening,interest:balance-opening-invested,closing:balance});points.push({value:balance});}
      const invested=monthly*months,returns=balance-invested;
      renderResult("Monthly investment projection",[metric("Estimated value",fmt(balance),true),metric("Invested amount",fmt(invested)),metric("Estimated growth",fmt(returns)),metric("Monthly contribution",fmt(monthly))],points,rows,{monthly,rate,tenure:years,invested,returns,finalValue:balance});
    } else if(current==="deposit") {
      const type=root.querySelector("#deposit-type").value,p=num("deposit-amount"),r=num("deposit-rate"),years=num("deposit-years"),n=num("deposit-frequency");
      if(!valid(p,r,years,n)||p<=0||years<=0||years>50||r>100){fail("Enter valid deposit details. Rate must be 100% or lower and tenure 50 years or less.");return;}
      const periods=Math.round(years*n),ratePer=r/100/n;let amount=p,rows=[],points=[{value:p}],opening=p;
      if(type==="fd"){for(let y=1;y<=years;y++){opening=amount;amount=p*Math.pow(1+ratePer,n*y);rows.push({period:"Year "+y,opening,interest:amount-opening,closing:amount});points.push({value:amount});}}
      else {const monthly=p,rm=r/1200,months=years*12;amount=rm===0?monthly*months:monthly*((Math.pow(1+rm,months)-1)/rm)*(1+rm);let bal=0;for(let y=1;y<=years;y++){opening=bal;for(let m=0;m<12;m++)bal=(bal+monthly)*(1+rm);rows.push({period:"Year "+y,opening,interest:bal-opening-monthly*12,closing:bal});points.push({value:bal});}amount=bal;}
      const invested=type==="fd"?p:p*years*12,interest=amount-invested;
      renderResult(type==="fd"?"Fixed deposit estimate":"Recurring deposit estimate",[metric("Maturity value",fmt(amount),true),metric("Total interest",fmt(interest)),metric("Amount invested",fmt(invested)),metric("Tenure",years+" years")],points,rows,{type,principal:p,rate:r,tenure:years,frequency:n,maturity:amount,interest,invested});
    } else if(current==="compare") {
      const p=num("cmp-principal"),a=num("cmp-rate-a"),b=num("cmp-rate-b"),years=num("cmp-years"),n=num("cmp-frequency");
      if(!valid(p,a,b,years,n)||p<=0||years<=0||years>60||a>100||b>100){fail("Enter valid comparison values. Rates must be up to 100% and tenure up to 60 years.");return;}
      const A=p*Math.pow(1+a/100/n,n*years),B=p*Math.pow(1+b/100/n,n*years),winner=A>=B?"Scenario A":"Scenario B";
      renderResult("Scenario comparison",[metric("Scenario A value",fmt(A)),metric("Scenario B value",fmt(B)),metric("Higher projected value",winner+" · "+fmt(Math.max(A,B)),true),metric("Difference",fmt(Math.abs(A-B)))],[{value:p},{value:A},{value:B}],null,{principal:p,rateA:a,rateB:b,tenure:years,frequency:n,valueA:A,valueB:B,winner});
    }
  }
  function renderHistory() {
    const el=root.querySelector("#pro-history-list");if(!el)return;
    const items=readHistory();
    el.innerHTML=items.length?items.map((x,i)=>'<div class="pro-history-item"><div><strong>'+String(x.title||x.type||"Calculation").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]))+'</strong><span class="pro-muted">'+new Date(x.createdAt).toLocaleString("en-IN")+'</span></div><strong>'+fmt(x.summary?.finalValue??x.summary?.maturity??x.summary?.total??x.summary?.emi??x.summary?.valueA??0)+'</strong></div>').join(""):'<div class="pro-empty">No saved calculations yet. Run a projection to see it here.</div>';
  }
  function csv(rows) {
    const data=rows.length?rows:[{period:"Summary",...((readHistory()[0]||{}).summary||{})}];
    const keys=[...new Set(data.flatMap(Object.keys))];
    const quote=v=>'"'+String(v??"").replace(/"/g,'""')+'"';
    const text=[keys.map(quote).join(","),...data.map(r=>keys.map(k=>quote(r[k])).join(","))].join("\n");
    const blob=new Blob([text],{type:"text/csv;charset=utf-8"}),url=URL.createObjectURL(blob),a=document.createElement("a");
    a.href=url;a.download="interest-calculator-report.csv";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  root.addEventListener("click",e=>{
    const tab=e.target.closest("[data-tab]");if(tab){showTab(tab.dataset.tab);return;}
    const action=e.target.closest("[data-action]")?.dataset.action;if(!action)return;
    if(action==="calculate"){calculate();return;}
    if(action==="reset"){showTab(current);return;}
    if(action==="report"){window.print();return;}
    if(action==="export-result"){csv(lastRows);return;}
    if(action==="export"){csv(readHistory().map(x=>({date:x.createdAt,type:x.type,...(x.summary||{})})));return;}
    if(action==="clear-history"){if(confirm("Clear calculation history saved on this device?")){try{localStorage.removeItem(STORE);}catch{}renderHistory();}return;}
  });
  showTab("emi");
})();
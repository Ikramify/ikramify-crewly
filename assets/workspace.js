(function(){
  "use strict";
  const root=document.querySelector(".crew-workspace");
  if(!root||typeof KK==="undefined")return;
  const words={
    agents:["Agent workspace","Agent workspace","ایجنٹ ورک اسپیس"],
    agentTitle:["Your AI team","Aap ki AI team","آپ کی AI ٹیم"],
    agentIntro:["Choose a specialist, give it a task and review the result in your browser workspace.","Agent chunein, task dein aur nateeja apne browser mein dekhein.","ایجنٹ منتخب کریں، کام دیں اور نتیجہ اپنے براؤزر میں دیکھیں۔"],
    flowTitle:["Workflow control center","Workflow control center","ورک فلو کنٹرول سینٹر"],
    flowIntro:["Manage workflow settings and run a preview of each step using your local workspace data.","Workflow ki settings badlein aur apne local data se har step ka preview chalayein.","ورک فلو کی ترتیبات بدلیں اور مقامی ڈیٹا سے ہر مرحلے کا پیش نظارہ چلائیں۔"],
    local:["Local workspace","Local workspace","مقامی ورک اسپیس"],
    localNote:["Actions use data stored in this browser.","Actions isi browser ke data par hotay hain.","یہ کام اسی براؤزر میں محفوظ ڈیٹا استعمال کرتے ہیں۔"],
    choose:["Choose an agent","Agent chunein","ایجنٹ منتخب کریں"],
    active:["Active","Chalu","فعال"], paused:["Paused","Ruka hua","روکا ہوا"],
    pause:["Pause agent","Agent rokein","ایجنٹ روکیں"], resume:["Resume agent","Agent chalu karein","ایجنٹ فعال کریں"],
    task:["Task console","Task console","کام کا کنسول"], smart:["Smart routing","Smart routing","خودکار انتخاب"],
    smartDesc:["Let Crewly choose the agent for your task.","Crewly ko task ke liye agent chunne dein.","Crewly کو اپنے کام کے لیے ایجنٹ منتخب کرنے دیں۔"],
    smartLabel:["Describe a task","Task likhein","کام لکھیں"], smartRun:["Route and run","Agent chunein aur chalayein","منتخب کر کے چلائیں"],
    send:["Run task","Task chalayein","کام چلائیں"], example:["Load example","Misal bharein","مثال درج کریں"],
    result:["Task history","Task ki history","کام کی تاریخ"], empty:["Run a task to see its result here.","Nateeja dekhne ke liye task chalayein.","نتیجہ دیکھنے کے لیے کام چلائیں۔"],
    writeNote:["Running a task can update this browser's workspace.","Task chalane se isi browser ka data update ho sakta hai.","کام چلانے سے اس براؤزر کا ڈیٹا بدل سکتا ہے۔"],
    input:["Enter a task","Task likhein","کام لکھیں"], runningOff:["This agent is paused. Resume it to run tasks.","Agent ruka hua hai. Pehle chalu karein.","یہ ایجنٹ رکا ہوا ہے۔ پہلے فعال کریں۔"],
    flow:["Workflow","Workflow","ورک فلو"], enabled:["Enabled","Chalu","فعال"], disabled:["Disabled","Band","غیر فعال"],
    run:["Run preview","Preview chalayein","پیش نظارہ چلائیں"], log:["Execution log","Execution log","عمل کی تفصیل"],
    logEmpty:["Run a preview to see its steps here.","Steps dekhne ke liye preview chalayein.","مراحل دیکھنے کے لیے پیش نظارہ چلائیں۔"],
    flowNote:["Previews generate local results. Scheduled runs and external messages require an integration.","Preview local nateeja banata hai. Schedule aur bahar messages ke liye integration chahiye.","پیش نظارہ مقامی نتیجہ بناتا ہے۔ شیڈول اور بیرونی پیغامات کے لیے انضمام درکار ہے۔"],
    trigger:["Input","Input","ان پٹ"], output:["Result","Nateeja","نتیجہ"],
    sales:["Sales Agent","Sales Agent","سیلز ایجنٹ"], khata:["Ledger Agent","Khata Agent","کھاتہ ایجنٹ"],
    marketing:["Marketing Agent","Marketing Agent","مارکیٹنگ ایجنٹ"], support:["Support Agent","Support Agent","سپورٹ ایجنٹ"], manager:["Manager Agent","Manager Agent","مینیجر ایجنٹ"],
    salesDesc:["Record orders and review sales.","Orders likhein aur sales dekhein.","آرڈرز درج کریں اور فروخت دیکھیں۔"],
    khataDesc:["Record credit and payments, check balances.","Udhaar aur payments likhein, balance dekhein.","ادھار اور ادائیگیاں درج کریں، بقایا دیکھیں۔"],
    marketingDesc:["Draft promotional posts and offers.","Posts aur offers ke drafts banayein.","تشہیری پوسٹس اور آفرز کے مسودے بنائیں۔"],
    supportDesc:["Draft answers to common customer questions.","Customer ke aam sawalon ka jawab banayein.","عام کسٹمر سوالات کے جواب تیار کریں۔"],
    managerDesc:["Summarize business activity in reports.","Business activity ki reports banayein.","کاروباری سرگرمی کی رپورٹ بنائیں۔"],
    orderConfirm:["Order confirmation","Order confirmation","آرڈر کی تصدیق"],
    udhaarReminder:["Credit reminder","Udhaar reminder","ادھار کی یاد دہانی"],
    dailyReport:["Daily report","Daily report","روزانہ رپورٹ"],
    lowStock:["Stock check","Stock check","اسٹاک کی جانچ"],
    welcome:["Customer welcome","Customer welcome","کسٹمر کا استقبال"],
    orderDesc:["Prepare a confirmation for the latest order.","Aakhri order ka confirmation tayar karein.","تازہ آرڈر کی تصدیق تیار کریں۔"],
    creditDesc:["Draft reminders for customers with pending balances.","Pending balance ke reminders banayein.","بقایا رکھنے والے کسٹمرز کی یاد دہانیاں بنائیں۔"],
    reportDesc:["Generate a daily summary from saved activity.","Saved activity se rozana report banayein.","محفوظ سرگرمی سے روزانہ رپورٹ بنائیں۔"],
    stockDesc:["Review top-selling items for a manual stock check.","Zyada bikne wali item ka stock check karein.","زیادہ بکنے والی اشیا کا اسٹاک چیک کریں۔"],
    welcomeDesc:["Prepare a welcome message for the latest customer.","Naye customer ka welcome message banayein.","تازہ کسٹمر کے لیے خوش آمدید کا پیغام بنائیں۔"],
    latestOrder:["Latest order","Aakhri order","تازہ آرڈر"], message:["Message draft","Message draft","پیغام کا مسودہ"],
    balances:["Pending balances","Pending balances","بقایا رقم"], reminders:["Reminder drafts","Reminder drafts","یاد دہانی کے مسودے"],
    activity:["Local activity","Local activity","مقامی سرگرمی"], summary:["Daily summary","Daily summary","روزانہ خلاصہ"],
    stock:["Top item","Top item","نمایاں شے"], review:["Manual review","Khud review karein","دستی جائزہ"],
    customer:["Latest customer","Aakhri customer","تازہ کسٹمر"], responsibilities:["Responsibilities","Zimmedariyan","ذمہ داریاں"],supported:["Supported actions","Supported actions","معاون کام"],tryExample:["Try an example","Misal try karein","مثال آزمائیں"],emptyTask:["Please enter a task first.","Pehle task likhein.","پہلے کام لکھیں۔"],localPreview:["Local preview only — no external message is sent.","Sirf local preview — bahar message nahi bheja jata.","صرف مقامی پیش نظارہ — بیرونی پیغام نہیں بھیجا جاتا۔"],welcomeDraft:["Welcome draft","Welcome draft","استقبالیہ مسودہ"]
  };
  const idx=()=>({en:0,roman:1,urdu:2}[KK.getLang?KK.getLang():"en"]||0);
  const tr=k=>(words[k]||[k])[idx()]||k;
  const icons={
    sales:'<path d="M3 4h2l2 12h12l2-9H6M9 20h.01M18 20h.01"/>',
    khata:'<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 8h6M9 12h6M9 16h4"/>',
    marketing:'<path d="m3 10 16-6v15L3 13zM7 15l2 6h4l-2-5"/>',
    support:'<path d="M21 11a8 8 0 0 1-8 8H8l-5 3 1-6a8 8 0 1 1 17-5Z"/>',
    manager:'<path d="M4 20V10m6 10V5m6 15v-7m5 7H2"/>',
    orderConfirm:'<path d="m5 12 4 4L19 6"/>',
    udhaarReminder:'<path d="M18 8a6 6 0 0 0-12 0c0 8-3 8-3 10h18c0-2-3-2-3-10M9 21h6"/>',
    dailyReport:'<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M8 15v-3m4 3V8m4 7v-5"/>',
    lowStock:'<path d="m3 7 9-4 9 4v10l-9 4-9-4zM3 7l9 5 9-5m-9 5v9"/>',
    welcome:'<circle cx="9" cy="8" r="3"/><path d="M3 20v-2a6 6 0 0 1 12 0v2m3-12v6m-3-3h6"/>'
  };
  function el(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e;}
  function icon(k){const e=el("span","cw-icon");e.setAttribute("aria-hidden","true");e.innerHTML='<svg viewBox="0 0 24 24">'+(icons[k]||"")+'</svg>';return e;}
  function button(label,cls,fn){const b=el("button",cls,label);b.type="button";b.addEventListener("click",fn);return b;}
  const agentKeys=["sales","khata","marketing","support","manager"];
  const examples={sales:["Order 2 biryani for Ahmed 700","2 biryani order Ahmed 700","آرڈر 2 بریانی احمد 700"],khata:["Record Ahmed's credit 500","Ahmed ka 500 udhaar likho","احمد کا 500 ادھار لکھو"],marketing:["Create a chicken biryani post","Chicken biryani post banao","چکن بریانی کی پوسٹ بناؤ"],support:["Is delivery available?","Delivery available hai?","کیا ڈیلیوری دستیاب ہے؟"],manager:["Give me today's report","Aaj ki report do","آج کی رپورٹ دو"]};
  const flowKeys=["orderConfirm","udhaarReminder","dailyReport","lowStock","welcome"];
  const flowInfo={orderConfirm:["orderDesc","latestOrder","message"],udhaarReminder:["creditDesc","balances","reminders"],dailyReport:["reportDesc","activity","summary"],lowStock:["stockDesc","stock","review"],welcome:["welcomeDesc","customer","welcomeDraft"]};
  let selected="sales", drafts={}, smartDraft="";
  const HKEY="crewly_task_history_v1",FKEY="crewly_flow_log_v1";
  function readKey(k,f){try{const v=JSON.parse(localStorage.getItem(k));return v&&typeof v==="object"?v:f;}catch(e){return f;}}
  function writeKey(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}
  let history=readKey(HKEY,{}), flowHistory=readKey(FKEY,[]);if(!Array.isArray(flowHistory))flowHistory=[];
  const intro=root.querySelector(".cw-intro-content"), content=root.querySelector(".cw-content .cw-shell");
  const isAgents=root.dataset.page==="agents";
  function header(){
    intro.replaceChildren();
    intro.append(el("div","cw-kicker",tr(isAgents?"agents":"flow")),el("h1","",tr(isAgents?"agentTitle":"flowTitle")),el("p","",tr(isAgents?"agentIntro":"flowIntro")));
    const note=el("p","cw-note",tr("local")+" · "+tr("localNote"));intro.append(note);
  }
  function taskReply(text){
    const lang=KK.getLang?KK.getLang():"en";
    if(lang==="roman")return text;
    const dict=KK.I18N&&KK.I18N[lang]||{};
    if(dict[text])return dict[text];
    return (KK.PATTERNS&&KK.PATTERNS[lang]||[]).reduce((v,p)=>v.replace(p[0],p[1]),String(text));
  }
  function execute(key,text,route){
    if(!text.trim())return;
    const s=KK.load();
    const r=route?KK.routeTask(s,text):{agent:key,result:KK.agentTask(s,key,text)};
    KK.save(s);selected=r.agent;
    history[selected]=history[selected]||[];
    history[selected].push({task:text,reply:r.result.reply});history[selected]=history[selected].slice(-20);writeKey(HKEY,history);
    drafts[selected]="";if(route)smartDraft="";
    renderAgents();
    const out=content.querySelector(".cw-result");if(out)out.focus();
  }
  function renderAgents(){
    const s=KK.load();content.replaceChildren();
    const layout=el("div","cw-layout"), list=el("aside","cw-panel"), consolePanel=el("div","cw-panel");
    list.append(el("h2","",tr("choose")));
    const items=el("div","cw-list");
    agentKeys.forEach(k=>{
      const b=button("","cw-select",()=>{selected=k;renderAgents();content.querySelector(".cw-console h2").focus();});
      b.setAttribute("aria-pressed",String(k===selected));b.append(icon(k));
      const name=el("span");name.append(el("b","",tr(k)),el("small","",tr(k+"Desc")));
      b.append(name,el("span","cw-dot"+(s.agents[k]===false?" off":"")));items.append(b);
    });
    list.append(items);
    consolePanel.classList.add("cw-console");
    const heading=el("h2","",tr(selected));heading.tabIndex=-1;
    consolePanel.append(heading,el("p","cw-sub",tr(selected+"Desc")));
    const on=s.agents[selected]!==false, actions=el("div","cw-actions");
    actions.append(el("span","cw-tag",tr(on?"active":"paused")),button(tr(on?"pause":"resume"),"btn ghost small",()=>{
      const state=KK.load();state.agents[selected]=!on;KK.save(state);renderAgents();
    }));consolePanel.append(actions);
    const form=el("form","cw-form"), label=el("label","",tr("input")), input=el("textarea");
    input.id="cw-task";label.htmlFor=input.id;input.required=true;input.value=drafts[selected]||"";
    input.addEventListener("input",()=>drafts[selected]=input.value);
    const buttons=el("div","cw-actions"), run=el("button","btn",tr("send"));run.type="submit";run.disabled=!on;
    buttons.append(run,button(tr("example"),"btn ghost",()=>{input.value=examples[selected][idx()];drafts[selected]=input.value;input.focus();}));
    form.append(label,input,buttons);form.addEventListener("submit",e=>{e.preventDefault();if(on)execute(selected,input.value,false);});
    if(!on)form.append(el("p","cw-note",tr("runningOff")));
    consolePanel.append(el("h3","",tr("responsibilities")),el("p","cw-sub",tr(selected+"Desc")),el("p","cw-note",tr("supported")+": "+examples[selected][idx()]));consolePanel.append(form,el("p","cw-note",tr("writeNote")));
    const result=el("div","cw-result");result.tabIndex=-1;result.setAttribute("aria-live","polite");
    if(!history[selected]||!history[selected].length)result.textContent=tr("empty");
    else history[selected].forEach(entry=>{
      const item=el("div","cw-history-item");
      const task=el("div","cw-history-task",entry.task);task.setAttribute("data-no-i18n","");
      item.append(task,el("div","",taskReply(entry.reply)));result.append(item);
    });
    consolePanel.append(el("hr","cw-divider"),el("h3","",tr("result")),result);
    const smartPanel=el("section","cw-panel");smartPanel.style.marginBottom="20px";
    smartPanel.append(el("span","cw-kicker",tr("smart")),el("h2","",tr("task")),el("p","cw-sub",tr("smartDesc")));
    const sf=el("form","cw-form"), sl=el("label","",tr("smartLabel")), si=el("input");si.id="cw-smart";sl.htmlFor=si.id;si.required=true;si.value=smartDraft;
    si.addEventListener("input",()=>smartDraft=si.value);
    const sb=el("button","btn",tr("smartRun"));sb.type="submit";sf.append(sl,si,sb);
    const chips=el("div","cw-chips");[["Record an order","Order likho","آرڈر درج کرو"],["Check a customer balance","Customer balance check karo","کسٹمر بقایا دیکھو"],["Draft a promotional post","Promotional post banao","تشہیری پوسٹ بناؤ"],["Answer a delivery question","Delivery sawal ka jawab do","ڈیلیوری سوال کا جواب دو"],["Generate a daily report","Daily report banao","روزانہ رپورٹ بناؤ"]].forEach(a=>chips.append(button(a[idx()],"cw-chip",()=>{si.value=a[idx()];smartDraft=si.value;si.focus();})));
    sf.append(el("p","cw-note",tr("tryExample")),chips);
    sf.addEventListener("submit",e=>{e.preventDefault();if(!si.value.trim()){si.setCustomValidity(tr("emptyTask"));si.reportValidity();return;}execute(null,si.value,true);});
    smartPanel.append(sf);layout.append(list,consolePanel);content.append(smartPanel,layout);
  }
  function runFlow(k){
    const s=KK.load(), st=KK.stats(s);let steps=[];
    if(k==="orderConfirm"){const o=s.orders[0];steps=o?[o.qty+" × "+o.item+" — "+o.customer,"Confirmation draft: "+o.customer+" · "+KK.money(o.total)]:["No orders yet. Add an order first."];}
    if(k==="udhaarReminder"){const due=s.customers.filter(c=>c.balance>0);steps=due.length?due.map(c=>"Reminder draft: "+c.name+" · "+KK.money(c.balance)):["No pending credit."];}
    if(k==="dailyReport")steps=KK.reportText(s,"Daily").split("\n").filter(Boolean);
    if(k==="lowStock"){const p=KK.topProduct(s);steps=p?[p.item+" · "+p.qty+" sold","Review stock manually. Inventory levels are not tracked here."]:["No sales data yet."];}
    if(k==="welcome"){const c=s.customers[s.customers.length-1];steps=c?["Welcome draft: "+c.name,"Welcome to "+s.business+"!"]:["No customers yet."];}
    KK.log(s,"Workflow",k+" executed");KK.save(s);flowHistory.unshift({key:k,steps,time:new Date().toLocaleTimeString()});flowHistory=flowHistory.slice(0,10);writeKey(FKEY,flowHistory);renderFlows();
    content.querySelector(".cw-log").focus();
  }
  function renderFlows(){
    const s=KK.load();content.replaceChildren();
    content.append(el("p","cw-note",tr("flowNote")+" "+tr("localPreview")));
    const grid=el("div","cw-wf-grid");
    flowKeys.forEach(k=>{
      const on=!!s.workflows[k], card=el("article","cw-panel"), head=el("div","cw-wf-head"), name=el("div");
      name.append(el("h3","",tr(k)),el("p","cw-meta",tr(flowInfo[k][0])));
      const label=el("label","cw-switch"), check=el("input");check.type="checkbox";check.checked=on;
      check.setAttribute("aria-label",tr(k)+" "+tr(on?"enabled":"disabled"));
      check.addEventListener("change",()=>{const state=KK.load();state.workflows[k]=check.checked;KK.save(state);renderFlows();});
      label.append(check,el("span","",tr(on?"enabled":"disabled")));head.append(icon(k),name,label);
      const line=el("div","cw-flowline");line.append(el("span","",tr("trigger")+": "+tr(flowInfo[k][1])),el("span","","→"),el("span","",tr("output")+": "+tr(flowInfo[k][2])));
      const run=button(tr("run"),"btn ghost small",()=>runFlow(k));run.disabled=!on;
      card.append(head,line,run);grid.append(card);
    });
    const log=el("section","cw-panel cw-log");log.tabIndex=-1;log.setAttribute("aria-live","polite");log.append(el("h2","",tr("log")));
    if(flowHistory.length){flowHistory.forEach(entry=>{const group=el("div","cw-log-entry");group.append(el("span","cw-tag",tr(entry.key)+(entry.time?" · "+entry.time:"")));const ol=el("ol");entry.steps.forEach(t=>ol.append(el("li","",taskReply(t))));group.append(ol);log.append(group);});}
    else log.append(el("p","cw-empty",tr("logEmpty")));
    content.append(grid,log);
  }
  function render(){header();if(isAgents)renderAgents();else renderFlows();}
  render();
  document.addEventListener("change",e=>{if(e.target.id==="langSwitch")render();});
})();

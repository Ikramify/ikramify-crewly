/* Crewly by IkramiFy — core engine */
(function(global){
"use strict";
var KEY="kaamkar_v1";
var WORDS={ek:1,do:2,teen:3,char:4,paanch:5,panch:5,chhe:6,saat:7,aath:8,nau:9,das:10,bees:20,tees:30,chaalees:40,pachaas:50,saath:60,sattar:70,assi:80,nabbe:90,sau:100,so:100,hazaar:1000,hazar:1000,one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10,hundred:100,thousand:1000};
function parseAmount(text){
  if(!text) return null;
  var t=String(text).toLowerCase().replace(/,/g,"");
  var m=t.match(/\d+(?:\.\d+)?/);
  if(m) return parseFloat(m[0]);
  var parts=t.split(/[^a-z]+/).filter(Boolean), total=0, cur=0, found=false;
  for(var i=0;i<parts.length;i++){var w=parts[i]; if(!(w in WORDS)) continue; found=true; var v=WORDS[w];
    if(v===100){cur=(cur||1)*100;} else if(v===1000){total+=(cur||1)*1000; cur=0;} else cur+=v;}
  return found? total+cur : null;
}
function emptyStore(){return {customers:[],orders:[],posts:[],activity:[],agents:{sales:true,khata:true,marketing:true,support:true,manager:true},workflows:{orderConfirm:true,udhaarReminder:true,dailyReport:true,lowStock:false,welcome:true},business:"My Business"};}
function load(){try{var raw=global.localStorage&&global.localStorage.getItem(KEY); if(raw){var s=JSON.parse(raw); var e=emptyStore(); for(var k in e) if(!(k in s)) s[k]=e[k]; return s;}}catch(e){} return emptyStore();}
function save(s){try{global.localStorage&&global.localStorage.setItem(KEY,JSON.stringify(s));}catch(e){}}
function uid(){return Date.now().toString(36)+Math.random().toString(36).slice(2,7);}
function money(n){return "Rs. "+Number(n||0).toLocaleString("en-PK");}
function todayKey(d){d=d||new Date(); return d.toISOString().slice(0,10);}
function log(s,agent,text){s.activity.unshift({id:uid(),agent:agent,text:text,at:new Date().toISOString()}); s.activity=s.activity.slice(0,60);}
function findCustomer(s,name){if(!name) return null; name=name.toLowerCase(); return s.customers.find(function(c){return c.name.toLowerCase()===name;})||s.customers.find(function(c){return c.name.toLowerCase().indexOf(name)>-1;})||null;}
function ensureCustomer(s,name){var c=findCustomer(s,name); if(!c){c={id:uid(),name:name,phone:"",balance:0,created:todayKey()}; s.customers.push(c);} return c;}
function stats(s){
  var today=todayKey(), salesToday=0, ordersToday=0;
  s.orders.forEach(function(o){if(o.date===today && o.status!=="Cancelled"){salesToday+=o.total; ordersToday++;}});
  var pending=s.customers.reduce(function(a,c){return a+Math.max(0,c.balance);},0);
  var week=[]; for(var i=6;i>=0;i--){var d=new Date(); d.setDate(d.getDate()-i); var k=todayKey(d);
    var sum=s.orders.filter(function(o){return o.date===k&&o.status!=="Cancelled";}).reduce(function(a,o){return a+o.total;},0);
    var dn=["اتوار","پیر","منگل","بدھ","جمعرات","جمعہ","ہفتہ"]; week.push({day:(s.lang==="urdu"?dn[d.getDay()]:d.toLocaleDateString("en",{weekday:"short"})),total:sum});}
  return {salesToday:salesToday,ordersToday:ordersToday,pending:pending,customers:s.customers.length,week:week,totalOrders:s.orders.length};
}
function topProduct(s){var m={}; s.orders.forEach(function(o){m[o.item]=(m[o.item]||0)+o.qty;}); var best=null; for(var k in m) if(!best||m[k]>m[best]) best=k; return best?{item:best,qty:m[best]}:null;}
function bestCustomer(s){var m={}; s.orders.forEach(function(o){m[o.customer]=(m[o.customer]||0)+o.total;}); var best=null; for(var k in m) if(!best||m[k]>m[best]) best=k; return best?{name:best,total:m[best]}:null;}
function reportText(s,period){
  var st=stats(s), tp=topProduct(s), bc=bestCustomer(s), lang=s.lang||"roman";
  var per=(period==="Weekly");
  var L={
   en:{title:"Crewly "+(per?"Weekly":"Daily")+" Report",date:"Date",sales:"Sales today",orders:"orders",total:"Total orders",cust:"Customers",pend:"Pending credit recovery",top:"Top product",sold:"sold",best:"Best customer",
       act:st.pending>0?"Action: Send credit reminders to recover "+money(st.pending)+".":"Action: Ledger is clear. Focus on new sales today."},
   roman:{title:"Crewly "+(per?"Hafta waar":"Rozana")+" Report",date:"Tareekh",sales:"Aaj ki sales",orders:"orders",total:"Total orders",cust:"Customers",pend:"Pending udhaar recovery",top:"Top product",sold:"biki",best:"Behtreen customer",
       act:st.pending>0?"Action: Udhaar reminders bhejein taake "+money(st.pending)+" wapas mile.":"Action: Khata clear hai. Aaj nayi sales par focus karein."},
   urdu:{title:"Crewly "+(per?"ہفتہ وار":"روزانہ")+" رپورٹ",date:"تاریخ",sales:"آج کی فروخت",orders:"آرڈرز",total:"کل آرڈرز",cust:"کسٹمرز",pend:"بقایا ادھار وصولی",top:"سب سے زیادہ بکنے والی چیز",sold:"فروخت ہوئی",best:"بہترین کسٹمر",
       act:st.pending>0?"عمل: ادھار یاد دہانیاں بھیجیں تاکہ "+money(st.pending)+" واپس ملے۔":"عمل: کھاتہ صاف ہے۔ آج نئی فروخت پر توجہ دیں۔"}
  }[lang]||{};
  var lines=[L.title+" — "+s.business,L.date+": "+todayKey(),"",
  L.sales+": "+money(st.salesToday)+" ("+st.ordersToday+" "+L.orders+")",
  L.total+": "+st.totalOrders,L.cust+": "+st.customers,
  L.pend+": "+money(st.pending),
  L.top+": "+(tp?tp.item+" ("+tp.qty+" "+L.sold+")":"—"),
  L.best+": "+(bc?bc.name+" ("+money(bc.total)+")":"—"),"",L.act];
  return lines.join("\n");
}
function generatePost(product,offer,tone,lang,business){
  product=product||"our special product"; offer=offer||"special offer"; business=business||"My Business";
  var tags="#"+business.replace(/[^A-Za-z0-9]/g,"")+" #Pakistan #SmallBusiness #ShopLocal";
  if(lang==="urdu") return "🔥 "+offer+"!\n\n"+product+" اب "+business+" پر دستیاب ہے۔ آج ہی آرڈر کریں، معیار کی ضمانت!\n\n📲 واٹس ایپ پر آرڈر کریں\n"+tags;
  if(lang==="english") return "🔥 "+offer+"!\n\n"+product+" is now available at "+business+". "+(tone==="premium"?"Premium quality, crafted for you.":"Order today — fresh, fast and affordable!")+"\n\n📲 Order on WhatsApp\n"+tags;
  return "🔥 "+offer+"!\n\n"+product+" ab "+business+" par mil raha hai. "+(tone==="funny"?"Pet bhi khush, pocket bhi khush! 😄":tone==="premium"?"Premium quality, khaas aap ke liye.":"Aaj hi order karo, fresh aur sasta!")+"\n\n📲 WhatsApp par order karein\n"+tags;
}
function cap(w){return w?w.charAt(0).toUpperCase()+w.slice(1):w;}
function agentTask(s,agent,text){
  var t=String(text||"").trim(), low=t.toLowerCase();
  if(!t) return {reply:"Task likhein, main kar dunga."};
  if(s.agents[agent]===false) return {reply:"Ye agent paused hai. Pehle agent ko Active karein."};
  var amount=parseAmount(t);
  if(agent==="khata"){
    var nameM=low.match(/([a-z]+)\s+(?:ka|ki|ne|ko)\b/);
    var name=nameM?cap(nameM[1]):null;
    if(/balance|kitna|hisab|hisaab/.test(low)){
      if(!name) return {reply:"Customer ka naam likhein, maslan: Ahmed ka balance kitna hai?"};
      var c=findCustomer(s,name);
      if(!c) return {reply:name+" abhi khata mein nahi hai. Pehle udhaar likhein: "+name+" ka 500 udhaar likho."};
      return {reply:name+" ka balance "+money(c.balance)+" hai."};
    }
    if(/diye|diya|payment|ada|wapas/.test(low)){
      if(!name||!amount) return {reply:"Naam aur rakam likhein, maslan: Ahmed ne 200 diye."};
      var c2=findCustomer(s,name); if(!c2) return {reply:name+" khata mein nahi hai, payment nahi likh sakta."};
      c2.balance=Math.max(0,c2.balance-amount); log(s,"Khata Agent",name+" payment "+money(amount));
      return {reply:"Payment likh di. "+name+" ka baaki balance "+money(c2.balance)+" hai.",changed:true};
    }
    if(/udhaar|udhar|likho|add/.test(low)){
      if(!name||!amount) return {reply:"Naam aur rakam likhein, maslan: Ahmed ka 500 udhaar likho."};
      var c3=ensureCustomer(s,name); c3.balance+=amount; log(s,"Khata Agent",name+" udhaar "+money(amount));
      return {reply:"Udhaar likh diya. "+name+" ka total balance "+money(c3.balance)+" hai.",changed:true};
    }
    return {reply:"Main khata sambhalta hoon. Try: Ahmed ka 500 udhaar likho / Ahmed ne 200 diye / Ahmed ka balance kitna hai?"};
  }
  if(agent==="sales"){
    if(/sale|sales|kitni|aaj/.test(low)&&!/order/.test(low)){
      var st=stats(s);
      return {reply:st.ordersToday?("Aaj ki sale "+money(st.salesToday)+" hai, "+st.ordersToday+" orders se."):"Aaj abhi koi sale nahi hui. Pehla order likhein: 2 biryani order Ahmed 700."};
    }
    if(/order|likho|becho|sale karo/.test(low)){
      var nums=t.match(/\d+(?:\.\d+)?/g)||[];
      var qty=nums.length>1?parseFloat(nums[0]):1;
      var price=nums.length?parseFloat(nums[nums.length-1]):0;
      var itemM=low.replace(/order|likho/g,"").match(/[a-z]+(?:\s+[a-z]+)?/);
      var words=low.split(/[^a-z]+/).filter(function(w){return w&&!/^(order|likho|ka|ke|liye|for)$/.test(w);});
      var customer="Walk-in", item="Item";
      if(words.length>=2){item=cap(words[0]); customer=cap(words[words.length-1]); if(words.length===2&&qty===1&&price) customer="Walk-in";}
      else if(words.length===1) item=cap(words[0]);
      if(!price) return {reply:"Price bhi likhein, maslan: 2 biryani order Ahmed 700 (qty, item, customer, total price)."};
      var total=price; var o={id:uid(),customer:customer,item:item,qty:qty,price:Math.round(total/qty),total:total,status:"New",date:todayKey()};
      s.orders.unshift(o); if(customer!=="Walk-in") ensureCustomer(s,customer);
      log(s,"Sales Agent","Order: "+qty+" x "+item+" for "+customer+" — "+money(total));
      return {reply:"Order confirm! "+qty+" x "+item+" — "+customer+", total "+money(total)+". Status: New.",changed:true};
    }
    return {reply:"Main sales sambhalta hoon. Try: 2 biryani order Ahmed 700 / aaj ki sale kitni hui?"};
  }
  if(agent==="marketing"){
    var prod=t.replace(/post|banao|likho|promo|offer/gi,"").trim()||"hamari special product";
    var post=generatePost(cap(prod),s.lang==="urdu"?"خصوصی آفر":"Special Offer","friendly",/english/.test(low)?"english":(s.lang==="en"?"english":s.lang==="urdu"?"urdu":"roman"),s.business);
    s.posts.unshift({id:uid(),text:post,date:todayKey()}); log(s,"Marketing Agent","Promo post generated: "+prod);
    return {reply:post,changed:true,isPost:true};
  }
  if(agent==="support"){
    if(/price|qeemat|kitne|rate/.test(low)) return {reply:"Assalam-o-Alaikum! Prices product par depend karti hain. Product ka naam bhejein, main exact price bata dunga. — "+s.business};
    if(/delivery|deliver|ghar/.test(low)) return {reply:"Ji, home delivery available hai. Apna address aur order WhatsApp par bhejein, hum confirm kar denge. — "+s.business};
    if(/time|timing|khula|open|band/.test(low)) return {reply:"Hum roz subah 9 se raat 10 baje tak khulay hain. — "+s.business};
    if(/location|address|kahan|address/.test(low)) return {reply:"Hamari shop ka address WhatsApp par share kar diya jayega. Aap kis area se hain? — "+s.business};
    if(/salam|hello|hi|assalam/.test(low)) return {reply:"Wa-Alaikum-Assalam! "+s.business+" mein khush amdeed. Main aap ki kya madad kar sakta hoon?"};
    return {reply:"Shukriya message ke liye! Aap ka sawal note kar liya hai, team jald jawab degi. Order ke liye product ka naam bhejein. — "+s.business};
  }
  if(agent==="manager"){
    var r=reportText(s,"Daily"); log(s,"Manager Agent","Daily report generated");
    return {reply:r,changed:true,isReport:true};
  }
  return {reply:"Agent samajh nahi aya."};
}
function routeTask(s,text){
  var low=String(text||"").toLowerCase();
  if(/udhaar|balance|khata|payment|diye/.test(low)) return {agent:"khata",result:agentTask(s,"khata",text)};
  if(/post|promo|marketing|facebook|instagram/.test(low)) return {agent:"marketing",result:agentTask(s,"marketing",text)};
  if(/report|summary|manager|performance/.test(low)) return {agent:"manager",result:agentTask(s,"manager",text)};
  if(/delivery|timing|location|price kya|customer pooch/.test(low)) return {agent:"support",result:agentTask(s,"support",text)};
  return {agent:"sales",result:agentTask(s,"sales",text)};
}
var KK={KEY:KEY,parseAmount:parseAmount,emptyStore:emptyStore,load:load,save:save,uid:uid,money:money,todayKey:todayKey,log:log,findCustomer:findCustomer,ensureCustomer:ensureCustomer,stats:stats,topProduct:topProduct,bestCustomer:bestCustomer,reportText:reportText,generatePost:generatePost,agentTask:agentTask,routeTask:routeTask};
global.KK=KK;
if(typeof module!=="undefined"&&module.exports) module.exports=KK;
})(typeof window!=="undefined"?window:globalThis);

/* ===== i18n: English / Roman Urdu / Urdu (RTL) ===== */
(function(){
var I18N={"en": {"Home": "Home", "Dashboard": "Dashboard", "Agents": "Agents", "Workflows": "Workflows", "Customers": "Customers", "Marketing": "Marketing", "Reports": "Reports", "Your AI team at work": "Your AI team at work", "Ek dukaan.": "One shop.", "Paanch AI agents.": "Five AI agents.", "Kaam khud hota rahe.": "Work keeps happening itself.", "Meet Your Agents →": "Meet Your Agents →", "Open Dashboard": "Open Dashboard", "AI agents": "AI agents", "Kaam ready": "Work ready", "Languages: Roman Urdu + English": "Languages: Roman Urdu + English", "Staff salary": "Staff salary", "The Team": "The Team", "Your 5 AI employees": "Your 5 AI employees", "Agents collaborate": "Agents collaborate", "See Workflows": "See Workflows", "Problem": "Problem", "Chhoti dukaan, bare kaam": "Small shop, big work", "1. Task do": "1. Give a task", "2. Agent kaam kare": "2. Agent does the work", "3. Business chale": "3. Business runs", "Plans": "Plans", "Simple pricing": "Simple pricing", "Most Popular": "Most Popular", "Free": "Free", "Start Free": "Start Free", "Try Agents": "Try Agents", "See Reports": "See Reports", "FAQ": "FAQ", "Sawal jawab": "Questions & answers", "Command Center": "Command Center", "Business Dashboard": "Business Dashboard", "Business name": "Business name", "Save": "Save", "Last 7 days sales": "Last 7 days sales", "Quick actions": "Quick actions", "Agent activity": "Agent activity", "AI Team": "AI Team", "Your 5 agents": "Your 5 agents", "Run Task": "Run Task", "Automation": "Automation", "Execution log": "Execution log", "CRM": "CRM", "Add customer": "Add customer", "All customers": "All customers", "Name": "Name", "Phone": "Phone", "Balance": "Balance", "Orders": "Orders", "Action": "Action", "Add": "Add", "Marketing Agent": "Marketing Agent", "Content Generator": "Content Generator", "Product / service": "Product / service", "Offer": "Offer", "Tone": "Tone", "Language": "Language", "Generate Post": "Generate Post", "Your post": "Your post", "Copy Post": "Copy Post", "Saved posts": "Saved posts", "Manager Agent": "Manager Agent", "Reports & Insights": "Reports & Insights", "Daily": "Daily", "Weekly": "Weekly", "Generate Report": "Generate Report", "Copy": "Copy", "Download": "Download", "Sales Agent": "Sales Agent", "Khata Agent": "Ledger Agent", "Support Agent": "Support Agent", "Friendly": "Friendly", "Premium": "Premium", "Funny": "Funny", "English": "English", "Roman Urdu": "Roman Urdu", "Built by": "Built by", "Your AI team at work.": "Your AI team at work.", "Sales today": "Sales today", "Orders today": "Orders today", "Pending udhaar": "Pending credit", "Send": "Send", "Try example": "Try example", "▶ Run Now": "▶ Run Now", "Best customer": "Best customer", "Top product": "Top product", "Pending recovery": "Pending recovery", "Total orders": "Total orders", "No customers yet": "No customers yet", "No posts yet": "No posts yet", "No agent activity yet": "No agent activity yet", "Orders aur sales": "Orders and sales", "Udhaar, payment, balance": "Credit, payments, balance", "Posts aur offers": "Posts and offers", "Customer sawalon ke jawab": "Answers to customer questions", "Report aur insights": "Reports and insights", "Har agent ka apna kaam, lekin sab ek hi business data par kaam karte hain — order Sales likhe, Khata update ho, Manager report de.": "Each agent has its own job, but all work on the same business data — Sales writes the order, Ledger updates, Manager reports.", "Aaj ka business ek nazar mein — sales, orders, pending udhaar aur agent activity.": "Today's business at a glance — sales, orders, pending credit and agent activity.", "Agent ko task dein Roman Urdu ya English mein. Har agent real action leta hai aur data save karta hai.": "Give an agent a task in Roman Urdu or English. Every agent takes real action and saves data.", "Automatic kaam set karein. Run Now se workflow abhi chala kar log dekhein.": "Set up automatic work. Use Run Now to execute a workflow and see the log.", "Customers, balances aur orders — sab ek jagah.": "Customers, balances and orders — all in one place.", "Product aur offer dein, ready-to-post WhatsApp / Facebook post mil jayega.": "Give a product and offer, get a ready-to-post WhatsApp / Facebook post.", "Real business data se daily aur weekly report — copy ya download karein.": "Daily and weekly reports from real business data — copy or download.", "Customer name": "Customer name", "Search customer...": "Search customer...", "/month": "/month", "5 AI agents": "5 AI agents", "Aap ke browser mein. Koi account nahi, data bahar nahi jata.": "In your browser. No account, and your data never leaves it.", "Business": "Business", "Crewly logo": "Crewly logo", "Customer ke sawalon ka jawab: price, delivery, timing, location.": "Answers customer questions: price, delivery, timing, location.", "Daily report": "Daily report", "Daily report, insights aur recovery action plan deta hai.": "Gives a daily report, insights and a recovery action plan.", "Dashboard kholo, pehla customer ya order add karo, phir agents ko task do.": "Open the dashboard, add your first customer or order, then give tasks to the agents.", "Dashboard par sale, pending udhaar aur agent activity live dikhti hai.": "Sales, pending credit and agent activity show live on the dashboard.", "Ek task do, sahi agent khud select hota hai. Workflows se order confirmation, udhaar reminder aur daily report automatic.": "Give one task and the right agent is selected automatically. Workflows automate order confirmations, credit reminders and the daily report.", "Everything in Free": "Everything in Free", "Everything in Pro": "Everything in Pro", "Generate dabayein — report aap ke real orders aur khata se banegi.": "Press Generate — the report will be built from your real orders and ledger.", "Khata + orders": "Ledger + orders", "Khata notebook mein, orders WhatsApp par bikhray, marketing ke liye time nahi, aur din ke end par hisaab alag tension. Crewly ye sab ek jagah, aap ki zubaan mein karta hai.": "Ledger in a notebook, orders scattered on WhatsApp, no time for marketing, and accounts to settle at day's end. Crewly does all of it in one place, in your language.", "Kya mujhe English aani chahiye?": "Do I need to know English?", "Marketing posts": "Marketing posts", "Menu": "Menu", "Mera data kahan rehta hai?": "Where does my data live?", "Multi-shop dashboard": "Multi-shop dashboard", "Nahi. Agents Roman Urdu aur English dono samajhte hain.": "No. The agents understand English, Roman Urdu and Urdu — by voice or typing.", "Opening udhaar (optional)": "Opening credit (optional)", "Orders likhta hai, sale track karta hai, customer ko confirmation bhejta hai.": "Records orders, tracks sales and sends the customer a confirmation.", "Priority support": "Priority support", "Pro": "Pro", "Product likh kar Generate dabayein.": "Enter a product and press Generate.", "Roman Urdu ya English mein likho: “Ahmed ka 500 udhaar likho”.": "Write in English, Roman Urdu or Urdu: “Record Ahmed's credit of 500”.", "Shuruaat kaise karun?": "How do I get started?", "Start free. Jab business barhe, upgrade karo.": "Start free. Upgrade when your business grows.", "Team access": "Team access", "Udhaar reminders": "Credit reminders", "Udhaar, payment aur balance — poora khata Roman Urdu mein.": "Credit, payments and balances — your full ledger in your language.", "Urdu": "Urdu", "Weekly insights": "Weekly insights", "WhatsApp aur Facebook posts, offers aur hashtags ready karta hai.": "Prepares WhatsApp and Facebook posts, offers and hashtags.", "WhatsApp automation": "WhatsApp automation", "WhatsApp number (optional)": "WhatsApp number (optional)", "Workflow run karein, steps yahan dikhenge.": "Run a workflow and the steps will appear here.", "e.g. 20% OFF — sirf aaj": "e.g. 20% OFF — today only", "e.g. Ahmed Foods": "e.g. Ahmed Foods", "e.g. Ahmed ka 500 udhaar likho / biryani post banao / report do": "e.g. Record Ahmed's credit 500 / create a biryani post / give a report", "e.g. Chicken Biryani": "e.g. Chicken Biryani", "© 2026 IkramiFy. Your business data stays in your browser.": "© 2026 IkramiFy. Your business data stays in your browser.", "“2 biryani order Ahmed 700”": "“Order 2 biryani for Ahmed, 700”", "“Aaj ki report do”": "“Give me today's report”", "“Ahmed ka 500 udhaar likho”": "“Record Ahmed's credit of 500”", "“Biryani post banao”": "“Create a biryani post”", "“Delivery available hai?”": "“Is delivery available?”", "⚡ Smart task — sahi agent khud select hoga": "⚡ Smart task — the right agent is selected automatically", "👥 Add customer": "👥 Add customer", "📈 Generate report": "📈 Generate report", "📣 Create marketing post": "📣 Create marketing post", "🤖 Give an agent a task": "🤖 Give an agent a task", "Home — Crewly by IkramiFy": "Home — Crewly by IkramiFy", "Dashboard — Crewly by IkramiFy": "Dashboard — Crewly by IkramiFy", "Agents — Crewly by IkramiFy": "Agents — Crewly by IkramiFy", "Workflows — Crewly by IkramiFy": "Workflows — Crewly by IkramiFy", "Customers — Crewly by IkramiFy": "Customers — Crewly by IkramiFy", "Marketing — Crewly by IkramiFy": "Marketing — Crewly by IkramiFy", "Reports — Crewly by IkramiFy": "Reports — Crewly by IkramiFy", "● Active": "● Active", "● Paused": "● Paused", "● On": "● On", "● Off": "● Off", "Task likhein ya example try karein.": "Write a task or try an example.", "2 biryani order Ahmed 700": "Order 2 biryani for Ahmed 700", "Ahmed ka 500 udhaar likho": "Record Ahmed's credit 500", "Chicken biryani post banao": "Create a chicken biryani post", "Delivery available hai?": "Is delivery available?", "Aaj ki report do": "Give me today's report", "Auto Order Confirmation": "Auto Order Confirmation", "Har new order par customer ko WhatsApp confirmation ready.": "A WhatsApp confirmation ready for the customer on every new order.", "Udhaar Reminder": "Credit Reminder", "Pending balance walon ke liye polite reminder message.": "A polite reminder message for customers with pending balances.", "Daily Report — 9 PM": "Daily Report — 9 PM", "Roz raat Manager Agent ki report ready.": "Manager Agent's report ready every night.", "Low-Stock Alert": "Low-Stock Alert", "Stock kam ho to pehle se alert.": "Get alerted before stock runs low.", "New Customer Welcome": "New Customer Welcome", "Naye customer ko welcome message.": "A welcome message for every new customer.", "Give your first task to an agent — add a customer or an order to begin.": "Give your first task to an agent — add a customer or an order to begin.", "Add your first customer above, or tell Khata Agent: Ahmed ka 500 udhaar likho.": "Add your first customer above, or tell the Ledger Agent: Record Ahmed's credit of 500.", "Your generated posts will be saved here.": "Your generated posts will be saved here.", "Clear": "Clear", "WhatsApp copy": "WhatsApp copy", "Orders aane par dikhega": "Will appear once orders come in", "Udhaar jo wapas lena hai": "Credit still to recover", "Business name saved": "Business name saved", "Customer name likhein": "Enter the customer name", "Ye customer pehle se hai": "This customer already exists", "Customer added": "Customer added", "WhatsApp message copied": "WhatsApp message copied", "Product likhein": "Enter a product", "Post ready": "Post ready", "Pehle post generate karein": "Generate a post first", "Post copied": "Post copied", "Report ready": "Report ready", "Report copied": "Report copied", "Workflow executed": "Workflow executed", "Workflow on": "Workflow on", "Workflow off": "Workflow off", "Talk in any language — Crewly understands English, Roman Urdu and Urdu, by voice or typing.": "Talk in any language — Crewly understands English, Roman Urdu and Urdu, by voice or typing.", "Voice & Language": "Voice & Language", "Talk to Crewly, your way": "Talk to Crewly, your way", "Say it in English": "Say it in English", "Say it in Urdu": "Say it in Urdu", "Languages: English, Roman Urdu + Urdu": "Languages: English, Roman Urdu + Urdu", "Crewly gives your shop a full AI team — Sales, Ledger, Marketing, Support and Manager agents working together in English, Roman Urdu and Urdu. Just give the task, by voice or typing.": "Crewly gives your shop a full AI team — Sales, Ledger, Marketing, Support and Manager agents working together in English, Roman Urdu and Urdu. Just give the task, by voice or typing.", "Agent ko task dein English, Roman Urdu ya Urdu mein — voice se ya typing se. Har agent real action leta hai aur data save karta hai.": "Give an agent a task in English, Roman Urdu or Urdu — by voice or typing. Every agent takes real action and saves data.", "Sahi agent action leta hai — khata, order, post ya report real data mein save.": "The right agent takes action — ledger, order, post or report saved in real data."}, "roman": {"Home": "Home", "Dashboard": "Dashboard", "Agents": "Agents", "Workflows": "Workflows", "Customers": "Customers", "Marketing": "Marketing", "Reports": "Reports", "Your AI team at work": "Aap ki AI team kaam par", "Ek dukaan.": "Ek dukaan.", "Paanch AI agents.": "Paanch AI agents.", "Kaam khud hota rahe.": "Kaam khud hota rahe.", "Meet Your Agents →": "Apne Agents se Milein →", "Open Dashboard": "Dashboard Kholein", "AI agents": "AI agents", "Kaam ready": "Kaam ready", "Languages: Roman Urdu + English": "Zubaanein: Roman Urdu + English", "Staff salary": "Staff salary", "The Team": "Team", "Your 5 AI employees": "Aap ke 5 AI employees", "Agents collaborate": "Agents mil kar kaam karte hain", "See Workflows": "Workflows Dekhein", "Problem": "Masla", "Chhoti dukaan, bare kaam": "Chhoti dukaan, bare kaam", "1. Task do": "1. Task do", "2. Agent kaam kare": "2. Agent kaam kare", "3. Business chale": "3. Business chale", "Plans": "Plans", "Simple pricing": "Asaan qeematein", "Most Popular": "Sab se mashhoor", "Free": "Muft", "Start Free": "Muft Shuru Karein", "Try Agents": "Agents Try Karein", "See Reports": "Reports Dekhein", "FAQ": "Aksar Sawal", "Sawal jawab": "Sawal jawab", "Command Center": "Command Center", "Business Dashboard": "Business Dashboard", "Business name": "Business ka naam", "Save": "Save Karein", "Last 7 days sales": "Pichhle 7 din ki sales", "Quick actions": "Fori actions", "Agent activity": "Agent activity", "AI Team": "AI Team", "Your 5 agents": "Aap ke 5 agents", "Run Task": "Task Chalayein", "Automation": "Automation", "Execution log": "Execution log", "CRM": "CRM", "Add customer": "Customer add karein", "All customers": "Sab customers", "Name": "Naam", "Phone": "Phone", "Balance": "Balance", "Orders": "Orders", "Action": "Action", "Add": "Add Karein", "Marketing Agent": "Marketing Agent", "Content Generator": "Content Generator", "Product / service": "Product / service", "Offer": "Offer", "Tone": "Andaaz", "Language": "Zubaan", "Generate Post": "Post Banayein", "Your post": "Aap ki post", "Copy Post": "Post Copy Karein", "Saved posts": "Save shuda posts", "Manager Agent": "Manager Agent", "Reports & Insights": "Reports aur Insights", "Daily": "Rozana", "Weekly": "Hafta waar", "Generate Report": "Report Banayein", "Copy": "Copy Karein", "Download": "Download Karein", "Sales Agent": "Sales Agent", "Khata Agent": "Khata Agent", "Support Agent": "Support Agent", "Friendly": "Dostana", "Premium": "Premium", "Funny": "Mazahiya", "English": "English", "Roman Urdu": "Roman Urdu", "Built by": "Banaya gaya", "Your AI team at work.": "Aap ki AI team kaam par.", "Sales today": "Aaj ki sales", "Orders today": "Aaj ke orders", "Pending udhaar": "Pending udhaar", "Send": "Bhejein", "Try example": "Example try karein", "▶ Run Now": "▶ Abhi Chalayein", "Best customer": "Behtreen customer", "Top product": "Top product", "Pending recovery": "Pending recovery", "Total orders": "Total orders", "No customers yet": "Abhi koi customer nahi", "No posts yet": "Abhi koi post nahi", "No agent activity yet": "Abhi koi agent activity nahi", "Orders aur sales": "Orders aur sales", "Udhaar, payment, balance": "Udhaar, payment, balance", "Posts aur offers": "Posts aur offers", "Customer sawalon ke jawab": "Customer sawalon ke jawab", "Report aur insights": "Report aur insights", "Har agent ka apna kaam, lekin sab ek hi business data par kaam karte hain — order Sales likhe, Khata update ho, Manager report de.": "Har agent ka apna kaam, lekin sab ek hi business data par kaam karte hain — order Sales likhe, Khata update ho, Manager report de.", "Aaj ka business ek nazar mein — sales, orders, pending udhaar aur agent activity.": "Aaj ka business ek nazar mein — sales, orders, pending udhaar aur agent activity.", "Agent ko task dein Roman Urdu ya English mein. Har agent real action leta hai aur data save karta hai.": "Agent ko task dein Roman Urdu ya English mein. Har agent real action leta hai aur data save karta hai.", "Automatic kaam set karein. Run Now se workflow abhi chala kar log dekhein.": "Automatic kaam set karein. Run Now se workflow abhi chala kar log dekhein.", "Customers, balances aur orders — sab ek jagah.": "Customers, balances aur orders — sab ek jagah.", "Product aur offer dein, ready-to-post WhatsApp / Facebook post mil jayega.": "Product aur offer dein, ready-to-post WhatsApp / Facebook post mil jayega.", "Real business data se daily aur weekly report — copy ya download karein.": "Real business data se daily aur weekly report — copy ya download karein.", "Customer name": "Customer ka naam", "Search customer...": "Customer search karein...", "/month": "/mahina", "5 AI agents": "5 AI agents", "Aap ke browser mein. Koi account nahi, data bahar nahi jata.": "Aap ke browser mein. Koi account nahi, data bahar nahi jata.", "Business": "Business", "Crewly logo": "Crewly logo", "Customer ke sawalon ka jawab: price, delivery, timing, location.": "Customer ke sawalon ka jawab: price, delivery, timing, location.", "Daily report": "Rozana report", "Daily report, insights aur recovery action plan deta hai.": "Daily report, insights aur recovery action plan deta hai.", "Dashboard kholo, pehla customer ya order add karo, phir agents ko task do.": "Dashboard kholo, pehla customer ya order add karo, phir agents ko task do.", "Dashboard par sale, pending udhaar aur agent activity live dikhti hai.": "Dashboard par sale, pending udhaar aur agent activity live dikhti hai.", "Ek task do, sahi agent khud select hota hai. Workflows se order confirmation, udhaar reminder aur daily report automatic.": "Ek task do, sahi agent khud select hota hai. Workflows se order confirmation, udhaar reminder aur daily report automatic.", "Everything in Free": "Muft plan ki sab cheezein", "Everything in Pro": "Pro ki sab cheezein", "Generate dabayein — report aap ke real orders aur khata se banegi.": "Generate dabayein — report aap ke real orders aur khata se banegi.", "Khata + orders": "Khata + orders", "Khata notebook mein, orders WhatsApp par bikhray, marketing ke liye time nahi, aur din ke end par hisaab alag tension. Crewly ye sab ek jagah, aap ki zubaan mein karta hai.": "Khata notebook mein, orders WhatsApp par bikhray, marketing ke liye time nahi, aur din ke end par hisaab alag tension. Crewly ye sab ek jagah, aap ki zubaan mein karta hai.", "Kya mujhe English aani chahiye?": "Kya mujhe English aani chahiye?", "Marketing posts": "Marketing posts", "Menu": "Menu", "Mera data kahan rehta hai?": "Mera data kahan rehta hai?", "Multi-shop dashboard": "Multi-shop dashboard", "Nahi. Agents Roman Urdu aur English dono samajhte hain.": "Nahi. Agents English, Roman Urdu aur Urdu teeno samajhte hain — voice se ya typing se.", "Opening udhaar (optional)": "Opening udhaar (optional)", "Orders likhta hai, sale track karta hai, customer ko confirmation bhejta hai.": "Orders likhta hai, sale track karta hai, customer ko confirmation bhejta hai.", "Priority support": "Tarjeehii support", "Pro": "Pro", "Product likh kar Generate dabayein.": "Product likh kar Generate dabayein.", "Roman Urdu ya English mein likho: “Ahmed ka 500 udhaar likho”.": "English, Roman Urdu ya Urdu mein likho: “Ahmed ka 500 udhaar likho”.", "Shuruaat kaise karun?": "Shuruaat kaise karun?", "Start free. Jab business barhe, upgrade karo.": "Muft shuru karo. Jab business barhe, upgrade karo.", "Team access": "Team access", "Udhaar reminders": "Udhaar reminders", "Udhaar, payment aur balance — poora khata Roman Urdu mein.": "Udhaar, payment aur balance — poora khata aap ki zubaan mein.", "Urdu": "Urdu", "Weekly insights": "Hafta waar insights", "WhatsApp aur Facebook posts, offers aur hashtags ready karta hai.": "WhatsApp aur Facebook posts, offers aur hashtags ready karta hai.", "WhatsApp automation": "WhatsApp automation", "WhatsApp number (optional)": "WhatsApp number (ikhtiyari)", "Workflow run karein, steps yahan dikhenge.": "Workflow run karein, steps yahan dikhenge.", "e.g. 20% OFF — sirf aaj": "maslan 20% OFF — sirf aaj", "e.g. Ahmed Foods": "maslan Ahmed Foods", "e.g. Ahmed ka 500 udhaar likho / biryani post banao / report do": "maslan Ahmed ka 500 udhaar likho / biryani post banao / report do", "e.g. Chicken Biryani": "maslan Chicken Biryani", "© 2026 IkramiFy. Your business data stays in your browser.": "© 2026 IkramiFy. Aap ka business data aap ke browser mein rehta hai.", "“2 biryani order Ahmed 700”": "“2 biryani order Ahmed 700”", "“Aaj ki report do”": "“Aaj ki report do”", "“Ahmed ka 500 udhaar likho”": "“Ahmed ka 500 udhaar likho”", "“Biryani post banao”": "“Biryani post banao”", "“Delivery available hai?”": "“Delivery available hai?”", "⚡ Smart task — sahi agent khud select hoga": "⚡ Smart task — sahi agent khud select hoga", "👥 Add customer": "👥 Customer add karein", "📈 Generate report": "📈 Report banayein", "📣 Create marketing post": "📣 Marketing post banayein", "🤖 Give an agent a task": "🤖 Agent ko task dein", "Home — Crewly by IkramiFy": "Home — Crewly by IkramiFy", "Dashboard — Crewly by IkramiFy": "Dashboard — Crewly by IkramiFy", "Agents — Crewly by IkramiFy": "Agents — Crewly by IkramiFy", "Workflows — Crewly by IkramiFy": "Workflows — Crewly by IkramiFy", "Customers — Crewly by IkramiFy": "Customers — Crewly by IkramiFy", "Marketing — Crewly by IkramiFy": "Marketing — Crewly by IkramiFy", "Reports — Crewly by IkramiFy": "Reports — Crewly by IkramiFy", "● Active": "● Active", "● Paused": "● Ruka hua", "● On": "● On", "● Off": "● Off", "Task likhein ya example try karein.": "Task likhein ya example try karein.", "2 biryani order Ahmed 700": "2 biryani order Ahmed 700", "Ahmed ka 500 udhaar likho": "Ahmed ka 500 udhaar likho", "Chicken biryani post banao": "Chicken biryani post banao", "Delivery available hai?": "Delivery available hai?", "Aaj ki report do": "Aaj ki report do", "Auto Order Confirmation": "Automatic Order Confirmation", "Har new order par customer ko WhatsApp confirmation ready.": "Har new order par customer ko WhatsApp confirmation ready.", "Udhaar Reminder": "Udhaar Reminder", "Pending balance walon ke liye polite reminder message.": "Pending balance walon ke liye polite reminder message.", "Daily Report — 9 PM": "Rozana Report — Raat 9", "Roz raat Manager Agent ki report ready.": "Roz raat Manager Agent ki report ready.", "Low-Stock Alert": "Stock Kam Alert", "Stock kam ho to pehle se alert.": "Stock kam ho to pehle se alert.", "New Customer Welcome": "Naye Customer ko Khush Amdeed", "Naye customer ko welcome message.": "Naye customer ko welcome message.", "Give your first task to an agent — add a customer or an order to begin.": "Agent ko pehla task dein — shuru karne ke liye customer ya order add karein.", "Add your first customer above, or tell Khata Agent: Ahmed ka 500 udhaar likho.": "Upar pehla customer add karein, ya Khata Agent ko kahein: Ahmed ka 500 udhaar likho.", "Your generated posts will be saved here.": "Aap ki banayi posts yahan save hongi.", "Clear": "Clear", "WhatsApp copy": "WhatsApp copy", "Orders aane par dikhega": "Orders aane par dikhega", "Udhaar jo wapas lena hai": "Udhaar jo wapas lena hai", "Business name saved": "Business ka naam save ho gaya", "Customer name likhein": "Customer ka naam likhein", "Ye customer pehle se hai": "Ye customer pehle se hai", "Customer added": "Customer add ho gaya", "WhatsApp message copied": "WhatsApp message copy ho gaya", "Product likhein": "Product likhein", "Post ready": "Post tayyar hai", "Pehle post generate karein": "Pehle post generate karein", "Post copied": "Post copy ho gayi", "Report ready": "Report tayyar hai", "Report copied": "Report copy ho gayi", "Workflow executed": "Workflow chal gaya", "Workflow on": "Workflow on", "Workflow off": "Workflow off", "Talk in any language — Crewly understands English, Roman Urdu and Urdu, by voice or typing.": "Kisi bhi zubaan mein baat karein — Crewly English, Roman Urdu aur Urdu samajhta hai, voice se ya typing se.", "Voice & Language": "Voice aur Zubaan", "Talk to Crewly, your way": "Crewly se baat karein, apne tareeqay se", "Say it in English": "English mein kahein", "Say it in Urdu": "Urdu mein kahein", "Languages: English, Roman Urdu + Urdu": "Zubaanein: English, Roman Urdu + Urdu", "Crewly gives your shop a full AI team — Sales, Ledger, Marketing, Support and Manager agents working together in English, Roman Urdu and Urdu. Just give the task, by voice or typing.": "Crewly aap ki dukaan ko poori AI team deta hai — Sales, Khata, Marketing, Support aur Manager agents English, Roman Urdu aur Urdu mein mil kar kaam karte hain. Bas task dein, voice se ya typing se.", "Agent ko task dein English, Roman Urdu ya Urdu mein — voice se ya typing se. Har agent real action leta hai aur data save karta hai.": "Agent ko task dein English, Roman Urdu ya Urdu mein — voice se ya typing se. Har agent real action leta hai aur data save karta hai.", "Sahi agent action leta hai — khata, order, post ya report real data mein save.": "Sahi agent action leta hai — khata, order, post ya report real data mein save."}, "urdu": {"Home": "ہوم", "Dashboard": "ڈیش بورڈ", "Agents": "ایجنٹس", "Workflows": "ورک فلو", "Customers": "کسٹمرز", "Marketing": "مارکیٹنگ", "Reports": "رپورٹس", "Your AI team at work": "آپ کی AI ٹیم کام پر", "Ek dukaan.": "ایک دکان۔", "Paanch AI agents.": "پانچ AI ایجنٹس۔", "Kaam khud hota rahe.": "کام خود ہوتا رہے۔", "Meet Your Agents →": "اپنے ایجنٹس سے ملیں ←", "Open Dashboard": "ڈیش بورڈ کھولیں", "AI agents": "AI ایجنٹس", "Kaam ready": "کام تیار", "Languages: Roman Urdu + English": "زبانیں: رومن اردو + انگریزی", "Staff salary": "عملے کی تنخواہ", "The Team": "ٹیم", "Your 5 AI employees": "آپ کے 5 AI ملازمین", "Agents collaborate": "ایجنٹس مل کر کام کرتے ہیں", "See Workflows": "ورک فلو دیکھیں", "Problem": "مسئلہ", "Chhoti dukaan, bare kaam": "چھوٹی دکان، بڑے کام", "1. Task do": "1۔ کام دیں", "2. Agent kaam kare": "2۔ ایجنٹ کام کرے", "3. Business chale": "3۔ کاروبار چلے", "Plans": "پلانز", "Simple pricing": "آسان قیمتیں", "Most Popular": "سب سے مقبول", "Free": "مفت", "Start Free": "مفت شروع کریں", "Try Agents": "ایجنٹس آزمائیں", "See Reports": "رپورٹس دیکھیں", "FAQ": "عام سوالات", "Sawal jawab": "سوال جواب", "Command Center": "کمانڈ سینٹر", "Business Dashboard": "کاروباری ڈیش بورڈ", "Business name": "کاروبار کا نام", "Save": "محفوظ کریں", "Last 7 days sales": "پچھلے 7 دن کی فروخت", "Quick actions": "فوری اقدامات", "Agent activity": "ایجنٹ سرگرمی", "AI Team": "AI ٹیم", "Your 5 agents": "آپ کے 5 ایجنٹس", "Run Task": "کام چلائیں", "Automation": "خودکاری", "Execution log": "عمل درآمد لاگ", "CRM": "کسٹمر مینجمنٹ", "Add customer": "کسٹمر شامل کریں", "All customers": "تمام کسٹمرز", "Name": "نام", "Phone": "فون", "Balance": "بقایا", "Orders": "آرڈرز", "Action": "عمل", "Add": "شامل کریں", "Marketing Agent": "مارکیٹنگ ایجنٹ", "Content Generator": "مواد بنانے والا", "Product / service": "پروڈکٹ / سروس", "Offer": "آفر", "Tone": "انداز", "Language": "زبان", "Generate Post": "پوسٹ بنائیں", "Your post": "آپ کی پوسٹ", "Copy Post": "پوسٹ کاپی کریں", "Saved posts": "محفوظ پوسٹس", "Manager Agent": "مینیجر ایجنٹ", "Reports & Insights": "رپورٹس اور بصیرت", "Daily": "روزانہ", "Weekly": "ہفتہ وار", "Generate Report": "رپورٹ بنائیں", "Copy": "کاپی کریں", "Download": "ڈاؤن لوڈ کریں", "Sales Agent": "سیلز ایجنٹ", "Khata Agent": "کھاتہ ایجنٹ", "Support Agent": "سپورٹ ایجنٹ", "Friendly": "دوستانہ", "Premium": "پریمیم", "Funny": "مزاحیہ", "English": "انگریزی", "Roman Urdu": "رومن اردو", "Built by": "بنایا گیا", "Your AI team at work.": "آپ کی AI ٹیم کام پر۔", "Sales today": "آج کی فروخت", "Orders today": "آج کے آرڈرز", "Pending udhaar": "بقایا ادھار", "Send": "بھیجیں", "Try example": "مثال آزمائیں", "▶ Run Now": "▶ ابھی چلائیں", "Best customer": "بہترین کسٹمر", "Top product": "سب سے زیادہ بکنے والی چیز", "Pending recovery": "بقایا وصولی", "Total orders": "کل آرڈرز", "No customers yet": "ابھی کوئی کسٹمر نہیں", "No posts yet": "ابھی کوئی پوسٹ نہیں", "No agent activity yet": "ابھی کوئی ایجنٹ سرگرمی نہیں", "Orders aur sales": "آرڈرز اور فروخت", "Udhaar, payment, balance": "ادھار، ادائیگی، بقایا", "Posts aur offers": "پوسٹس اور آفرز", "Customer sawalon ke jawab": "کسٹمر کے سوالات کے جواب", "Report aur insights": "رپورٹ اور بصیرت", "Har agent ka apna kaam, lekin sab ek hi business data par kaam karte hain — order Sales likhe, Khata update ho, Manager report de.": "ہر ایجنٹ کا اپنا کام ہے، لیکن سب ایک ہی کاروباری ڈیٹا پر کام کرتے ہیں۔", "Aaj ka business ek nazar mein — sales, orders, pending udhaar aur agent activity.": "آج کا کاروبار ایک نظر میں — فروخت، آرڈرز، بقایا ادھار اور ایجنٹ سرگرمی۔", "Agent ko task dein Roman Urdu ya English mein. Har agent real action leta hai aur data save karta hai.": "ایجنٹ کو رومن اردو یا انگریزی میں کام دیں۔ ہر ایجنٹ حقیقی عمل کرتا ہے اور ڈیٹا محفوظ کرتا ہے۔", "Automatic kaam set karein. Run Now se workflow abhi chala kar log dekhein.": "خودکار کام سیٹ کریں۔ ابھی چلائیں سے ورک فلو چلا کر لاگ دیکھیں۔", "Customers, balances aur orders — sab ek jagah.": "کسٹمرز، بقایا اور آرڈرز — سب ایک جگہ۔", "Product aur offer dein, ready-to-post WhatsApp / Facebook post mil jayega.": "پروڈکٹ اور آفر دیں، تیار واٹس ایپ / فیس بک پوسٹ مل جائے گی۔", "Real business data se daily aur weekly report — copy ya download karein.": "حقیقی کاروباری ڈیٹا سے روزانہ اور ہفتہ وار رپورٹ — کاپی یا ڈاؤن لوڈ کریں۔", "Customer name": "کسٹمر کا نام", "Search customer...": "کسٹمر تلاش کریں...", "/month": "/ماہ", "5 AI agents": "5 AI ایجنٹس", "Aap ke browser mein. Koi account nahi, data bahar nahi jata.": "آپ کے براؤزر میں۔ کوئی اکاؤنٹ نہیں، ڈیٹا باہر نہیں جاتا۔", "Business": "کاروبار", "Crewly logo": "Crewly لوگو", "Customer ke sawalon ka jawab: price, delivery, timing, location.": "کسٹمر کے سوالات کے جواب: قیمت، ڈیلیوری، وقت، پتہ۔", "Daily report": "روزانہ رپورٹ", "Daily report, insights aur recovery action plan deta hai.": "روزانہ رپورٹ، بصیرت اور وصولی کا عملی منصوبہ دیتا ہے۔", "Dashboard kholo, pehla customer ya order add karo, phir agents ko task do.": "ڈیش بورڈ کھولیں، پہلا کسٹمر یا آرڈر شامل کریں، پھر ایجنٹس کو کام دیں۔", "Dashboard par sale, pending udhaar aur agent activity live dikhti hai.": "ڈیش بورڈ پر فروخت، بقایا ادھار اور ایجنٹ سرگرمی لائیو نظر آتی ہے۔", "Ek task do, sahi agent khud select hota hai. Workflows se order confirmation, udhaar reminder aur daily report automatic.": "ایک کام دیں، صحیح ایجنٹ خود منتخب ہوتا ہے۔ ورک فلو سے آرڈر تصدیق، ادھار یاد دہانی اور روزانہ رپورٹ خودکار۔", "Everything in Free": "مفت پلان کی تمام سہولتیں", "Everything in Pro": "پرو کی تمام سہولتیں", "Generate dabayein — report aap ke real orders aur khata se banegi.": "جنریٹ دبائیں — رپورٹ آپ کے حقیقی آرڈرز اور کھاتے سے بنے گی۔", "Khata + orders": "کھاتہ + آرڈرز", "Khata notebook mein, orders WhatsApp par bikhray, marketing ke liye time nahi, aur din ke end par hisaab alag tension. Crewly ye sab ek jagah, aap ki zubaan mein karta hai.": "کھاتہ نوٹ بک میں، آرڈرز واٹس ایپ پر بکھرے، مارکیٹنگ کا وقت نہیں، اور دن کے آخر میں حساب الگ پریشانی۔ Crewly یہ سب ایک جگہ، آپ کی زبان میں کرتا ہے۔", "Kya mujhe English aani chahiye?": "کیا مجھے انگریزی آنی چاہیے؟", "Marketing posts": "مارکیٹنگ پوسٹس", "Menu": "مینیو", "Mera data kahan rehta hai?": "میرا ڈیٹا کہاں رہتا ہے؟", "Multi-shop dashboard": "کئی دکانوں کا ڈیش بورڈ", "Nahi. Agents Roman Urdu aur English dono samajhte hain.": "نہیں۔ ایجنٹس انگریزی، رومن اردو اور اردو تینوں سمجھتے ہیں — آواز سے یا لکھ کر۔", "Opening udhaar (optional)": "ابتدائی ادھار (اختیاری)", "Orders likhta hai, sale track karta hai, customer ko confirmation bhejta hai.": "آرڈرز لکھتا ہے، فروخت ٹریک کرتا ہے، کسٹمر کو تصدیق بھیجتا ہے۔", "Priority support": "ترجیحی سپورٹ", "Pro": "پرو", "Product likh kar Generate dabayein.": "پروڈکٹ لکھ کر جنریٹ دبائیں۔", "Roman Urdu ya English mein likho: “Ahmed ka 500 udhaar likho”.": "انگریزی، رومن اردو یا اردو میں لکھیں: ”احمد کا 500 ادھار لکھو“۔", "Shuruaat kaise karun?": "شروعات کیسے کروں؟", "Start free. Jab business barhe, upgrade karo.": "مفت شروع کریں۔ جب کاروبار بڑھے، اپ گریڈ کریں۔", "Team access": "ٹیم رسائی", "Udhaar reminders": "ادھار یاد دہانیاں", "Udhaar, payment aur balance — poora khata Roman Urdu mein.": "ادھار، ادائیگی اور بقایا — مکمل کھاتہ آپ کی زبان میں۔", "Urdu": "اردو", "Weekly insights": "ہفتہ وار بصیرت", "WhatsApp aur Facebook posts, offers aur hashtags ready karta hai.": "واٹس ایپ اور فیس بک پوسٹس، آفرز اور ہیش ٹیگز تیار کرتا ہے۔", "WhatsApp automation": "واٹس ایپ خودکاری", "WhatsApp number (optional)": "واٹس ایپ نمبر (اختیاری)", "Workflow run karein, steps yahan dikhenge.": "ورک فلو چلائیں، مراحل یہاں نظر آئیں گے۔", "e.g. 20% OFF — sirf aaj": "مثلاً 20% رعایت — صرف آج", "e.g. Ahmed Foods": "مثلاً احمد فوڈز", "e.g. Ahmed ka 500 udhaar likho / biryani post banao / report do": "مثلاً احمد کا 500 ادھار لکھو / بریانی پوسٹ بناؤ / رپورٹ دو", "e.g. Chicken Biryani": "مثلاً چکن بریانی", "© 2026 IkramiFy. Your business data stays in your browser.": "© 2026 IkramiFy۔ آپ کا کاروباری ڈیٹا آپ کے براؤزر میں رہتا ہے۔", "“2 biryani order Ahmed 700”": "”احمد کے لیے 2 بریانی آرڈر، 700“", "“Aaj ki report do”": "”آج کی رپورٹ دو“", "“Ahmed ka 500 udhaar likho”": "”احمد کا 500 ادھار لکھو“", "“Biryani post banao”": "”بریانی کی پوسٹ بناؤ“", "“Delivery available hai?”": "”کیا ڈیلیوری دستیاب ہے؟“", "⚡ Smart task — sahi agent khud select hoga": "⚡ اسمارٹ ٹاسک — صحیح ایجنٹ خود منتخب ہوگا", "👥 Add customer": "👥 کسٹمر شامل کریں", "📈 Generate report": "📈 رپورٹ بنائیں", "📣 Create marketing post": "📣 مارکیٹنگ پوسٹ بنائیں", "🤖 Give an agent a task": "🤖 ایجنٹ کو کام دیں", "Home — Crewly by IkramiFy": "ہوم — Crewly by IkramiFy", "Dashboard — Crewly by IkramiFy": "ڈیش بورڈ — Crewly by IkramiFy", "Agents — Crewly by IkramiFy": "ایجنٹس — Crewly by IkramiFy", "Workflows — Crewly by IkramiFy": "ورک فلو — Crewly by IkramiFy", "Customers — Crewly by IkramiFy": "کسٹمرز — Crewly by IkramiFy", "Marketing — Crewly by IkramiFy": "مارکیٹنگ — Crewly by IkramiFy", "Reports — Crewly by IkramiFy": "رپورٹس — Crewly by IkramiFy", "● Active": "● فعال", "● Paused": "● رکا ہوا", "● On": "● آن", "● Off": "● آف", "Task likhein ya example try karein.": "کام لکھیں یا مثال آزمائیں۔", "2 biryani order Ahmed 700": "احمد کے لیے 2 بریانی آرڈر 700", "Ahmed ka 500 udhaar likho": "احمد کا 500 ادھار لکھو", "Chicken biryani post banao": "چکن بریانی کی پوسٹ بناؤ", "Delivery available hai?": "کیا ڈیلیوری دستیاب ہے؟", "Aaj ki report do": "آج کی رپورٹ دو", "Auto Order Confirmation": "خودکار آرڈر تصدیق", "Har new order par customer ko WhatsApp confirmation ready.": "ہر نئے آرڈر پر کسٹمر کے لیے واٹس ایپ تصدیق تیار۔", "Udhaar Reminder": "ادھار یاد دہانی", "Pending balance walon ke liye polite reminder message.": "بقایا والے کسٹمرز کے لیے شائستہ یاد دہانی پیغام۔", "Daily Report — 9 PM": "روزانہ رپورٹ — رات 9 بجے", "Roz raat Manager Agent ki report ready.": "ہر رات مینیجر ایجنٹ کی رپورٹ تیار۔", "Low-Stock Alert": "اسٹاک کم ہونے کا الرٹ", "Stock kam ho to pehle se alert.": "اسٹاک کم ہونے سے پہلے الرٹ ملے۔", "New Customer Welcome": "نئے کسٹمر کو خوش آمدید", "Naye customer ko welcome message.": "ہر نئے کسٹمر کے لیے خوش آمدید پیغام۔", "Give your first task to an agent — add a customer or an order to begin.": "ایجنٹ کو پہلا کام دیں — شروع کرنے کے لیے کسٹمر یا آرڈر شامل کریں۔", "Add your first customer above, or tell Khata Agent: Ahmed ka 500 udhaar likho.": "اوپر پہلا کسٹمر شامل کریں، یا کھاتہ ایجنٹ کو کہیں: احمد کا 500 ادھار لکھو۔", "Your generated posts will be saved here.": "آپ کی بنائی گئی پوسٹس یہاں محفوظ ہوں گی۔", "Clear": "صاف", "WhatsApp copy": "واٹس ایپ کاپی", "Orders aane par dikhega": "آرڈرز آنے پر نظر آئے گا", "Udhaar jo wapas lena hai": "ادھار جو واپس لینا ہے", "Business name saved": "کاروبار کا نام محفوظ ہو گیا", "Customer name likhein": "کسٹمر کا نام لکھیں", "Ye customer pehle se hai": "یہ کسٹمر پہلے سے موجود ہے", "Customer added": "کسٹمر شامل ہو گیا", "WhatsApp message copied": "واٹس ایپ پیغام کاپی ہو گیا", "Product likhein": "پروڈکٹ لکھیں", "Post ready": "پوسٹ تیار ہے", "Pehle post generate karein": "پہلے پوسٹ بنائیں", "Post copied": "پوسٹ کاپی ہو گئی", "Report ready": "رپورٹ تیار ہے", "Report copied": "رپورٹ کاپی ہو گئی", "Workflow executed": "ورک فلو چل گیا", "Workflow on": "ورک فلو آن", "Workflow off": "ورک فلو آف", "Talk in any language — Crewly understands English, Roman Urdu and Urdu, by voice or typing.": "کسی بھی زبان میں بات کریں — Crewly انگریزی، رومن اردو اور اردو سمجھتا ہے، آواز سے یا لکھ کر۔", "Voice & Language": "آواز اور زبان", "Talk to Crewly, your way": "Crewly سے بات کریں، اپنے طریقے سے", "Say it in English": "انگریزی میں کہیں", "Say it in Urdu": "اردو میں کہیں", "Languages: English, Roman Urdu + Urdu": "زبانیں: انگریزی، رومن اردو + اردو", "Crewly gives your shop a full AI team — Sales, Ledger, Marketing, Support and Manager agents working together in English, Roman Urdu and Urdu. Just give the task, by voice or typing.": "Crewly آپ کی دکان کو مکمل AI ٹیم دیتا ہے — سیلز، کھاتہ، مارکیٹنگ، سپورٹ اور مینیجر ایجنٹس انگریزی، رومن اردو اور اردو میں مل کر کام کرتے ہیں۔ بس کام دیں، آواز سے یا لکھ کر۔", "Agent ko task dein English, Roman Urdu ya Urdu mein — voice se ya typing se. Har agent real action leta hai aur data save karta hai.": "ایجنٹ کو انگریزی، رومن اردو یا اردو میں کام دیں — آواز سے یا لکھ کر۔ ہر ایجنٹ حقیقی عمل کرتا ہے اور ڈیٹا محفوظ کرتا ہے۔", "Sahi agent action leta hai — khata, order, post ya report real data mein save.": "صحیح ایجنٹ عمل کرتا ہے — کھاتہ، آرڈر، پوسٹ یا رپورٹ حقیقی ڈیٹا میں محفوظ۔"}};
var LANG_KEY="kaamkar_lang";
function getLang(){try{return localStorage.getItem(LANG_KEY)||"roman";}catch(e){return "roman";}}
var originals=new WeakMap();

/* Phrase patterns for dynamic text (agent replies, workflow steps, feed, toasts) */
var PATTERNS={
en:[
 [/^Step (\d+)$/,"Step $1"],
 ["Task likhein, main kar dunga.","Write a task and I will do it."],
 ["Ye agent paused hai. Pehle agent ko Active karein.","This agent is paused. Activate it first."],
 ["Customer ka naam likhein, maslan:","Enter the customer name, for example:"],
 ["abhi khata mein nahi hai. Pehle udhaar likhein:","is not in the ledger yet. First record credit:"],
 ["khata mein nahi hai, payment nahi likh sakta.","is not in the ledger, so a payment cannot be recorded."],
 ["Naam aur rakam likhein, maslan:","Enter the name and amount, for example:"],
 ["Payment likh di.","Payment recorded."],
 ["Udhaar likh diya.","Credit recorded."],
 [" ka total balance","'s total balance is"],
 [" ka baaki balance","'s remaining balance is"],
 [" ka balance","'s balance is"],
 ["Main khata sambhalta hoon. Try:","I manage the ledger. Try:"],
 ["Ahmed ka 500 udhaar likho","Record Ahmed's credit of 500"],
 ["Ahmed ne 200 diye","Ahmed paid 200"],
 ["Ahmed ka balance kitna hai?","What is Ahmed's balance?"],
 ["Aaj abhi koi sale nahi hui. Pehla order likhein:","No sales yet today. Record the first order:"],
 ["Aaj ki sale","Today's sales are"],
 [" hai, ",", from "],
 [" orders se."," orders."],
 ["Price bhi likhein, maslan:","Please include the price, for example:"],
 ["2 biryani order Ahmed 700","Order 2 biryani for Ahmed, 700"],
 ["Order confirm!","Order confirmed!"],
 ["Main sales sambhalta hoon. Try:","I manage sales. Try:"],
 ["aaj ki sale kitni hui?","what are today's sales?"],
 ["Agent samajh nahi aya.","Agent not recognized."],
 ["Assalam-o-Alaikum! Prices product par depend karti hain. Product ka naam bhejein, main exact price bata dunga.","Hello! Prices depend on the product. Send the product name and I will tell you the exact price."],
 ["Ji, home delivery available hai. Apna address aur order WhatsApp par bhejein, hum confirm kar denge.","Yes, home delivery is available. Send your address and order on WhatsApp and we will confirm."],
 ["Hum roz subah 9 se raat 10 baje tak khulay hain.","We are open every day from 9 AM to 10 PM."],
 ["Hamari shop ka address WhatsApp par share kar diya jayega. Aap kis area se hain?","Our shop address will be shared on WhatsApp. Which area are you from?"],
 ["Wa-Alaikum-Assalam!","Hello!"],
 ["mein khush amdeed. Main aap ki kya madad kar sakta hoon?","welcome. How can I help you?"],
 ["Shukriya message ke liye! Aap ka sawal note kar liya hai, team jald jawab degi. Order ke liye product ka naam bhejein.","Thank you for your message! Your question has been noted and the team will reply soon. Send a product name to order."],
 ["Latest order found:","Latest order found:"],
 ["Confirmation message ready: Assalam-o-Alaikum","Confirmation message ready: Hello"],
 ["aap ka order confirm hai. Total","your order is confirmed. Total"],
 ["Ready to send on WhatsApp ✓","Ready to send on WhatsApp ✓"],
 ["No orders yet","No orders yet"],
 ["Pehla order Sales Agent se likhein, phir confirmation automatic hoga.","Record the first order with the Sales Agent, then confirmations become automatic."],
 ["Reminder ready for","Reminder ready for"],
 ["Aap ka baaki balance","Your remaining balance is"],
 ["hai. Shukriya!",". Thank you!"],
 ["Total recovery target:","Total recovery target:"],
 ["Khata clear hai ✓","Ledger is clear ✓"],
 ["Koi pending udhaar nahi.","No pending credit."],
 ["Top selling item:","Top selling item:"],
 ["Stock check karein — zyada bikne wali item khatam na ho jaye.","Check stock — do not let the best-selling item run out."],
 ["No sales data yet","No sales data yet"],
 ["Orders aane par stock alerts kaam karenge.","Stock alerts will work once orders come in."],
 ["Welcome message ready for","Welcome message ready for"],
 ["mein khush amdeed.","welcome."],
 ["No customers yet","No customers yet"],
 ["Pehla customer add karein.","Add your first customer."],
 ["Customer added:","Customer added:"],
 ["Post generated:","Post generated:"],
 ["Promo post generated:","Promo post generated:"],
 ["Daily report generated","Daily report generated"],
 ["Weekly report generated","Weekly report generated"],
 [" executed"," executed"],
 [" agent active"," agent active"],
 [" agent paused"," agent paused"],
 [" total sales"," total sales"],
 [" sold"," sold"],
 [" customers"," customers"],
 ["My Business","My Business"],
 [" — Dashboard"," — Dashboard"],
 ["SALES AGENT","SALES AGENT"],["KHATA AGENT","LEDGER AGENT"],
 ["MARKETING AGENT","MARKETING AGENT"],["SUPPORT AGENT","SUPPORT AGENT"],["MANAGER AGENT","MANAGER AGENT"],
 ["Order:","Order:"],[" for "," for "],
 [/ hai\.$/,"."]
],
roman:[
 ["My Business","Mera Business"]
],
urdu:[
 [/^Step (\d+)$/,"مرحلہ $1"],
 ["Task likhein, main kar dunga.","کام لکھیں، میں کر دوں گا۔"],
 ["Ye agent paused hai. Pehle agent ko Active karein.","یہ ایجنٹ رکا ہوا ہے۔ پہلے اسے فعال کریں۔"],
 ["Customer ka naam likhein, maslan:","کسٹمر کا نام لکھیں، مثلاً:"],
 ["abhi khata mein nahi hai. Pehle udhaar likhein:","ابھی کھاتے میں نہیں ہے۔ پہلے ادھار لکھیں:"],
 ["khata mein nahi hai, payment nahi likh sakta.","کھاتے میں نہیں ہے، ادائیگی نہیں لکھ سکتا۔"],
 ["Naam aur rakam likhein, maslan:","نام اور رقم لکھیں، مثلاً:"],
 ["Payment likh di.","ادائیگی لکھ دی۔"],
 ["Udhaar likh diya.","ادھار لکھ دیا۔"],
 ["ka total balance","کا کل بقایا"],
 ["ka baaki balance","کا باقی بقایا"],
 ["ka balance","کا بقایا"],
 ["Main khata sambhalta hoon. Try:","میں کھاتہ سنبھالتا ہوں۔ آزمائیں:"],
 ["Ahmed ka 500 udhaar likho","احمد کا 500 ادھار لکھو"],
 ["Ahmed ne 200 diye","احمد نے 200 دیے"],
 ["Ahmed ka balance kitna hai?","احمد کا بقایا کتنا ہے؟"],
 ["Aaj abhi koi sale nahi hui. Pehla order likhein:","آج ابھی کوئی فروخت نہیں ہوئی۔ پہلا آرڈر لکھیں:"],
 ["Aaj ki sale","آج کی فروخت"],
 [" hai, "," ہے، "],
 [" orders se."," آرڈرز سے۔"],
 ["Price bhi likhein, maslan:","قیمت بھی لکھیں، مثلاً:"],
 ["2 biryani order Ahmed 700","احمد کے لیے 2 بریانی آرڈر، 700"],
 ["Order confirm!","آرڈر کنفرم!"],
 ["Status: New.","حالت: نیا۔"],
 ["Main sales sambhalta hoon. Try:","میں سیلز سنبھالتا ہوں۔ آزمائیں:"],
 ["aaj ki sale kitni hui?","آج کی فروخت کتنی ہوئی؟"],
 ["Agent samajh nahi aya.","ایجنٹ سمجھ نہیں آیا۔"],
 ["Assalam-o-Alaikum! Prices product par depend karti hain. Product ka naam bhejein, main exact price bata dunga.","السلام علیکم! قیمتیں پروڈکٹ پر منحصر ہیں۔ پروڈکٹ کا نام بھیجیں، میں درست قیمت بتا دوں گا۔"],
 ["Ji, home delivery available hai. Apna address aur order WhatsApp par bhejein, hum confirm kar denge.","جی، ہوم ڈیلیوری دستیاب ہے۔ اپنا پتہ اور آرڈر واٹس ایپ پر بھیجیں، ہم تصدیق کر دیں گے۔"],
 ["Hum roz subah 9 se raat 10 baje tak khulay hain.","ہم روز صبح 9 سے رات 10 بجے تک کھلے ہیں۔"],
 ["Hamari shop ka address WhatsApp par share kar diya jayega. Aap kis area se hain?","ہماری دکان کا پتہ واٹس ایپ پر شیئر کر دیا جائے گا۔ آپ کس علاقے سے ہیں؟"],
 ["Wa-Alaikum-Assalam!","وعلیکم السلام!"],
 ["mein khush amdeed. Main aap ki kya madad kar sakta hoon?","میں خوش آمدید۔ میں آپ کی کیا مدد کر سکتا ہوں؟"],
 ["Shukriya message ke liye! Aap ka sawal note kar liya hai, team jald jawab degi. Order ke liye product ka naam bhejein.","پیغام کا شکریہ! آپ کا سوال نوٹ کر لیا ہے، ٹیم جلد جواب دے گی۔ آرڈر کے لیے پروڈکٹ کا نام بھیجیں۔"],
 ["Latest order found:","تازہ ترین آرڈر ملا:"],
 ["Confirmation message ready: Assalam-o-Alaikum","تصدیقی پیغام تیار: السلام علیکم"],
 ["aap ka order confirm hai. Total","آپ کا آرڈر کنفرم ہے۔ کل"],
 ["Ready to send on WhatsApp ✓","واٹس ایپ پر بھیجنے کے لیے تیار ✓"],
 ["No orders yet","ابھی کوئی آرڈر نہیں"],
 ["Pehla order Sales Agent se likhein, phir confirmation automatic hoga.","پہلا آرڈر سیلز ایجنٹ سے لکھیں، پھر تصدیق خودکار ہوگی۔"],
 ["Reminder ready for","یاد دہانی تیار برائے"],
 ["Aap ka baaki balance","آپ کا باقی بقایا"],
 ["hai. Shukriya!","ہے۔ شکریہ!"],
 ["Total recovery target:","کل وصولی ہدف:"],
 ["Khata clear hai ✓","کھاتہ صاف ہے ✓"],
 ["Koi pending udhaar nahi.","کوئی بقایا ادھار نہیں۔"],
 ["Top selling item:","سب سے زیادہ بکنے والی چیز:"],
 ["Stock check karein — zyada bikne wali item khatam na ho jaye.","اسٹاک چیک کریں — زیادہ بکنے والی چیز ختم نہ ہو جائے۔"],
 ["No sales data yet","ابھی فروخت کا ڈیٹا نہیں"],
 ["Orders aane par stock alerts kaam karenge.","آرڈرز آنے پر اسٹاک الرٹس کام کریں گے۔"],
 ["Welcome message ready for","خوش آمدید پیغام تیار برائے"],
 ["Assalam-o-Alaikum","السلام علیکم"],
 ["mein khush amdeed.","میں خوش آمدید۔"],
 ["No customers yet","ابھی کوئی کسٹمر نہیں"],
 ["Pehla customer add karein.","پہلا کسٹمر شامل کریں۔"],
 ["Customer added:","کسٹمر شامل ہوا:"],
 ["Post generated:","پوسٹ بنائی گئی:"],
 ["Promo post generated:","پرومو پوسٹ بنائی گئی:"],
 ["Daily report generated","روزانہ رپورٹ بنائی گئی"],
 ["Weekly report generated","ہفتہ وار رپورٹ بنائی گئی"],
 [" executed"," چلایا گیا"],
 [" agent active"," ایجنٹ فعال"],
 [" agent paused"," ایجنٹ رکا ہوا"],
 [" total sales"," کل فروخت"],
 [" sold"," فروخت ہوئی"],
 [" customers"," کسٹمرز"],
 ["My Business","میرا کاروبار"],
 [" — Dashboard"," — ڈیش بورڈ"],
 ["SALES AGENT","سیلز ایجنٹ"],["KHATA AGENT","کھاتہ ایجنٹ"],
 ["MARKETING AGENT","مارکیٹنگ ایجنٹ"],["SUPPORT AGENT","سپورٹ ایجنٹ"],["MANAGER AGENT","مینیجر ایجنٹ"],
 ["Order:","آرڈر:"],[" for "," برائے "],
 ["Sales Agent","سیلز ایجنٹ"],["Khata Agent","کھاتہ ایجنٹ"],["Marketing Agent","مارکیٹنگ ایجنٹ"],
 ["Support Agent","سپورٹ ایجنٹ"],["Manager Agent","مینیجر ایجنٹ"],["Workflow","ورک فلو"],
 [/ hai\.$/," ہے۔"]
]};
function applyPatterns(text,lang){
  var list=PATTERNS[lang]||[];
  for(var i=0;i<list.length;i++){
    var p=list[i];
    if(p[0] instanceof RegExp) text=text.replace(p[0],p[1]);
    else if(p[0]!==p[1]) text=text.split(p[0]).join(p[1]);
  }
  return text;
}

function translateNode(node,lang){
  var orig=originals.get(node);
  if(orig===undefined){orig=node.nodeValue;originals.set(node,orig);}
  var key=orig.trim(); if(!key) return;
  var dict=I18N[lang]||{};
  if(dict[key]) node.nodeValue=orig.replace(key,dict[key]);
  else node.nodeValue=applyPatterns(orig,lang);
}
function apply(lang){
  lang=lang||getLang();
  document.documentElement.lang=lang==="urdu"?"ur":lang==="roman"?"ur-Latn":"en";
  document.documentElement.dir=lang==="urdu"?"rtl":"ltr";
  var walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
  var nodes=[]; while(walker.nextNode()) nodes.push(walker.currentNode);
  nodes.forEach(function(n){if(n.parentElement&&!/SCRIPT|STYLE/.test(n.parentElement.tagName)&&!n.parentElement.closest('[data-no-i18n]'))translateNode(n,lang);});
  var d0=I18N[lang]||{};
  if(!document.__origTitle)document.__origTitle=document.title;
  document.title=d0[document.__origTitle]||document.__origTitle;
  document.querySelectorAll('[aria-label],[alt]').forEach(function(el){
    ['aria-label','alt'].forEach(function(attr){
      var v=el.getAttribute(attr); if(!v)return;
      var store='i18n_'+attr.replace('-','');
      if(!el.dataset[store])el.dataset[store]=v;
      el.setAttribute(attr,d0[el.dataset[store]]||el.dataset[store]);
    });
  });
  document.querySelectorAll("[placeholder]").forEach(function(el){
    if(!el.dataset.i18nPh) el.dataset.i18nPh=el.getAttribute("placeholder");
    var d=I18N[lang]||{}; el.setAttribute("placeholder",d[el.dataset.i18nPh]||applyPatterns(el.dataset.i18nPh,lang));
  });
  var sel=document.getElementById("langSwitch"); if(sel) sel.value=lang;
  try{var s=KK.load();s.lang=lang;KK.save(s);}catch(e){}
}
function setLang(lang){try{localStorage.setItem(LANG_KEY,lang);}catch(e){} apply(lang);}
function inject(){
  var nav=document.querySelector("header .nav"); if(!nav||document.getElementById("langSwitch"))return;
  var wrap=document.createElement("div"); wrap.className="lang-switch";
  wrap.innerHTML='<span aria-hidden="true">🌐</span><select id="langSwitch" aria-label="Language / Zubaan"><option value="en">English</option><option value="roman">Roman Urdu</option><option value="urdu">اردو</option></select>';
  var burger=nav.querySelector(".burger");
  if(burger) nav.insertBefore(wrap,burger); else nav.appendChild(wrap);
  wrap.querySelector("select").addEventListener("change",function(){setLang(this.value);});
  apply(getLang());
  var mo=new MutationObserver(function(){mo.disconnect();apply(getLang());mo.observe(document.body,{childList:true,subtree:true});});
  mo.observe(document.body,{childList:true,subtree:true});
}
var KK=(typeof window!=="undefined"?window:globalThis).KK; KK.I18N=I18N; KK.setLang=setLang; KK.getLang=getLang; KK.applyI18n=apply;
/* Agent replies respect selected language */
var _origTask=KK.agentTask;
KK.agentTask=function(s,agent,text){
  var r=_origTask(s,agent,text); var lang=s.lang||getLang();
  if(r&&r.reply&&!r.isPost) r.reply=applyPatterns(r.reply,lang);
  return r;
};
KK.routeTask=function(s,text){var low=String(text||"").toLowerCase();
  if(/udhaar|balance|khata|payment|diye/.test(low))return{agent:"khata",result:KK.agentTask(s,"khata",text)};
  if(/post|promo|marketing|facebook|instagram/.test(low))return{agent:"marketing",result:KK.agentTask(s,"marketing",text)};
  if(/report|summary|manager|performance/.test(low))return{agent:"manager",result:KK.agentTask(s,"manager",text)};
  if(/delivery|timing|location|price kya|customer pooch/.test(low))return{agent:"support",result:KK.agentTask(s,"support",text)};
  return{agent:"sales",result:KK.agentTask(s,"sales",text)};};
if(typeof document!=="undefined"){if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",inject);else inject();}
})();

/* Crewly UI polish — header shadow, scroll reveal, chart draw-in, language fade */
(function(){
  if(typeof document==="undefined")return;
  document.documentElement.classList.add("js");
  function init(){
    var header=document.querySelector("header");
    if(header){
      var onScroll=function(){header.classList.toggle("scrolled",window.scrollY>8);};
      window.addEventListener("scroll",onScroll,{passive:true}); onScroll();
    }
    document.querySelectorAll(".card,.sec-head,details,.panel").forEach(function(el){
      if(!el.classList.contains("reveal"))el.classList.add("reveal");
    });
    var els=document.querySelectorAll(".reveal");
    if("IntersectionObserver" in window){
      var io=new IntersectionObserver(function(entries){
        entries.forEach(function(e){
          if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target);}
        });
      },{threshold:.12,rootMargin:"0px 0px -40px 0px"});
      els.forEach(function(el){io.observe(el);});
      setTimeout(function(){els.forEach(function(el){el.classList.add("in");});},1600);
    }else{
      els.forEach(function(el){el.classList.add("in");});
    }
    /* Chart bars: tag + stagger draw-in */
    var chart=document.getElementById("chart");
    if(chart){
      var bars=chart.querySelectorAll("div[style*='border-radius']");
      bars.forEach(function(bar,i){
        bar.classList.add("chart-bar");
        bar.style.animationDelay=(i*0.08)+"s";
      });
    }
    /* Language switch smooth fade */
    var sel=document.getElementById("langSwitch");
    if(sel){
      sel.addEventListener("change",function(){
        document.body.classList.add("lang-fading");
        setTimeout(function(){document.body.classList.remove("lang-fading");},260);
      });
    }
    /* Workflow / feed lines typing-in stagger */
    document.querySelectorAll(".feed-item").forEach(function(el,i){
      el.style.animationDelay=Math.min(i*0.07,0.7)+"s";
    });
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);
  else init();
})();

/* Crewly hero animation — soft orbs + agent network lines (canvas) */
(function(){
  if(typeof document==="undefined")return;
  function init(){
    var canvas=document.getElementById("heroCanvas");
    if(!canvas||!canvas.getContext)return;
    var hero=canvas.parentElement, ctx=canvas.getContext("2d");
    var reduced=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var W=0,H=0,nodes=[],orbs=[],raf=null,running=false;
    var COLORS=["20,67,47","233,161,59","27,90,62"];
    function resize(){
      var r=hero.getBoundingClientRect();
      var dpr=Math.min(window.devicePixelRatio||1,2);
      W=r.width; H=r.height;
      canvas.width=Math.max(1,Math.round(W*dpr));
      canvas.height=Math.max(1,Math.round(H*dpr));
      ctx.setTransform(dpr,0,0,dpr,0,0);
      var count=W<640?20:Math.min(44,Math.round(W/30));
      nodes=[];
      for(var i=0;i<count;i++){
        nodes.push({x:Math.random()*W,y:Math.random()*H,
          vx:(Math.random()-.5)*.22,vy:(Math.random()-.5)*.22,
          r:1.8+Math.random()*3.2,c:COLORS[i%3],pulse:Math.random()*Math.PI*2});
      }
      orbs=[];
      var orbCount=W<640?3:5;
      for(var j=0;j<orbCount;j++){
        orbs.push({x:Math.random()*W,y:Math.random()*H,
          r:70+Math.random()*90,c:COLORS[j%3],
          vx:(Math.random()-.5)*.08,vy:(Math.random()-.5)*.08,ph:Math.random()*Math.PI*2});
      }
    }
    function draw(t){
      ctx.clearRect(0,0,W,H);
      var i,j,n,o;
      for(i=0;i<orbs.length;i++){o=orbs[i];
        var breathe=1+Math.sin(t/2400+o.ph)*.08;
        var g=ctx.createRadialGradient(o.x,o.y,0,o.x,o.y,o.r*breathe);
        g.addColorStop(0,"rgba("+o.c+",0.10)");
        g.addColorStop(1,"rgba("+o.c+",0)");
        ctx.fillStyle=g;
        ctx.beginPath();ctx.arc(o.x,o.y,o.r*breathe,0,Math.PI*2);ctx.fill();
      }
      var LINK=150;
      ctx.lineWidth=1;
      for(i=0;i<nodes.length;i++)for(j=i+1;j<nodes.length;j++){
        var a=nodes[i],b=nodes[j],dx=a.x-b.x,dy=a.y-b.y,d2=dx*dx+dy*dy;
        if(d2<LINK*LINK){
          var alpha=(1-Math.sqrt(d2)/LINK)*.22;
          ctx.strokeStyle="rgba(20,67,47,"+alpha.toFixed(3)+")";
          ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();
        }
      }
      for(i=0;i<nodes.length;i++){n=nodes[i];
        var pr=n.r*(1+Math.sin(t/1600+n.pulse)*.25);
        ctx.fillStyle="rgba("+n.c+",0.55)";
        ctx.beginPath();ctx.arc(n.x,n.y,pr,0,Math.PI*2);ctx.fill();
        ctx.fillStyle="rgba("+n.c+",0.14)";
        ctx.beginPath();ctx.arc(n.x,n.y,pr*2.6,0,Math.PI*2);ctx.fill();
      }
    }
    function step(t){
      if(!running)return;
      for(var i=0;i<nodes.length;i++){var n=nodes[i];
        n.x+=n.vx;n.y+=n.vy;
        if(n.x<-10)n.x=W+10; if(n.x>W+10)n.x=-10;
        if(n.y<-10)n.y=H+10; if(n.y>H+10)n.y=-10;
      }
      for(var j=0;j<orbs.length;j++){var o=orbs[j];
        o.x+=o.vx;o.y+=o.vy;
        if(o.x<-o.r)o.x=W+o.r; if(o.x>W+o.r)o.x=-o.r;
        if(o.y<-o.r)o.y=H+o.r; if(o.y>H+o.r)o.y=-o.r;
      }
      draw(t||0);
      raf=requestAnimationFrame(step);
    }
    function start(){if(running||reduced)return;running=true;raf=requestAnimationFrame(step);}
    function stop(){running=false;if(raf)cancelAnimationFrame(raf);raf=null;}
    resize();
    if(reduced){draw(0);}
    else{
      start();
      if("IntersectionObserver" in window){
        new IntersectionObserver(function(es){
          es.forEach(function(e){if(e.isIntersecting&&!document.hidden)start();else stop();});
        },{threshold:.02}).observe(hero);
      }
      document.addEventListener("visibilitychange",function(){
        if(document.hidden)stop();else start();
      });
    }
    var rt=null;
    window.addEventListener("resize",function(){
      clearTimeout(rt);
      rt=setTimeout(function(){resize();if(reduced)draw(0);},180);
    },{passive:true});
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);
  else init();
})();

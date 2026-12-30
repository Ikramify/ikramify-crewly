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
    var dnU=["اتوار","پیر","منگل","بدھ","جمعرات","جمعہ","ہفتہ"],dnR=["Itwaar","Peer","Mangal","Budh","Jumeraat","Jumma","Hafta"]; var lg=s.lang||"en"; week.push({day:(lg==="urdu"?dnU[d.getDay()]:lg==="roman"?dnR[d.getDay()]:d.toLocaleDateString("en",{weekday:"short"})),total:sum});}
  return {salesToday:salesToday,ordersToday:ordersToday,pending:pending,customers:s.customers.length,week:week,totalOrders:s.orders.length};
}
function topProduct(s){var m={}; s.orders.forEach(function(o){m[o.item]=(m[o.item]||0)+o.qty;}); var best=null; for(var k in m) if(!best||m[k]>m[best]) best=k; return best?{item:best,qty:m[best]}:null;}
function bestCustomer(s){var m={}; s.orders.forEach(function(o){m[o.customer]=(m[o.customer]||0)+o.total;}); var best=null; for(var k in m) if(!best||m[k]>m[best]) best=k; return best?{name:best,total:m[best]}:null;}
function reportText(s,period){
  var st=stats(s), tp=topProduct(s), bc=bestCustomer(s), lang=s.lang||"en";
  var per=(period==="Weekly");
  var L={
   en:{title:"Crewly "+(per?"Weekly":"Daily")+" Report",date:"Date",sales:"Sales today",orders:"orders",total:"Total orders",cust:"Customers",pend:"Pending credit recovery",top:"Top product",sold:"sold",best:"Best customer",
       act:st.pending>0?"Action: Send credit reminders to recover "+money(st.pending)+".":"Action: Ledger is clear. Focus on new sales today."},
   roman:{title:"Crewly "+(per?"Hafta waar":"Rozana")+" Report",date:"Tareekh",sales:"Aaj ki sales",orders:"orders",total:"Kul orders",cust:"Customers",pend:"Baaki udhaar wasooli",top:"Sab se zyada bikne wali cheez",sold:"biki",best:"Behtreen customer",
       act:st.pending>0?"Amal: Udhaar yaad dehaniyan bhejein taake "+money(st.pending)+" wapas mile.":"Amal: Khata saaf hai. Aaj nayi sales par tawajjo dein."},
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
  product=product||(lang==="urdu"?"ہماری خصوصی پروڈکٹ":lang==="roman"?"hamari khaas product":"our special product"); offer=offer||(lang==="urdu"?"خصوصی آفر":lang==="roman"?"Khaas Offer":"Special Offer"); business=business||"My Business";
  var tags="#"+business.replace(/[^A-Za-z0-9]/g,"")+" #Pakistan #SmallBusiness #ShopLocal";
  if(lang==="urdu") return "🔥 "+offer+"!\n\n"+product+" اب "+business+" پر دستیاب ہے۔ آج ہی آرڈر کریں، معیار کی ضمانت!\n\n📲 واٹس ایپ پر آرڈر کریں\n"+tags;
  if(lang==="english"||lang==="en") return "🔥 "+offer+"!\n\n"+product+" is now available at "+business+". "+(tone==="premium"?"Premium quality, crafted for you.":"Order today — fresh, fast and affordable!")+"\n\n📲 Order on WhatsApp\n"+tags;
  return "🔥 "+offer+"!\n\n"+product+" ab "+business+" par mil raha hai. "+(tone==="funny"?"Pet bhi khush, pocket bhi khush! 😄":tone==="premium"?"Aala mayaar, khaas aap ke liye.":"Aaj hi order karein, taza aur sasta!")+"\n\n📲 WhatsApp par order karein\n"+tags;
}
function cap(w){return w?w.charAt(0).toUpperCase()+w.slice(1):w;}
function agentTask(s,agent,text){
  var t=String(text||"").trim(), low=t.toLowerCase();
  if(!t) return {reply:"Task likhein, main kar dunga."};
  if(s.agents[agent]===false) return {reply:"Ye agent paused hai. Pehle agent ko Active karein."};
  var amount=parseAmount(t);
  if(agent==="khata"){
    var nameM=low.match(/([a-z]+)\s+(?:ka|ki|ne|ko)\b/)||low.match(/(?:record|add)\s+([a-z]+)(?:'s)?\s+(?:credit|payment|balance)/)||low.match(/([a-z]+)(?:'s)\s+(?:credit|payment|balance)/)||low.match(/([a-z]+)\s+(?:paid|credit|balance)\b/);
    var name=nameM?cap(nameM[1]):null;
    if(/balance|kitna|hisab|hisaab|how much|بقایا|کتنا/.test(low)){
      if(!name) return {reply:"Customer ka naam likhein, maslan: Ahmed ka balance kitna hai?"};
      var c=findCustomer(s,name);
      if(!c) return {reply:name+" abhi khata mein nahi hai. Pehle udhaar likhein: "+name+" ka 500 udhaar likho."};
      return {reply:name+" ka balance "+money(c.balance)+" hai."};
    }
    if(/diye|diya|payment|paid|ada|wapas|ادا|دیے/.test(low)){
      if(!name||!amount) return {reply:"Naam aur rakam likhein, maslan: Ahmed ne 200 diye."};
      var c2=findCustomer(s,name); if(!c2) return {reply:name+" khata mein nahi hai, payment nahi likh sakta."};
      c2.balance=Math.max(0,c2.balance-amount); log(s,"Khata Agent",name+" payment "+money(amount));
      return {reply:"Payment likh di. "+name+" ka baaki balance "+money(c2.balance)+" hai.",changed:true};
    }
    if(/udhaar|udhar|likho|add|credit|ledger|ادھار|لکھو/.test(low)){
      if(!name||!amount) return {reply:"Naam aur rakam likhein, maslan: Ahmed ka 500 udhaar likho."};
      var c3=ensureCustomer(s,name); c3.balance+=amount; log(s,"Khata Agent",name+" udhaar "+money(amount));
      return {reply:"Udhaar likh diya. "+name+" ka total balance "+money(c3.balance)+" hai.",changed:true};
    }
    return {reply:"Main khata sambhalta hoon. Try: Ahmed ka 500 udhaar likho / Ahmed ne 200 diye / Ahmed ka balance kitna hai?"};
  }
  if(agent==="sales"){
    if(/sale|sales|kitni|aaj|today|فروخت|آج/.test(low)&&!/order|آرڈر/.test(low)){
      var st=stats(s);
      return {reply:st.ordersToday?("Aaj ki sale "+money(st.salesToday)+" hai, "+st.ordersToday+" orders se."):"Aaj abhi koi sale nahi hui. Pehla order likhein: 2 biryani order Ahmed 700."};
    }
    if(/order|likho|becho|sale karo|آرڈر/.test(low)){
      var nums=t.match(/\d+(?:\.\d+)?/g)||[];
      var qty=nums.length>1?parseFloat(nums[0]):1;
      var price=nums.length?parseFloat(nums[nums.length-1]):0;
      var itemM=low.replace(/order|likho/g,"").match(/[a-z]+(?:\s+[a-z]+)?/);
      var words=low.split(/[^a-z]+/).filter(function(w){return w&&!/^(order|likho|ka|ke|liye|for|record|create|add)$/.test(w);});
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
    var prod=t.replace(/create|make|post|banao|likho|promo|offer|پوسٹ|بناؤ/gi,"").trim().replace(/^(a|an|the)\s+/i,"")||"hamari khaas product";
    var post=generatePost(cap(prod),s.lang==="urdu"?"خصوصی آفر":s.lang==="roman"?"Khaas Offer":"Special Offer","friendly",/english/.test(low)?"english":(s.lang==="en"?"english":s.lang==="urdu"?"urdu":"roman"),s.business);
    s.posts.unshift({id:uid(),text:post,date:todayKey()}); log(s,"Marketing Agent","Promo post generated: "+prod);
    return {reply:post,changed:true,isPost:true};
  }
  if(agent==="support"){
    if(/price|qeemat|kitne|rate|قیمت/.test(low)) return {reply:"Assalam-o-Alaikum! Prices product par depend karti hain. Product ka naam bhejein, main exact price bata dunga. — "+s.business};
    if(/delivery|deliver|ghar|ڈیلیوری/.test(low)) return {reply:"Ji, home delivery available hai. Apna address aur order WhatsApp par bhejein, hum confirm kar denge. — "+s.business};
    if(/time|timing|khula|open|band|وقت/.test(low)) return {reply:"Hum roz subah 9 se raat 10 baje tak khulay hain. — "+s.business};
    if(/location|address|kahan|پتہ/.test(low)) return {reply:"Hamari shop ka address WhatsApp par share kar diya jayega. Aap kis area se hain? — "+s.business};
    if(/salam|hello|hi|assalam|سلام/.test(low)) return {reply:"Wa-Alaikum-Assalam! "+s.business+" mein khush amdeed. Main aap ki kya madad kar sakta hoon?"};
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
  if(/udhaar|balance|khata|payment|paid|credit|ledger|diye|ادھار|کھاتہ|بقایا/.test(low)) return {agent:"khata",result:agentTask(s,"khata",text)};
  if(/post|promo|marketing|facebook|instagram|پوسٹ/.test(low)) return {agent:"marketing",result:agentTask(s,"marketing",text)};
  if(/report|summary|manager|performance|رپورٹ/.test(low)) return {agent:"manager",result:agentTask(s,"manager",text)};
  if(/delivery|timing|location|price|customer pooch|ڈیلیوری|قیمت/.test(low)) return {agent:"support",result:agentTask(s,"support",text)};
  return {agent:"sales",result:agentTask(s,"sales",text)};
}
var KK={KEY:KEY,parseAmount:parseAmount,emptyStore:emptyStore,load:load,save:save,uid:uid,money:money,todayKey:todayKey,log:log,findCustomer:findCustomer,ensureCustomer:ensureCustomer,stats:stats,topProduct:topProduct,bestCustomer:bestCustomer,reportText:reportText,generatePost:generatePost,agentTask:agentTask,routeTask:routeTask};
global.KK=KK;
if(typeof module!=="undefined"&&module.exports) module.exports=KK;
})(typeof window!=="undefined"?window:globalThis);

/* ===== i18n: English / Roman Urdu / Urdu (RTL) ===== */
(function(){
var I18N={"en": {"Home": "Home", "Dashboard": "Dashboard", "Agents": "Agents", "Workflows": "Workflows", "Customers": "Customers", "Marketing": "Marketing", "Reports": "Reports", "Your AI team at work": "Your AI team at work", "Ek dukaan.": "One shop.", "Paanch AI agents.": "Five AI agents.", "Kaam khud hota rahe.": "Work keeps happening itself.", "Meet Your Agents →": "Meet Your Agents →", "Open Dashboard": "Open Dashboard", "AI agents": "AI agents", "Kaam ready": "Work ready", "Languages: Roman Urdu + English": "Languages: Roman Urdu + English", "Staff salary": "Staff salary", "The Team": "The Team", "Your 5 AI employees": "Your 5 AI employees", "Agents collaborate": "Agents collaborate", "See Workflows": "See Workflows", "Problem": "Problem", "Chhoti dukaan, bare kaam": "Small shop, big work", "1. Task do": "1. Give a task", "2. Agent kaam kare": "2. Agent does the work", "3. Business chale": "3. Business runs", "Plans": "Plans", "Simple pricing": "Simple pricing", "Try Agents": "Try Agents", "See Reports": "See Reports", "FAQ": "FAQ", "Sawal jawab": "Questions & answers", "Command Center": "Command Center", "Business Dashboard": "Business Dashboard", "Business name": "Business name", "Save": "Save", "Last 7 days sales": "Last 7 days sales", "Quick actions": "Quick actions", "Agent activity": "Agent activity", "AI Team": "AI Team", "Your 5 agents": "Your 5 agents", "Run Task": "Run Task", "Automation": "Automation", "Execution log": "Execution log", "CRM": "CRM", "Add customer": "Add customer", "All customers": "All customers", "Name": "Name", "Phone": "Phone", "Balance": "Balance", "Orders": "Orders", "Action": "Action", "Add": "Add", "Marketing Agent": "Marketing Agent", "Content Generator": "Content Generator", "Product / service": "Product / service", "Offer": "Offer", "Tone": "Tone", "Language": "Language", "Generate Post": "Generate Post", "Your post": "Your post", "Copy Post": "Copy Post", "Saved posts": "Saved posts", "Manager Agent": "Manager Agent", "Reports & Insights": "Reports & Insights", "Daily": "Daily", "Weekly": "Weekly", "Generate Report": "Generate Report", "Copy": "Copy", "Download": "Download", "Sales Agent": "Sales Agent", "Khata Agent": "Ledger Agent", "Support Agent": "Support Agent", "Friendly": "Friendly", "Premium": "Premium", "Funny": "Funny", "English": "English", "Roman Urdu": "Roman Urdu", "Built by": "Built by", "Your AI team at work.": "Your AI team at work.", "Sales today": "Sales today", "Orders today": "Orders today", "Pending udhaar": "Pending credit", "Send": "Send", "Try example": "Try example", "▶ Run Now": "▶ Run Now", "Best customer": "Best customer", "Top product": "Top product", "Pending recovery": "Pending recovery", "Total orders": "Total orders", "No customers yet": "No customers yet", "No posts yet": "No posts yet", "No agent activity yet": "No agent activity yet", "Orders aur sales": "Orders and sales", "Udhaar, payment, balance": "Credit, payments, balance", "Posts aur offers": "Posts and offers", "Customer sawalon ke jawab": "Answers to customer questions", "Report aur insights": "Reports and insights", "Har agent ka apna kaam, lekin sab ek hi business data par kaam karte hain — order Sales likhe, Khata update ho, Manager report de.": "Each agent has its own job, but all work on the same business data — Sales writes the order, Ledger updates, Manager reports.", "Aaj ka business ek nazar mein — sales, orders, pending udhaar aur agent activity.": "Today's business at a glance — sales, orders, pending credit and agent activity.", "Agent ko task dein Roman Urdu ya English mein. Har agent real action leta hai aur data save karta hai.": "Give an agent a task in Roman Urdu or English. Every agent takes real action and saves data.", "Automatic kaam set karein. Run Now se workflow abhi chala kar log dekhein.": "Set up automatic work. Use Run Now to execute a workflow and see the log.", "Customers, balances aur orders — sab ek jagah.": "Customers, balances and orders — all in one place.", "Product aur offer dein, ready-to-post WhatsApp / Facebook post mil jayega.": "Give a product and offer, get a ready-to-post WhatsApp / Facebook post.", "Real business data se daily aur weekly report — copy ya download karein.": "Daily and weekly reports from real business data — copy or download.", "Customer name": "Customer name", "Search customer...": "Search customer...", "5 AI agents": "5 AI agents", "Aap ke browser mein. Koi account nahi, data bahar nahi jata.": "In your browser. No account, and your data never leaves it.", "Business": "Business", "Crewly logo": "Crewly logo", "Customer ke sawalon ka jawab: price, delivery, timing, location.": "Answers customer questions: price, delivery, timing, location.", "Daily report": "Daily report", "Daily report, insights aur recovery action plan deta hai.": "Gives a daily report, insights and a recovery action plan.", "Dashboard kholo, pehla customer ya order add karo, phir agents ko task do.": "Open the dashboard, add your first customer or order, then give tasks to the agents.", "Dashboard par sale, pending udhaar aur agent activity live dikhti hai.": "Sales, pending credit and agent activity show live on the dashboard.", "Ek task do, sahi agent khud select hota hai. Workflows se order confirmation, udhaar reminder aur daily report automatic.": "Give one task and the right agent is selected automatically. Workflows automate order confirmations, credit reminders and the daily report.", "Everything in Pro": "Everything in Pro", "Generate dabayein — report aap ke real orders aur khata se banegi.": "Press Generate — the report will be built from your real orders and ledger.", "Khata notebook mein, orders WhatsApp par bikhray, marketing ke liye time nahi, aur din ke end par hisaab alag tension. Crewly ye sab ek jagah, aap ki zubaan mein karta hai.": "Ledger in a notebook, orders scattered on WhatsApp, no time for marketing, and accounts to settle at day's end. Crewly does all of it in one place, in your language.", "Kya mujhe English aani chahiye?": "Do I need to know English?", "Menu": "Menu", "Mera data kahan rehta hai?": "Where does my data live?", "Multi-shop dashboard": "Multi-shop dashboard", "Nahi. Agents Roman Urdu aur English dono samajhte hain.": "No. The agents understand English, Roman Urdu and Urdu — by voice or typing.", "Opening udhaar (optional)": "Opening credit (optional)", "Orders likhta hai, sale track karta hai, customer ko confirmation bhejta hai.": "Records orders, tracks sales and sends the customer a confirmation.", "Priority support": "Priority support", "Pro": "Pro", "Product likh kar Generate dabayein.": "Enter a product and press Generate.", "Roman Urdu ya English mein likho: “Ahmed ka 500 udhaar likho”.": "Write in English, Roman Urdu or Urdu: “Record Ahmed's credit of 500”.", "Shuruaat kaise karun?": "How do I get started?", "Start free. Jab business barhe, upgrade karo.": "Start free. Upgrade when your business grows.", "Team access": "Team access", "Udhaar, payment aur balance — poora khata Roman Urdu mein.": "Credit, payments and balances — your full ledger in your language.", "Urdu": "Urdu", "Weekly insights": "Weekly insights", "WhatsApp aur Facebook posts, offers aur hashtags ready karta hai.": "Prepares WhatsApp and Facebook posts, offers and hashtags.", "WhatsApp automation": "WhatsApp automation", "WhatsApp number (optional)": "WhatsApp number (optional)", "Workflow run karein, steps yahan dikhenge.": "Run a workflow and the steps will appear here.", "e.g. 20% OFF — sirf aaj": "e.g. 20% OFF — today only", "e.g. Ahmed Foods": "e.g. Ahmed Foods", "e.g. Ahmed ka 500 udhaar likho / biryani post banao / report do": "e.g. Record Ahmed's credit 500 / create a biryani post / give a report", "e.g. Chicken Biryani": "e.g. Chicken Biryani", "© 2026 IkramiFy. Your business data stays in your browser.": "© 2026 IkramiFy. Your business data stays in your browser.", "“2 biryani order Ahmed 700”": "“Order 2 biryani for Ahmed, 700”", "“Aaj ki report do”": "“Give me today's report”", "“Ahmed ka 500 udhaar likho”": "“Record Ahmed's credit of 500”", "“Biryani post banao”": "“Create a biryani post”", "“Delivery available hai?”": "“Is delivery available?”", "⚡ Smart task — sahi agent khud select hoga": "⚡ Smart task — the right agent is selected automatically", "👥 Add customer": "👥 Add customer", "📈 Generate report": "📈 Generate report", "📣 Create marketing post": "📣 Create marketing post", "🤖 Give an agent a task": "🤖 Give an agent a task", "Home — Crewly by IkramiFy": "Home — Crewly by IkramiFy", "Dashboard — Crewly by IkramiFy": "Dashboard — Crewly by IkramiFy", "Agents — Crewly by IkramiFy": "Agents — Crewly by IkramiFy", "Workflows — Crewly by IkramiFy": "Workflows — Crewly by IkramiFy", "Customers — Crewly by IkramiFy": "Customers — Crewly by IkramiFy", "Marketing — Crewly by IkramiFy": "Marketing — Crewly by IkramiFy", "Reports — Crewly by IkramiFy": "Reports — Crewly by IkramiFy", "● Active": "● Active", "● Paused": "● Paused", "● On": "● On", "● Off": "● Off", "Task likhein ya example try karein.": "Write a task or try an example.", "2 biryani order Ahmed 700": "Order 2 biryani for Ahmed 700", "Ahmed ka 500 udhaar likho": "Record Ahmed's credit 500", "Chicken biryani post banao": "Create a chicken biryani post", "Delivery available hai?": "Is delivery available?", "Aaj ki report do": "Give me today's report", "Auto Order Confirmation": "Auto Order Confirmation", "Har new order par customer ko WhatsApp confirmation ready.": "A WhatsApp confirmation ready for the customer on every new order.", "Udhaar Reminder": "Credit Reminder", "Pending balance walon ke liye polite reminder message.": "A polite reminder message for customers with pending balances.", "Daily Report — 9 PM": "Daily Report — 9 PM", "Roz raat Manager Agent ki report ready.": "Manager Agent's report ready every night.", "Low-Stock Alert": "Low-Stock Alert", "Stock kam ho to pehle se alert.": "Get alerted before stock runs low.", "New Customer Welcome": "New Customer Welcome", "Naye customer ko welcome message.": "A welcome message for every new customer.", "Give your first task to an agent — add a customer or an order to begin.": "Give your first task to an agent — add a customer or an order to begin.", "Add your first customer above, or tell Khata Agent: Ahmed ka 500 udhaar likho.": "Add your first customer above, or tell the Ledger Agent: Record Ahmed's credit of 500.", "Your generated posts will be saved here.": "Your generated posts will be saved here.", "Clear": "Clear", "WhatsApp copy": "WhatsApp copy", "Orders aane par dikhega": "Will appear once orders come in", "Udhaar jo wapas lena hai": "Credit still to recover", "Business name saved": "Business name saved", "Customer name likhein": "Enter the customer name", "Ye customer pehle se hai": "This customer already exists", "Customer added": "Customer added", "WhatsApp message copied": "WhatsApp message copied", "Product likhein": "Enter a product", "Post ready": "Post ready", "Pehle post generate karein": "Generate a post first", "Post copied": "Post copied", "Report ready": "Report ready", "Report copied": "Report copied", "Workflow executed": "Workflow executed", "Workflow on": "Workflow on", "Workflow off": "Workflow off", "Talk in any language — Crewly understands English, Roman Urdu and Urdu, by voice or typing.": "Talk in any language — Crewly understands English, Roman Urdu and Urdu, by voice or typing.", "Voice & Language": "Voice & Language", "Talk to Crewly, your way": "Talk to Crewly, your way", "Say it in English": "Say it in English", "Say it in Urdu": "Say it in Urdu", "Languages: English, Roman Urdu + Urdu": "Languages: English, Roman Urdu + Urdu", "Crewly gives your shop a full AI team — Sales, Ledger, Marketing, Support and Manager agents working together in English, Roman Urdu and Urdu. Just give the task, by voice or typing.": "Crewly gives your shop a full AI team — Sales, Ledger, Marketing, Support and Manager agents working together in English, Roman Urdu and Urdu. Just give the task, by voice or typing.", "Agent ko task dein English, Roman Urdu ya Urdu mein — voice se ya typing se. Har agent real action leta hai aur data save karta hai.": "Give an agent a task in English, Roman Urdu or Urdu — by voice or typing. Every agent takes real action and saves data.", "Sahi agent action leta hai — khata, order, post ya report real data mein save.": "The right agent takes action — ledger, order, post or report saved in real data.", "Pricing": "Pricing", "About": "About", "Contact": "Contact", "Developers": "Developers", "Portfolio": "Portfolio", "Footer": "Footer", "Language / Zubaan": "Language", "Contact Us": "Contact Us", "English, Roman Urdu and Urdu": "English, Roman Urdu and Urdu", "Priority email support": "Priority email support", "Custom agent setup": "Custom agent setup", "Pricing — Crewly by IkramiFy": "Pricing — Crewly by IkramiFy", "Contact — Crewly by IkramiFy": "Contact — Crewly by IkramiFy", "About — Crewly by IkramiFy": "About — Crewly by IkramiFy", "Developers — Crewly by IkramiFy": "Developers — Crewly by IkramiFy", "Pricing & Payment": "Pricing & Payment", "Simple plans for growing shops": "Simple plans for growing shops", "Start free, then upgrade when Crewly is saving you time every day.": "Start free, then upgrade when Crewly is saving you time every day.", "Payment methods": "Payment methods", "Billing questions": "Billing questions", "Yes. The Free plan lets you use the five agents and keep your business data in your browser.": "Yes. The Free plan lets you use the five agents and keep your business data in your browser.", "Contact the IkramiFy team. We will confirm your plan, price and payment method in writing before activation.": "Contact the IkramiFy team. We will confirm your plan, price and payment method in writing before activation.", "Will you ask for payment before confirming my plan?": "Will you ask for payment before confirming my plan?", "No. Never pay until the IkramiFy team has confirmed your exact plan and payment details.": "No. Never pay until the IkramiFy team has confirmed your exact plan and payment details.", "Not sure which plan fits?": "Not sure which plan fits?", "Tell us about your shop and we will recommend the smallest plan that does the job.": "Tell us about your shop and we will recommend the smallest plan that does the job.", "Contact with IkramiFy Team": "Contact with IkramiFy Team", "The IkramiFy team includes developers and marketing specialists. For now, developer contact is highlighted for build, integration and technical support.": "The IkramiFy team includes developers and marketing specialists. For now, developer contact is highlighted for build, integration and technical support.", "Team contact": "Team contact", "Choose the right team": "Choose the right team", "Highlighted for now": "Highlighted for now", "Build, integration and technical support": "Build, integration and technical support", "Contact Developers": "Contact Developers", "Marketing Specialists": "Marketing Specialists", "Growth, partnerships and campaign questions": "Growth, partnerships and campaign questions", "Contact Marketing": "Contact Marketing", "General": "General", "Plans, feedback and general questions": "Plans, feedback and general questions", "Contact General": "Contact General", "Send a message": "Send a message", "Questions, plan activation, feedback or partnership — send a message.": "Questions, plan activation, feedback or partnership — send a message.", "Which team do you want to contact?": "Which team do you want to contact?", "Your name": "Your name", "Enter your name": "Enter your name", "Email address": "Email address", "Enter your email": "Enter your email", "Subject": "Subject", "How can we help?": "How can we help?", "Message": "Message", "Write your message": "Write your message", "Send Message": "Send Message", "This form opens your email app with the message ready to send.": "This form opens your email app with the message ready to send.", "Email": "Email", "We usually reply within 1–2 business days.": "We usually reply within 1–2 business days.", "WhatsApp": "WhatsApp", "Chat on WhatsApp": "Chat on WhatsApp", "Message us for plan activation and quick questions.": "Message us for plan activation and quick questions.", "View Crewly on GitHub": "View Crewly on GitHub", "Connect on LinkedIn": "Connect on LinkedIn", "Response time": "Response time", "About Crewly": "About Crewly", "Built for shops that run on trust, memory and hard work": "Built for shops that run on trust, memory and hard work", "Crewly by IkramiFy gives Pakistani small businesses an AI team for sales, ledger, marketing, support and reports — in English, Roman Urdu and Urdu.": "Crewly by IkramiFy gives Pakistani small businesses an AI team for sales, ledger, marketing, support and reports — in English, Roman Urdu and Urdu.", "Our mission": "Our mission", "Make powerful business software feel as easy as talking to a trusted helper — in the language you already use.": "Make powerful business software feel as easy as talking to a trusted helper — in the language you already use.", "Our story": "Our story", "Small shops were losing time to notebooks, scattered WhatsApp orders and end-of-day accounts. Crewly brings those jobs together and lets five focused agents share one business record.": "Small shops were losing time to notebooks, scattered WhatsApp orders and end-of-day accounts. Crewly brings those jobs together and lets five focused agents share one business record.", "Founder": "Founder", "DevOps Engineer and developer building IkramiFy products for real-world problems.": "DevOps Engineer and developer building IkramiFy products for real-world problems.", "What we value": "What we value", "Language first": "Language first", "English, Roman Urdu and Urdu are equal citizens, not an afterthought.": "English, Roman Urdu and Urdu are equal citizens, not an afterthought.", "Real work, not showpieces": "Real work, not showpieces", "Every agent should complete a useful task and save real business data.": "Every agent should complete a useful task and save real business data.", "Privacy by default": "Privacy by default", "Your business data stays in your browser unless you choose a connected service.": "Your business data stays in your browser unless you choose a connected service.", "Honest pricing": "Honest pricing", "Clear plans, clear limits and no payment request before your plan is confirmed.": "Clear plans, clear limits and no payment request before your plan is confirmed.", "Our journey": "Our journey", "The problem": "The problem", "Shop owners were losing time to manual records and scattered customer messages.": "Shop owners were losing time to manual records and scattered customer messages.", "First agents": "First agents", "Sales, ledger, marketing, support and manager agents came together in one shared workspace.": "Sales, ledger, marketing, support and manager agents came together in one shared workspace.", "Crewly today": "Crewly today", "A multilingual AI team that works by voice or typing and keeps business data close to the owner.": "A multilingual AI team that works by voice or typing and keeps business data close to the owner.", "What comes next": "What comes next", "WhatsApp integration, richer voice tasks, team access and cloud sync.": "WhatsApp integration, richer voice tasks, team access and cloud sync.", "Build your AI team": "Build your AI team", "Start free and give your first agent a real task today.": "Start free and give your first agent a real task today.", "For Developers": "For Developers", "Build with Crewly": "Build with Crewly", "Create agent skills, connect business workflows and help shops work in their own language.": "Create agent skills, connect business workflows and help shops work in their own language.", "Developer preview": "Developer preview", "Crewly currently runs as a browser-based web app. A public API is planned; the format below shows how agent skills and tasks are structured today.": "Crewly currently runs as a browser-based web app. A public API is planned; the format below shows how agent skills and tasks are structured today.", "Integration steps": "Integration steps", "Define the skill": "Define the skill", "Describe one clear job, its inputs and the result the agent must return.": "Describe one clear job, its inputs and the result the agent must return.", "Connect the task": "Connect the task", "Send a task in English, Roman Urdu or Urdu and route it to the right agent.": "Send a task in English, Roman Urdu or Urdu and route it to the right agent.", "Handle the result": "Handle the result", "Show the reply, save the business change and keep an activity record.": "Show the reply, save the business change and keep an activity record.", "Agent skill format": "Agent skill format", "A skill is a clear instruction file with a name, description, supported languages and rules for safe action.": "A skill is a clear instruction file with a name, description, supported languages and rules for safe action.", "Task example": "Task example", "Send the same business task in any supported language; Crewly routes it to the ledger agent.": "Send the same business task in any supported language; Crewly routes it to the ledger agent.", "Developer resources": "Developer resources", "View the Crewly repository": "View the Crewly repository", "IkramiFy on GitHub": "IkramiFy on GitHub", "Contact developer support": "Contact developer support", "Roadmap": "Roadmap", "Public API": "Public API", "Webhooks": "Webhooks", "WhatsApp Business integration": "WhatsApp Business integration", "Skill marketplace": "Skill marketplace", "Have a skill idea?": "Have a skill idea?", "Tell the IkramiFy developers what you want to build and which shop problem it solves.": "Tell the IkramiFy developers what you want to build and which shop problem it solves.", "Crewly": "Crewly", "by IkramiFy": "by IkramiFy", "Crewly by IkramiFy": "Crewly by IkramiFy", "Ikramullah Soomro": "Ikramullah Soomro", "GitHub": "GitHub", "LinkedIn": "LinkedIn", "Your message is sent directly — no email login needed.": "Your message is sent directly — no email login needed.", "Sending…": "Sending…", "Message sent successfully. We will reply within 1–2 business days.": "Message sent successfully. We will reply within 1–2 business days.", "Something went wrong. Please try again or email us at": "Something went wrong. Please try again or email us at", "Please fill in all fields with a valid email address.": "Please fill in all fields with a valid email address.", "Send via WhatsApp": "Send via WhatsApp", "Or send instantly via WhatsApp": "Or send instantly via WhatsApp", "Direct sending is unavailable right now. Send your inquiry instantly via WhatsApp — your details are already filled in.": "Direct sending is unavailable right now. Send your inquiry instantly via WhatsApp — your details are already filled in.", "Email us instead": "Email us instead"}, "roman": {"Home": "Home", "Dashboard": "Dashboard", "Agents": "Agents", "Workflows": "Workflows", "Customers": "Customers", "Marketing": "Marketing", "Reports": "Reports", "Your AI team at work": "Aap ki AI team kaam par", "Ek dukaan.": "Ek dukaan.", "Paanch AI agents.": "Paanch AI agents.", "Kaam khud hota rahe.": "Kaam khud hota rahe.", "Meet Your Agents →": "Apne Agents se Milein →", "Open Dashboard": "Dashboard Kholein", "AI agents": "AI agents", "Kaam ready": "Kaam ready", "Languages: Roman Urdu + English": "Zubaanein: Roman Urdu + English", "Staff salary": "Staff ki salary", "The Team": "Team", "Your 5 AI employees": "Aap ke 5 AI employees", "Agents collaborate": "Agents mil kar kaam karte hain", "See Workflows": "Workflows Dekhein", "Problem": "Masla", "Chhoti dukaan, bare kaam": "Chhoti dukaan, bare kaam", "1. Task do": "1. Task do", "2. Agent kaam kare": "2. Agent kaam kare", "3. Business chale": "3. Business chale", "Plans": "Plans", "Simple pricing": "Asaan qeematein", "Try Agents": "Agents Try Karein", "See Reports": "Reports Dekhein", "FAQ": "Aksar Sawal", "Sawal jawab": "Sawal jawab", "Command Center": "Markazi Control", "Business Dashboard": "Karobari Dashboard", "Business name": "Business ka naam", "Save": "Save Karein", "Last 7 days sales": "Pichhle 7 din ki sales", "Quick actions": "Fori actions", "Agent activity": "Agent ki activity", "AI Team": "AI Team", "Your 5 agents": "Aap ke 5 agents", "Run Task": "Task Chalayein", "Automation": "Automation", "Execution log": "Amal ka record", "CRM": "CRM", "Add customer": "Customer add karein", "All customers": "Sab customers", "Name": "Naam", "Phone": "Phone", "Balance": "Baqaya", "Orders": "Orders", "Action": "Amal", "Add": "Add Karein", "Marketing Agent": "Marketing Agent", "Content Generator": "Content banane wala", "Product / service": "Product / khidmat", "Offer": "Offer", "Tone": "Andaaz", "Language": "Zubaan", "Generate Post": "Post Banayein", "Your post": "Aap ki post", "Copy Post": "Post Copy Karein", "Saved posts": "Save shuda posts", "Manager Agent": "Manager Agent", "Reports & Insights": "Reports aur Insights", "Daily": "Rozana", "Weekly": "Hafta waar", "Generate Report": "Report Banayein", "Copy": "Copy Karein", "Download": "Download Karein", "Sales Agent": "Sales Agent", "Khata Agent": "Khata Agent", "Support Agent": "Support Agent", "Friendly": "Dostana", "Premium": "Premium", "Funny": "Mazahiya", "English": "English", "Roman Urdu": "Roman Urdu", "Built by": "Banaya gaya", "Your AI team at work.": "Aap ki AI team kaam par.", "Sales today": "Aaj ki sales", "Orders today": "Aaj ke orders", "Pending udhaar": "Pending udhaar", "Send": "Bhejein", "Try example": "Example try karein", "▶ Run Now": "▶ Abhi Chalayein", "Best customer": "Behtreen customer", "Top product": "Sab se zyada bikne wali cheez", "Pending recovery": "Baaki wasooli", "Total orders": "Kul orders", "No customers yet": "Abhi koi customer nahi", "No posts yet": "Abhi koi post nahi", "No agent activity yet": "Abhi koi agent activity nahi", "Orders aur sales": "Orders aur sales", "Udhaar, payment, balance": "Udhaar, payment, balance", "Posts aur offers": "Posts aur offers", "Customer sawalon ke jawab": "Customer sawalon ke jawab", "Report aur insights": "Report aur insights", "Har agent ka apna kaam, lekin sab ek hi business data par kaam karte hain — order Sales likhe, Khata update ho, Manager report de.": "Har agent ka apna kaam, lekin sab ek hi business data par kaam karte hain — order Sales likhe, Khata update ho, Manager report de.", "Aaj ka business ek nazar mein — sales, orders, pending udhaar aur agent activity.": "Aaj ka business ek nazar mein — sales, orders, pending udhaar aur agent activity.", "Agent ko task dein Roman Urdu ya English mein. Har agent real action leta hai aur data save karta hai.": "Agent ko task dein Roman Urdu ya English mein. Har agent real action leta hai aur data save karta hai.", "Automatic kaam set karein. Run Now se workflow abhi chala kar log dekhein.": "Automatic kaam set karein. Run Now se workflow abhi chala kar log dekhein.", "Customers, balances aur orders — sab ek jagah.": "Customers, balances aur orders — sab ek jagah.", "Product aur offer dein, ready-to-post WhatsApp / Facebook post mil jayega.": "Product aur offer dein, ready-to-post WhatsApp / Facebook post mil jayega.", "Real business data se daily aur weekly report — copy ya download karein.": "Real business data se daily aur weekly report — copy ya download karein.", "Customer name": "Customer ka naam", "Search customer...": "Customer search karein...", "5 AI agents": "5 AI agents", "Aap ke browser mein. Koi account nahi, data bahar nahi jata.": "Aap ke browser mein. Koi account nahi, data bahar nahi jata.", "Business": "Business", "Crewly logo": "Crewly logo", "Customer ke sawalon ka jawab: price, delivery, timing, location.": "Customer ke sawalon ka jawab: price, delivery, timing, location.", "Daily report": "Rozana report", "Daily report, insights aur recovery action plan deta hai.": "Daily report, insights aur recovery action plan deta hai.", "Dashboard kholo, pehla customer ya order add karo, phir agents ko task do.": "Dashboard kholo, pehla customer ya order add karo, phir agents ko task do.", "Dashboard par sale, pending udhaar aur agent activity live dikhti hai.": "Dashboard par sale, pending udhaar aur agent activity live dikhti hai.", "Ek task do, sahi agent khud select hota hai. Workflows se order confirmation, udhaar reminder aur daily report automatic.": "Ek task do, sahi agent khud select hota hai. Workflows se order confirmation, udhaar reminder aur daily report automatic.", "Everything in Pro": "Pro ki sab cheezein", "Generate dabayein — report aap ke real orders aur khata se banegi.": "Generate dabayein — report aap ke real orders aur khata se banegi.", "Khata notebook mein, orders WhatsApp par bikhray, marketing ke liye time nahi, aur din ke end par hisaab alag tension. Crewly ye sab ek jagah, aap ki zubaan mein karta hai.": "Khata notebook mein, orders WhatsApp par bikhray, marketing ke liye time nahi, aur din ke end par hisaab alag tension. Crewly ye sab ek jagah, aap ki zubaan mein karta hai.", "Kya mujhe English aani chahiye?": "Kya mujhe English aani chahiye?", "Menu": "Menu", "Mera data kahan rehta hai?": "Mera data kahan rehta hai?", "Multi-shop dashboard": "Kai dukaanon ka dashboard", "Nahi. Agents Roman Urdu aur English dono samajhte hain.": "Nahi. Agents English, Roman Urdu aur Urdu teeno samajhte hain — voice se ya typing se.", "Opening udhaar (optional)": "Ibtidai udhaar (ikhtiyari)", "Orders likhta hai, sale track karta hai, customer ko confirmation bhejta hai.": "Orders likhta hai, sale track karta hai, customer ko confirmation bhejta hai.", "Priority support": "Tarjeehii support", "Pro": "Pro", "Product likh kar Generate dabayein.": "Product likh kar Generate dabayein.", "Roman Urdu ya English mein likho: “Ahmed ka 500 udhaar likho”.": "English, Roman Urdu ya Urdu mein likho: “Ahmed ka 500 udhaar likho”.", "Shuruaat kaise karun?": "Shuruaat kaise karun?", "Start free. Jab business barhe, upgrade karo.": "Muft shuru karo. Jab business barhe, upgrade karo.", "Team access": "Team ki rasai", "Udhaar, payment aur balance — poora khata Roman Urdu mein.": "Udhaar, payment aur balance — poora khata aap ki zubaan mein.", "Urdu": "Urdu", "Weekly insights": "Hafta waar insights", "WhatsApp aur Facebook posts, offers aur hashtags ready karta hai.": "WhatsApp aur Facebook posts, offers aur hashtags ready karta hai.", "WhatsApp automation": "WhatsApp automation", "WhatsApp number (optional)": "WhatsApp number (ikhtiyari)", "Workflow run karein, steps yahan dikhenge.": "Workflow run karein, steps yahan dikhenge.", "e.g. 20% OFF — sirf aaj": "maslan 20% OFF — sirf aaj", "e.g. Ahmed Foods": "maslan Ahmed Foods", "e.g. Ahmed ka 500 udhaar likho / biryani post banao / report do": "maslan Ahmed ka 500 udhaar likho / biryani post banao / report do", "e.g. Chicken Biryani": "maslan Chicken Biryani", "© 2026 IkramiFy. Your business data stays in your browser.": "© 2026 IkramiFy. Aap ka business data aap ke browser mein rehta hai.", "“2 biryani order Ahmed 700”": "“2 biryani order Ahmed 700”", "“Aaj ki report do”": "“Aaj ki report do”", "“Ahmed ka 500 udhaar likho”": "“Ahmed ka 500 udhaar likho”", "“Biryani post banao”": "“Biryani post banao”", "“Delivery available hai?”": "“Delivery available hai?”", "⚡ Smart task — sahi agent khud select hoga": "⚡ Smart task — sahi agent khud select hoga", "👥 Add customer": "👥 Customer add karein", "📈 Generate report": "📈 Report banayein", "📣 Create marketing post": "📣 Marketing post banayein", "🤖 Give an agent a task": "🤖 Agent ko task dein", "Home — Crewly by IkramiFy": "Home — Crewly by IkramiFy", "Dashboard — Crewly by IkramiFy": "Dashboard — Crewly by IkramiFy", "Agents — Crewly by IkramiFy": "Agents — Crewly by IkramiFy", "Workflows — Crewly by IkramiFy": "Workflows — Crewly by IkramiFy", "Customers — Crewly by IkramiFy": "Customers — Crewly by IkramiFy", "Marketing — Crewly by IkramiFy": "Marketing — Crewly by IkramiFy", "Reports — Crewly by IkramiFy": "Reports — Crewly by IkramiFy", "● Active": "● Faal", "● Paused": "● Ruka hua", "● On": "● Chalu", "● Off": "● Band", "Task likhein ya example try karein.": "Task likhein ya example try karein.", "2 biryani order Ahmed 700": "2 biryani order Ahmed 700", "Ahmed ka 500 udhaar likho": "Ahmed ka 500 udhaar likho", "Chicken biryani post banao": "Chicken biryani post banao", "Delivery available hai?": "Delivery available hai?", "Aaj ki report do": "Aaj ki report do", "Auto Order Confirmation": "Automatic Order Confirmation", "Har new order par customer ko WhatsApp confirmation ready.": "Har new order par customer ko WhatsApp confirmation ready.", "Udhaar Reminder": "Udhaar Reminder", "Pending balance walon ke liye polite reminder message.": "Pending balance walon ke liye polite reminder message.", "Daily Report — 9 PM": "Rozana Report — Raat 9", "Roz raat Manager Agent ki report ready.": "Roz raat Manager Agent ki report ready.", "Low-Stock Alert": "Stock Kam Alert", "Stock kam ho to pehle se alert.": "Stock kam ho to pehle se alert.", "New Customer Welcome": "Naye Customer ko Khush Amdeed", "Naye customer ko welcome message.": "Naye customer ko welcome message.", "Give your first task to an agent — add a customer or an order to begin.": "Agent ko pehla task dein — shuru karne ke liye customer ya order add karein.", "Add your first customer above, or tell Khata Agent: Ahmed ka 500 udhaar likho.": "Upar pehla customer add karein, ya Khata Agent ko kahein: Ahmed ka 500 udhaar likho.", "Your generated posts will be saved here.": "Aap ki banayi posts yahan save hongi.", "Clear": "Saaf", "WhatsApp copy": "WhatsApp copy karein", "Orders aane par dikhega": "Orders aane par dikhega", "Udhaar jo wapas lena hai": "Udhaar jo wapas lena hai", "Business name saved": "Business ka naam save ho gaya", "Customer name likhein": "Customer ka naam likhein", "Ye customer pehle se hai": "Ye customer pehle se hai", "Customer added": "Customer add ho gaya", "WhatsApp message copied": "WhatsApp message copy ho gaya", "Product likhein": "Product likhein", "Post ready": "Post tayyar hai", "Pehle post generate karein": "Pehle post generate karein", "Post copied": "Post copy ho gayi", "Report ready": "Report tayyar hai", "Report copied": "Report copy ho gayi", "Workflow executed": "Workflow chal gaya", "Workflow on": "Workflow chalu", "Workflow off": "Workflow band", "Talk in any language — Crewly understands English, Roman Urdu and Urdu, by voice or typing.": "Kisi bhi zubaan mein baat karein — Crewly English, Roman Urdu aur Urdu samajhta hai, voice se ya typing se.", "Voice & Language": "Voice aur Zubaan", "Talk to Crewly, your way": "Crewly se baat karein, apne tareeqay se", "Say it in English": "English mein kahein", "Say it in Urdu": "Urdu mein kahein", "Languages: English, Roman Urdu + Urdu": "Zubaanein: English, Roman Urdu + Urdu", "Crewly gives your shop a full AI team — Sales, Ledger, Marketing, Support and Manager agents working together in English, Roman Urdu and Urdu. Just give the task, by voice or typing.": "Crewly aap ki dukaan ko poori AI team deta hai — Sales, Khata, Marketing, Support aur Manager agents English, Roman Urdu aur Urdu mein mil kar kaam karte hain. Bas task dein, voice se ya typing se.", "Agent ko task dein English, Roman Urdu ya Urdu mein — voice se ya typing se. Har agent real action leta hai aur data save karta hai.": "Agent ko task dein English, Roman Urdu ya Urdu mein — voice se ya typing se. Har agent real action leta hai aur data save karta hai.", "Sahi agent action leta hai — khata, order, post ya report real data mein save.": "Sahi agent action leta hai — khata, order, post ya report real data mein save.", "Pricing": "Qeematein", "About": "Hamare Baare Mein", "Contact": "Rabta", "Developers": "Developers", "Portfolio": "Portfolio", "Footer": "Footer", "Language / Zubaan": "Zubaan", "Contact Us": "Hum Se Rabta Karein", "English, Roman Urdu and Urdu": "English, Roman Urdu aur Urdu", "Priority email support": "Tarjeehii email support", "Custom agent setup": "Khaas agent setup", "Pricing — Crewly by IkramiFy": "Qeematein — Crewly by IkramiFy", "Contact — Crewly by IkramiFy": "Rabta — Crewly by IkramiFy", "About — Crewly by IkramiFy": "Hamare Baare Mein — Crewly by IkramiFy", "Developers — Crewly by IkramiFy": "Developers — Crewly by IkramiFy", "Pricing & Payment": "Qeematein aur Adaigi", "Simple plans for growing shops": "Barhti dukaanon ke liye asaan plans", "Start free, then upgrade when Crewly is saving you time every day.": "Muft shuru karein, phir jab Crewly roz aap ka waqt bachane lage to upgrade karein.", "Payment methods": "Adaigi ke tareeqay", "Billing questions": "Billing ke sawal", "Yes. The Free plan lets you use the five agents and keep your business data in your browser.": "Ji haan. Muft plan mein paanch agents istemal karein aur business data apne browser mein rakhein.", "Contact the IkramiFy team. We will confirm your plan, price and payment method in writing before activation.": "IkramiFy team se rabta karein. Hum shuruaat se pehle plan, qeemat aur adaigi ka tareeqa likh kar confirm karenge.", "Will you ask for payment before confirming my plan?": "Kya aap plan confirm karne se pehle adaigi maangein ge?", "No. Never pay until the IkramiFy team has confirmed your exact plan and payment details.": "Nahi. Jab tak IkramiFy team aap ka exact plan aur adaigi ki tafseel confirm na kare, adaigi na karein.", "Not sure which plan fits?": "Samajh nahi aa raha konsa plan sahi hai?", "Tell us about your shop and we will recommend the smallest plan that does the job.": "Apni dukaan ke baare mein batayein, hum sab se chhota munasib plan tajweez karenge.", "Contact with IkramiFy Team": "IkramiFy Team se Rabta Karein", "The IkramiFy team includes developers and marketing specialists. For now, developer contact is highlighted for build, integration and technical support.": "IkramiFy team mein developers aur marketing specialists shamil hain. Filhal build, integration aur technical support ke liye developers ka rabta numaya rakha gaya hai.", "Team contact": "Team se Rabta", "Choose the right team": "Sahi team chunein", "Highlighted for now": "Filhal numaya", "Build, integration and technical support": "Build, integration aur technical support", "Contact Developers": "Developers se Rabta Karein", "Marketing Specialists": "Marketing ke Mahir", "Growth, partnerships and campaign questions": "Growth, partnerships aur campaign sawal", "Contact Marketing": "Marketing se Rabta Karein", "General": "Aam Rabta", "Plans, feedback and general questions": "Plans, raaye aur aam sawal", "Contact General": "Aam Rabta Karein", "Send a message": "Paigham bhejein", "Questions, plan activation, feedback or partnership — send a message.": "Sawal, plan shuruaat, raaye ya partnership — paigham bhejein.", "Which team do you want to contact?": "Aap kis team se rabta karna chahte hain?", "Your name": "Aap ka naam", "Enter your name": "Apna naam likhein", "Email address": "Email ka pata", "Enter your email": "Apna email likhein", "Subject": "Mauzu", "How can we help?": "Hum kaise madad kar sakte hain?", "Message": "Paigham", "Write your message": "Apna paigham likhein", "Send Message": "Paigham Bhejein", "This form opens your email app with the message ready to send.": "Ye form aap ki email app kholta hai jahan paigham bhejne ke liye tayyar hoga.", "Email": "Email", "We usually reply within 1–2 business days.": "Hum aam tor par 1–2 karobari dinon mein jawab dete hain.", "WhatsApp": "WhatsApp", "Chat on WhatsApp": "WhatsApp par baat karein", "Message us for plan activation and quick questions.": "Plan shuruaat aur fori sawalon ke liye paigham bhejein.", "View Crewly on GitHub": "Crewly GitHub par dekhein", "Connect on LinkedIn": "LinkedIn par rabta karein", "Response time": "Jawab ka waqt", "About Crewly": "Crewly ke Baare Mein", "Built for shops that run on trust, memory and hard work": "Un dukaanon ke liye jo bharosay, yaad aur mehnat par chalti hain", "Crewly by IkramiFy gives Pakistani small businesses an AI team for sales, ledger, marketing, support and reports — in English, Roman Urdu and Urdu.": "Crewly by IkramiFy Pakistani chhote karobaron ko sales, khata, marketing, support aur reports ke liye AI team deta hai — English, Roman Urdu aur Urdu mein.", "Our mission": "Hamara maqsad", "Make powerful business software feel as easy as talking to a trusted helper — in the language you already use.": "Taqatwar business software ko itna asaan banana jaise kisi bharosay walay madadgaar se baat karna — usi zubaan mein jo aap pehle se istemal karte hain.", "Our story": "Hamari kahani", "Small shops were losing time to notebooks, scattered WhatsApp orders and end-of-day accounts. Crewly brings those jobs together and lets five focused agents share one business record.": "Chhoti dukaanon ka waqt notebooks, bikhray WhatsApp orders aur din ke akhir ke hisaab mein zaya ho raha tha. Crewly in kaamon ko ek jagah lata hai aur paanch focused agents ko ek hi business record par kaam karne deta hai.", "Founder": "Baani", "DevOps Engineer and developer building IkramiFy products for real-world problems.": "DevOps Engineer aur developer jo asal duniya ke masail ke liye IkramiFy products banata hai.", "What we value": "Hamari qadrein", "Language first": "Zubaan sab se pehle", "English, Roman Urdu and Urdu are equal citizens, not an afterthought.": "English, Roman Urdu aur Urdu barabar ki haisiyat rakhti hain, baad ki soch nahi.", "Real work, not showpieces": "Asal kaam, dikhawa nahi", "Every agent should complete a useful task and save real business data.": "Har agent ko mufeed kaam mukammal karke asal business data save karna chahiye.", "Privacy by default": "Privacy pehle se", "Your business data stays in your browser unless you choose a connected service.": "Aap ka business data aap ke browser mein rehta hai jab tak aap koi connected service na chunein.", "Honest pricing": "Imaandar qeematein", "Clear plans, clear limits and no payment request before your plan is confirmed.": "Saaf plans, saaf hudood aur plan confirm honay se pehle koi adaigi ki darkhwast nahi.", "Our journey": "Hamara safar", "The problem": "Masla", "Shop owners were losing time to manual records and scattered customer messages.": "Dukaan malikan ka waqt manual records aur bikhray customer paighamon mein zaya ho raha tha.", "First agents": "Pehle agents", "Sales, ledger, marketing, support and manager agents came together in one shared workspace.": "Sales, khata, marketing, support aur manager agents ek shared workspace mein ikathay hue.", "Crewly today": "Aaj ka Crewly", "A multilingual AI team that works by voice or typing and keeps business data close to the owner.": "Ek kaseer-zubaan AI team jo voice ya typing se kaam karti hai aur business data malik ke qareeb rakhti hai.", "What comes next": "Aagay kya hai", "WhatsApp integration, richer voice tasks, team access and cloud sync.": "WhatsApp integration, behtar voice tasks, team rasai aur cloud sync.", "Build your AI team": "Apni AI team banayein", "Start free and give your first agent a real task today.": "Muft shuru karein aur aaj apne pehle agent ko asal kaam dein.", "For Developers": "Developers Ke Liye", "Build with Crewly": "Crewly ke saath banayein", "Create agent skills, connect business workflows and help shops work in their own language.": "Agent skills banayein, business workflows jodein aur dukaanon ko apni zubaan mein kaam karne mein madad dein.", "Developer preview": "Developer jhalak", "Crewly currently runs as a browser-based web app. A public API is planned; the format below shows how agent skills and tasks are structured today.": "Crewly filhal browser-based web app hai. Public API ka plan hai; neeche diya gaya format dikhata hai ke aaj agent skills aur tasks kis tarah bane hain.", "Integration steps": "Integration ke marhalay", "Define the skill": "Skill ki tareef karein", "Describe one clear job, its inputs and the result the agent must return.": "Ek saaf kaam, us ke inputs aur woh natija bayan karein jo agent ko wapas dena hai.", "Connect the task": "Task jodein", "Send a task in English, Roman Urdu or Urdu and route it to the right agent.": "English, Roman Urdu ya Urdu mein task bhejein aur sahi agent tak pohanchayein.", "Handle the result": "Natija sambhalein", "Show the reply, save the business change and keep an activity record.": "Jawab dikhayein, business tabdeeli save karein aur activity record rakhein.", "Agent skill format": "Agent skill ka format", "A skill is a clear instruction file with a name, description, supported languages and rules for safe action.": "Skill ek saaf hidayat file hai jis mein naam, tafseel, supported zubaanein aur mehfooz amal ke usool hote hain.", "Task example": "Task ki misaal", "Send the same business task in any supported language; Crewly routes it to the ledger agent.": "Wohi business task kisi bhi supported zubaan mein bhejein; Crewly use khata agent tak pohanchata hai.", "Developer resources": "Developer wasail", "View the Crewly repository": "Crewly repository dekhein", "IkramiFy on GitHub": "GitHub par IkramiFy", "Contact developer support": "Developer support se rabta karein", "Roadmap": "Roadmap", "Public API": "Public API", "Webhooks": "Webhooks", "WhatsApp Business integration": "WhatsApp Business jorna", "Skill marketplace": "Skill ki market", "Have a skill idea?": "Koi skill ka khayal hai?", "Tell the IkramiFy developers what you want to build and which shop problem it solves.": "IkramiFy developers ko batayein aap kya banana chahte hain aur ye dukaan ka konsa masla hal karega.", "Crewly": "Crewly", "by IkramiFy": "by IkramiFy", "Crewly by IkramiFy": "Crewly by IkramiFy", "Ikramullah Soomro": "Ikramullah Soomro", "GitHub": "GitHub", "LinkedIn": "LinkedIn", "Your message is sent directly — no email login needed.": "Aap ka paigham seedha bhej diya jata hai — email login ki zaroorat nahi.", "Sending…": "Bhej rahe hain…", "Message sent successfully. We will reply within 1–2 business days.": "Paigham kamyabi se bhej diya gaya. Hum 1–2 karobari dinon mein jawab dein ge.", "Something went wrong. Please try again or email us at": "Kuch masla ho gaya. Dobara koshish karein ya humein email karein:", "Please fill in all fields with a valid email address.": "Baraye meharbani tamam khane durust email ke saath bharein.", "Send via WhatsApp": "WhatsApp par bhejein", "Or send instantly via WhatsApp": "Ya foran WhatsApp par bhejein", "Direct sending is unavailable right now. Send your inquiry instantly via WhatsApp — your details are already filled in.": "Direct bhejna abhi available nahi. Apni inquiry foran WhatsApp par bhejein — aap ki details pehle se bhari hui hain.", "Email us instead": "Is ke bajaye email karein"}, "urdu": {"Home": "ہوم", "Dashboard": "ڈیش بورڈ", "Agents": "ایجنٹس", "Workflows": "ورک فلو", "Customers": "کسٹمرز", "Marketing": "مارکیٹنگ", "Reports": "رپورٹس", "Your AI team at work": "آپ کی اے آئی ٹیم کام پر", "Ek dukaan.": "ایک دکان۔", "Paanch AI agents.": "پانچ اے آئی ایجنٹس۔", "Kaam khud hota rahe.": "کام خود ہوتا رہے۔", "Meet Your Agents →": "اپنے ایجنٹس سے ملیں ←", "Open Dashboard": "ڈیش بورڈ کھولیں", "AI agents": "اے آئی ایجنٹس", "Kaam ready": "کام تیار", "Languages: Roman Urdu + English": "زبانیں: رومن اردو + انگریزی", "Staff salary": "عملے کی تنخواہ", "The Team": "ٹیم", "Your 5 AI employees": "آپ کے 5 اے آئی ملازمین", "Agents collaborate": "ایجنٹس مل کر کام کرتے ہیں", "See Workflows": "ورک فلو دیکھیں", "Problem": "مسئلہ", "Chhoti dukaan, bare kaam": "چھوٹی دکان، بڑے کام", "1. Task do": "1۔ کام دیں", "2. Agent kaam kare": "2۔ ایجنٹ کام کرے", "3. Business chale": "3۔ کاروبار چلے", "Plans": "پلانز", "Simple pricing": "آسان قیمتیں", "Try Agents": "ایجنٹس آزمائیں", "See Reports": "رپورٹس دیکھیں", "FAQ": "عام سوالات", "Sawal jawab": "سوال جواب", "Command Center": "کمانڈ سینٹر", "Business Dashboard": "کاروباری ڈیش بورڈ", "Business name": "کاروبار کا نام", "Save": "محفوظ کریں", "Last 7 days sales": "پچھلے 7 دن کی فروخت", "Quick actions": "فوری اقدامات", "Agent activity": "ایجنٹ سرگرمی", "AI Team": "اے آئی ٹیم", "Your 5 agents": "آپ کے 5 ایجنٹس", "Run Task": "کام چلائیں", "Automation": "خودکاری", "Execution log": "عمل درآمد لاگ", "CRM": "کسٹمر مینجمنٹ", "Add customer": "کسٹمر شامل کریں", "All customers": "تمام کسٹمرز", "Name": "نام", "Phone": "فون", "Balance": "بقایا", "Orders": "آرڈرز", "Action": "عمل", "Add": "شامل کریں", "Marketing Agent": "مارکیٹنگ ایجنٹ", "Content Generator": "مواد بنانے والا", "Product / service": "پروڈکٹ / سروس", "Offer": "آفر", "Tone": "انداز", "Language": "زبان", "Generate Post": "پوسٹ بنائیں", "Your post": "آپ کی پوسٹ", "Copy Post": "پوسٹ کاپی کریں", "Saved posts": "محفوظ پوسٹس", "Manager Agent": "مینیجر ایجنٹ", "Reports & Insights": "رپورٹس اور بصیرت", "Daily": "روزانہ", "Weekly": "ہفتہ وار", "Generate Report": "رپورٹ بنائیں", "Copy": "کاپی کریں", "Download": "ڈاؤن لوڈ کریں", "Sales Agent": "سیلز ایجنٹ", "Khata Agent": "کھاتہ ایجنٹ", "Support Agent": "سپورٹ ایجنٹ", "Friendly": "دوستانہ", "Premium": "پریمیم", "Funny": "مزاحیہ", "English": "انگریزی", "Roman Urdu": "رومن اردو", "Built by": "بنانے والے", "Your AI team at work.": "آپ کی اے آئی ٹیم کام پر۔", "Sales today": "آج کی فروخت", "Orders today": "آج کے آرڈرز", "Pending udhaar": "بقایا ادھار", "Send": "بھیجیں", "Try example": "مثال آزمائیں", "▶ Run Now": "▶ ابھی چلائیں", "Best customer": "بہترین کسٹمر", "Top product": "سب سے زیادہ بکنے والی چیز", "Pending recovery": "بقایا وصولی", "Total orders": "کل آرڈرز", "No customers yet": "ابھی کوئی کسٹمر نہیں", "No posts yet": "ابھی کوئی پوسٹ نہیں", "No agent activity yet": "ابھی کوئی ایجنٹ سرگرمی نہیں", "Orders aur sales": "آرڈرز اور فروخت", "Udhaar, payment, balance": "ادھار، ادائیگی، بقایا", "Posts aur offers": "پوسٹس اور آفرز", "Customer sawalon ke jawab": "کسٹمر کے سوالات کے جواب", "Report aur insights": "رپورٹ اور بصیرت", "Har agent ka apna kaam, lekin sab ek hi business data par kaam karte hain — order Sales likhe, Khata update ho, Manager report de.": "ہر ایجنٹ کا اپنا کام ہے، لیکن سب ایک ہی کاروباری ڈیٹا پر کام کرتے ہیں۔", "Aaj ka business ek nazar mein — sales, orders, pending udhaar aur agent activity.": "آج کا کاروبار ایک نظر میں — فروخت، آرڈرز، بقایا ادھار اور ایجنٹ سرگرمی۔", "Agent ko task dein Roman Urdu ya English mein. Har agent real action leta hai aur data save karta hai.": "ایجنٹ کو رومن اردو یا انگریزی میں کام دیں۔ ہر ایجنٹ حقیقی عمل کرتا ہے اور ڈیٹا محفوظ کرتا ہے۔", "Automatic kaam set karein. Run Now se workflow abhi chala kar log dekhein.": "خودکار کام سیٹ کریں۔ ابھی چلائیں سے ورک فلو چلا کر لاگ دیکھیں۔", "Customers, balances aur orders — sab ek jagah.": "کسٹمرز، بقایا اور آرڈرز — سب ایک جگہ۔", "Product aur offer dein, ready-to-post WhatsApp / Facebook post mil jayega.": "پروڈکٹ اور آفر دیں، تیار واٹس ایپ / فیس بک پوسٹ مل جائے گی۔", "Real business data se daily aur weekly report — copy ya download karein.": "حقیقی کاروباری ڈیٹا سے روزانہ اور ہفتہ وار رپورٹ — کاپی یا ڈاؤن لوڈ کریں۔", "Customer name": "کسٹمر کا نام", "Search customer...": "کسٹمر تلاش کریں...", "5 AI agents": "5 اے آئی ایجنٹس", "Aap ke browser mein. Koi account nahi, data bahar nahi jata.": "آپ کے براؤزر میں۔ کوئی اکاؤنٹ نہیں، ڈیٹا باہر نہیں جاتا۔", "Business": "کاروبار", "Crewly logo": "Crewly لوگو", "Customer ke sawalon ka jawab: price, delivery, timing, location.": "کسٹمر کے سوالات کے جواب: قیمت، ڈیلیوری، وقت، پتہ۔", "Daily report": "روزانہ رپورٹ", "Daily report, insights aur recovery action plan deta hai.": "روزانہ رپورٹ، بصیرت اور وصولی کا عملی منصوبہ دیتا ہے۔", "Dashboard kholo, pehla customer ya order add karo, phir agents ko task do.": "ڈیش بورڈ کھولیں، پہلا کسٹمر یا آرڈر شامل کریں، پھر ایجنٹس کو کام دیں۔", "Dashboard par sale, pending udhaar aur agent activity live dikhti hai.": "ڈیش بورڈ پر فروخت، بقایا ادھار اور ایجنٹ سرگرمی لائیو نظر آتی ہے۔", "Ek task do, sahi agent khud select hota hai. Workflows se order confirmation, udhaar reminder aur daily report automatic.": "ایک کام دیں، صحیح ایجنٹ خود منتخب ہوتا ہے۔ ورک فلو سے آرڈر تصدیق، ادھار یاد دہانی اور روزانہ رپورٹ خودکار۔", "Everything in Pro": "پرو کی تمام سہولتیں", "Generate dabayein — report aap ke real orders aur khata se banegi.": "جنریٹ دبائیں — رپورٹ آپ کے حقیقی آرڈرز اور کھاتے سے بنے گی۔", "Khata notebook mein, orders WhatsApp par bikhray, marketing ke liye time nahi, aur din ke end par hisaab alag tension. Crewly ye sab ek jagah, aap ki zubaan mein karta hai.": "کھاتہ نوٹ بک میں، آرڈرز واٹس ایپ پر بکھرے، مارکیٹنگ کا وقت نہیں، اور دن کے آخر میں حساب الگ پریشانی۔ Crewly یہ سب ایک جگہ، آپ کی زبان میں کرتا ہے۔", "Kya mujhe English aani chahiye?": "کیا مجھے انگریزی آنی چاہیے؟", "Menu": "مینیو", "Mera data kahan rehta hai?": "میرا ڈیٹا کہاں رہتا ہے؟", "Multi-shop dashboard": "کئی دکانوں کا ڈیش بورڈ", "Nahi. Agents Roman Urdu aur English dono samajhte hain.": "نہیں۔ ایجنٹس انگریزی، رومن اردو اور اردو تینوں سمجھتے ہیں — آواز سے یا لکھ کر۔", "Opening udhaar (optional)": "ابتدائی ادھار (اختیاری)", "Orders likhta hai, sale track karta hai, customer ko confirmation bhejta hai.": "آرڈرز لکھتا ہے، فروخت ٹریک کرتا ہے، کسٹمر کو تصدیق بھیجتا ہے۔", "Priority support": "ترجیحی سپورٹ", "Pro": "پرو", "Product likh kar Generate dabayein.": "پروڈکٹ لکھ کر جنریٹ دبائیں۔", "Roman Urdu ya English mein likho: “Ahmed ka 500 udhaar likho”.": "انگریزی، رومن اردو یا اردو میں لکھیں: ”احمد کا 500 ادھار لکھو“۔", "Shuruaat kaise karun?": "شروعات کیسے کروں؟", "Start free. Jab business barhe, upgrade karo.": "مفت شروع کریں۔ جب کاروبار بڑھے، اپ گریڈ کریں۔", "Team access": "ٹیم رسائی", "Udhaar, payment aur balance — poora khata Roman Urdu mein.": "ادھار، ادائیگی اور بقایا — مکمل کھاتہ آپ کی زبان میں۔", "Urdu": "اردو", "Weekly insights": "ہفتہ وار بصیرت", "WhatsApp aur Facebook posts, offers aur hashtags ready karta hai.": "واٹس ایپ اور فیس بک پوسٹس، آفرز اور ہیش ٹیگز تیار کرتا ہے۔", "WhatsApp automation": "واٹس ایپ خودکاری", "WhatsApp number (optional)": "واٹس ایپ نمبر (اختیاری)", "Workflow run karein, steps yahan dikhenge.": "ورک فلو چلائیں، مراحل یہاں نظر آئیں گے۔", "e.g. 20% OFF — sirf aaj": "مثلاً 20% رعایت — صرف آج", "e.g. Ahmed Foods": "مثلاً احمد فوڈز", "e.g. Ahmed ka 500 udhaar likho / biryani post banao / report do": "مثلاً احمد کا 500 ادھار لکھو / بریانی پوسٹ بناؤ / رپورٹ دو", "e.g. Chicken Biryani": "مثلاً چکن بریانی", "© 2026 IkramiFy. Your business data stays in your browser.": "© 2026 IkramiFy۔ آپ کا کاروباری ڈیٹا آپ کے براؤزر میں رہتا ہے۔", "“2 biryani order Ahmed 700”": "”احمد کے لیے 2 بریانی آرڈر، 700“", "“Aaj ki report do”": "”آج کی رپورٹ دو“", "“Ahmed ka 500 udhaar likho”": "”احمد کا 500 ادھار لکھو“", "“Biryani post banao”": "”بریانی کی پوسٹ بناؤ“", "“Delivery available hai?”": "”کیا ڈیلیوری دستیاب ہے؟“", "⚡ Smart task — sahi agent khud select hoga": "⚡ اسمارٹ ٹاسک — صحیح ایجنٹ خود منتخب ہوگا", "👥 Add customer": "👥 کسٹمر شامل کریں", "📈 Generate report": "📈 رپورٹ بنائیں", "📣 Create marketing post": "📣 مارکیٹنگ پوسٹ بنائیں", "🤖 Give an agent a task": "🤖 ایجنٹ کو کام دیں", "Home — Crewly by IkramiFy": "ہوم — Crewly بذریعہ IkramiFy", "Dashboard — Crewly by IkramiFy": "ڈیش بورڈ — Crewly بذریعہ IkramiFy", "Agents — Crewly by IkramiFy": "ایجنٹس — Crewly بذریعہ IkramiFy", "Workflows — Crewly by IkramiFy": "ورک فلو — Crewly بذریعہ IkramiFy", "Customers — Crewly by IkramiFy": "کسٹمرز — Crewly بذریعہ IkramiFy", "Marketing — Crewly by IkramiFy": "مارکیٹنگ — Crewly بذریعہ IkramiFy", "Reports — Crewly by IkramiFy": "رپورٹس — Crewly بذریعہ IkramiFy", "● Active": "● فعال", "● Paused": "● رکا ہوا", "● On": "● آن", "● Off": "● آف", "Task likhein ya example try karein.": "کام لکھیں یا مثال آزمائیں۔", "2 biryani order Ahmed 700": "احمد کے لیے 2 بریانی آرڈر 700", "Ahmed ka 500 udhaar likho": "احمد کا 500 ادھار لکھو", "Chicken biryani post banao": "چکن بریانی کی پوسٹ بناؤ", "Delivery available hai?": "کیا ڈیلیوری دستیاب ہے؟", "Aaj ki report do": "آج کی رپورٹ دو", "Auto Order Confirmation": "خودکار آرڈر تصدیق", "Har new order par customer ko WhatsApp confirmation ready.": "ہر نئے آرڈر پر کسٹمر کے لیے واٹس ایپ تصدیق تیار۔", "Udhaar Reminder": "ادھار یاد دہانی", "Pending balance walon ke liye polite reminder message.": "بقایا والے کسٹمرز کے لیے شائستہ یاد دہانی پیغام۔", "Daily Report — 9 PM": "روزانہ رپورٹ — رات 9 بجے", "Roz raat Manager Agent ki report ready.": "ہر رات مینیجر ایجنٹ کی رپورٹ تیار۔", "Low-Stock Alert": "اسٹاک کم ہونے کا الرٹ", "Stock kam ho to pehle se alert.": "اسٹاک کم ہونے سے پہلے الرٹ ملے۔", "New Customer Welcome": "نئے کسٹمر کو خوش آمدید", "Naye customer ko welcome message.": "ہر نئے کسٹمر کے لیے خوش آمدید پیغام۔", "Give your first task to an agent — add a customer or an order to begin.": "ایجنٹ کو پہلا کام دیں — شروع کرنے کے لیے کسٹمر یا آرڈر شامل کریں۔", "Add your first customer above, or tell Khata Agent: Ahmed ka 500 udhaar likho.": "اوپر پہلا کسٹمر شامل کریں، یا کھاتہ ایجنٹ کو کہیں: احمد کا 500 ادھار لکھو۔", "Your generated posts will be saved here.": "آپ کی بنائی گئی پوسٹس یہاں محفوظ ہوں گی۔", "Clear": "صاف", "WhatsApp copy": "واٹس ایپ کاپی", "Orders aane par dikhega": "آرڈرز آنے پر نظر آئے گا", "Udhaar jo wapas lena hai": "ادھار جو واپس لینا ہے", "Business name saved": "کاروبار کا نام محفوظ ہو گیا", "Customer name likhein": "کسٹمر کا نام لکھیں", "Ye customer pehle se hai": "یہ کسٹمر پہلے سے موجود ہے", "Customer added": "کسٹمر شامل ہو گیا", "WhatsApp message copied": "واٹس ایپ پیغام کاپی ہو گیا", "Product likhein": "پروڈکٹ لکھیں", "Post ready": "پوسٹ تیار ہے", "Pehle post generate karein": "پہلے پوسٹ بنائیں", "Post copied": "پوسٹ کاپی ہو گئی", "Report ready": "رپورٹ تیار ہے", "Report copied": "رپورٹ کاپی ہو گئی", "Workflow executed": "ورک فلو چل گیا", "Workflow on": "ورک فلو آن", "Workflow off": "ورک فلو آف", "Talk in any language — Crewly understands English, Roman Urdu and Urdu, by voice or typing.": "کسی بھی زبان میں بات کریں — Crewly انگریزی، رومن اردو اور اردو سمجھتا ہے، آواز سے یا لکھ کر۔", "Voice & Language": "آواز اور زبان", "Talk to Crewly, your way": "Crewly سے بات کریں، اپنے طریقے سے", "Say it in English": "انگریزی میں کہیں", "Say it in Urdu": "اردو میں کہیں", "Languages: English, Roman Urdu + Urdu": "زبانیں: انگریزی، رومن اردو + اردو", "Crewly gives your shop a full AI team — Sales, Ledger, Marketing, Support and Manager agents working together in English, Roman Urdu and Urdu. Just give the task, by voice or typing.": "Crewly آپ کی دکان کو مکمل اے آئی ٹیم دیتا ہے — سیلز، کھاتہ، مارکیٹنگ، سپورٹ اور مینیجر ایجنٹس انگریزی، رومن اردو اور اردو میں مل کر کام کرتے ہیں۔ بس کام دیں، آواز سے یا لکھ کر۔", "Agent ko task dein English, Roman Urdu ya Urdu mein — voice se ya typing se. Har agent real action leta hai aur data save karta hai.": "ایجنٹ کو انگریزی، رومن اردو یا اردو میں کام دیں — آواز سے یا لکھ کر۔ ہر ایجنٹ حقیقی عمل کرتا ہے اور ڈیٹا محفوظ کرتا ہے۔", "Sahi agent action leta hai — khata, order, post ya report real data mein save.": "صحیح ایجنٹ عمل کرتا ہے — کھاتہ، آرڈر، پوسٹ یا رپورٹ حقیقی ڈیٹا میں محفوظ۔", "Pricing": "قیمت", "About": "ہمارے بارے میں", "Contact": "رابطہ", "Developers": "ڈویلپرز", "Portfolio": "پورٹ فولیو", "Footer": "فوٹر", "Language / Zubaan": "زبان", "Contact Us": "ہم سے رابطہ کریں", "English, Roman Urdu and Urdu": "انگریزی، رومن اردو اور اردو", "Priority email support": "ترجیحی ای میل سپورٹ", "Custom agent setup": "خصوصی ایجنٹ سیٹ اپ", "Pricing — Crewly by IkramiFy": "قیمت — Crewly بذریعہ IkramiFy", "Contact — Crewly by IkramiFy": "رابطہ — Crewly بذریعہ IkramiFy", "About — Crewly by IkramiFy": "ہمارے بارے میں — Crewly بذریعہ IkramiFy", "Developers — Crewly by IkramiFy": "ڈویلپرز — Crewly بذریعہ IkramiFy", "Pricing & Payment": "قیمت اور ادائیگی", "Simple plans for growing shops": "بڑھتی دکانوں کے لیے آسان پلانز", "Start free, then upgrade when Crewly is saving you time every day.": "مفت شروع کریں، پھر جب Crewly روز آپ کا وقت بچانے لگے تو اپ گریڈ کریں۔", "Payment methods": "ادائیگی کے طریقے", "Billing questions": "بلنگ کے سوالات", "Yes. The Free plan lets you use the five agents and keep your business data in your browser.": "جی ہاں۔ مفت پلان میں پانچ ایجنٹس استعمال کریں اور کاروباری ڈیٹا اپنے براؤزر میں رکھیں۔", "Contact the IkramiFy team. We will confirm your plan, price and payment method in writing before activation.": "IkramiFy ٹیم سے رابطہ کریں۔ ہم شروعات سے پہلے پلان، قیمت اور ادائیگی کا طریقہ لکھ کر تصدیق کریں گے۔", "Will you ask for payment before confirming my plan?": "کیا آپ پلان تصدیق کرنے سے پہلے ادائیگی مانگیں گے؟", "No. Never pay until the IkramiFy team has confirmed your exact plan and payment details.": "نہیں۔ جب تک IkramiFy ٹیم آپ کا درست پلان اور ادائیگی کی تفصیل تصدیق نہ کرے، ادائیگی نہ کریں۔", "Not sure which plan fits?": "سمجھ نہیں آ رہا کون سا پلان صحیح ہے؟", "Tell us about your shop and we will recommend the smallest plan that does the job.": "اپنی دکان کے بارے میں بتائیں، ہم سب سے چھوٹا مناسب پلان تجویز کریں گے۔", "Contact with IkramiFy Team": "IkramiFy ٹیم سے رابطہ کریں", "The IkramiFy team includes developers and marketing specialists. For now, developer contact is highlighted for build, integration and technical support.": "IkramiFy ٹیم میں ڈویلپرز اور مارکیٹنگ ماہرین شامل ہیں۔ فی الحال تعمیر، انضمام اور تکنیکی مدد کے لیے ڈویلپرز کا رابطہ نمایاں رکھا گیا ہے۔", "Team contact": "ٹیم سے رابطہ", "Choose the right team": "صحیح ٹیم منتخب کریں", "Highlighted for now": "فی الحال نمایاں", "Build, integration and technical support": "تعمیر، انضمام اور تکنیکی مدد", "Contact Developers": "ڈویلپرز سے رابطہ کریں", "Marketing Specialists": "مارکیٹنگ ماہرین", "Growth, partnerships and campaign questions": "ترقی، شراکت داری اور مہم کے سوالات", "Contact Marketing": "مارکیٹنگ سے رابطہ کریں", "General": "عمومی رابطہ", "Plans, feedback and general questions": "پلانز، رائے اور عمومی سوالات", "Contact General": "عمومی رابطہ کریں", "Send a message": "پیغام بھیجیں", "Questions, plan activation, feedback or partnership — send a message.": "سوال، پلان شروعات، رائے یا شراکت داری — پیغام بھیجیں۔", "Which team do you want to contact?": "آپ کس ٹیم سے رابطہ کرنا چاہتے ہیں؟", "Your name": "آپ کا نام", "Enter your name": "اپنا نام لکھیں", "Email address": "ای میل پتہ", "Enter your email": "اپنا ای میل لکھیں", "Subject": "موضوع", "How can we help?": "ہم کیسے مدد کر سکتے ہیں؟", "Message": "پیغام", "Write your message": "اپنا پیغام لکھیں", "Send Message": "پیغام بھیجیں", "This form opens your email app with the message ready to send.": "یہ فارم آپ کی ای میل ایپ کھولتا ہے جہاں پیغام بھیجنے کے لیے تیار ہوگا۔", "Email": "ای میل", "We usually reply within 1–2 business days.": "ہم عام طور پر 1–2 کاروباری دنوں میں جواب دیتے ہیں۔", "WhatsApp": "واٹس ایپ", "Chat on WhatsApp": "واٹس ایپ پر بات کریں", "Message us for plan activation and quick questions.": "پلان شروعات اور فوری سوالات کے لیے پیغام بھیجیں۔", "View Crewly on GitHub": "Crewly گٹ ہب پر دیکھیں", "Connect on LinkedIn": "لنکڈ اِن پر رابطہ کریں", "Response time": "جواب کا وقت", "About Crewly": "Crewly کے بارے میں", "Built for shops that run on trust, memory and hard work": "ان دکانوں کے لیے جو بھروسے، یاد اور محنت پر چلتی ہیں", "Crewly by IkramiFy gives Pakistani small businesses an AI team for sales, ledger, marketing, support and reports — in English, Roman Urdu and Urdu.": "Crewly بذریعہ IkramiFy پاکستانی چھوٹے کاروباروں کو سیلز، کھاتہ، مارکیٹنگ، سپورٹ اور رپورٹس کے لیے اے آئی ٹیم دیتا ہے — انگریزی، رومن اردو اور اردو میں۔", "Our mission": "ہمارا مقصد", "Make powerful business software feel as easy as talking to a trusted helper — in the language you already use.": "طاقتور کاروباری سافٹ ویئر کو اتنا آسان بنانا جیسے کسی بھروسے والے مددگار سے بات کرنا — اسی زبان میں جو آپ پہلے سے استعمال کرتے ہیں۔", "Our story": "ہماری کہانی", "Small shops were losing time to notebooks, scattered WhatsApp orders and end-of-day accounts. Crewly brings those jobs together and lets five focused agents share one business record.": "چھوٹی دکانوں کا وقت نوٹ بکس، بکھرے واٹس ایپ آرڈرز اور دن کے آخر کے حساب میں ضائع ہو رہا تھا۔ Crewly ان کاموں کو ایک جگہ لاتا ہے اور پانچ توجہ مرکوز ایجنٹس کو ایک ہی کاروباری ریکارڈ پر کام کرنے دیتا ہے۔", "Founder": "بانی", "DevOps Engineer and developer building IkramiFy products for real-world problems.": "ڈیو اوپس انجینئر اور ڈویلپر جو اصل دنیا کے مسائل کے لیے IkramiFy پروڈکٹس بناتا ہے۔", "What we value": "ہماری قدریں", "Language first": "زبان سب سے پہلے", "English, Roman Urdu and Urdu are equal citizens, not an afterthought.": "انگریزی، رومن اردو اور اردو برابر کی حیثیت رکھتی ہیں، بعد کی سوچ نہیں۔", "Real work, not showpieces": "اصل کام، دکھاوا نہیں", "Every agent should complete a useful task and save real business data.": "ہر ایجنٹ کو مفید کام مکمل کر کے اصل کاروباری ڈیٹا محفوظ کرنا چاہیے۔", "Privacy by default": "رازداری پہلے سے", "Your business data stays in your browser unless you choose a connected service.": "آپ کا کاروباری ڈیٹا آپ کے براؤزر میں رہتا ہے جب تک آپ کوئی منسلک سروس نہ چنیں۔", "Honest pricing": "ایماندار قیمتیں", "Clear plans, clear limits and no payment request before your plan is confirmed.": "صاف پلانز، صاف حدود اور پلان تصدیق ہونے سے پہلے کوئی ادائیگی کی درخواست نہیں۔", "Our journey": "ہمارا سفر", "The problem": "مسئلہ", "Shop owners were losing time to manual records and scattered customer messages.": "دکان مالکان کا وقت دستی ریکارڈز اور بکھرے کسٹمر پیغاموں میں ضائع ہو رہا تھا۔", "First agents": "پہلے ایجنٹس", "Sales, ledger, marketing, support and manager agents came together in one shared workspace.": "سیلز، کھاتہ، مارکیٹنگ، سپورٹ اور مینیجر ایجنٹس ایک مشترکہ ورک اسپیس میں اکٹھے ہوئے۔", "Crewly today": "آج کا Crewly", "A multilingual AI team that works by voice or typing and keeps business data close to the owner.": "ایک کثیر زبان اے آئی ٹیم جو آواز یا لکھ کر کام کرتی ہے اور کاروباری ڈیٹا مالک کے قریب رکھتی ہے۔", "What comes next": "آگے کیا ہے", "WhatsApp integration, richer voice tasks, team access and cloud sync.": "واٹس ایپ انضمام، بہتر آواز کے کام، ٹیم رسائی اور کلاؤڈ سنک۔", "Build your AI team": "اپنی اے آئی ٹیم بنائیں", "Start free and give your first agent a real task today.": "مفت شروع کریں اور آج اپنے پہلے ایجنٹ کو اصل کام دیں۔", "For Developers": "ڈویلپرز کے لیے", "Build with Crewly": "Crewly کے ساتھ بنائیں", "Create agent skills, connect business workflows and help shops work in their own language.": "ایجنٹ مہارتیں بنائیں، کاروباری ورک فلو جوڑیں اور دکانوں کو اپنی زبان میں کام کرنے میں مدد دیں۔", "Developer preview": "ڈویلپر پیش نظارہ", "Crewly currently runs as a browser-based web app. A public API is planned; the format below shows how agent skills and tasks are structured today.": "Crewly فی الحال براؤزر پر مبنی ویب ایپ ہے۔ عوامی اے پی آئی کا منصوبہ ہے؛ نیچے دیا گیا فارمیٹ دکھاتا ہے کہ آج ایجنٹ مہارتیں اور کام کس طرح بنے ہیں۔", "Integration steps": "انضمام کے مراحل", "Define the skill": "مہارت کی تعریف کریں", "Describe one clear job, its inputs and the result the agent must return.": "ایک صاف کام، اس کے اِن پٹس اور وہ نتیجہ بیان کریں جو ایجنٹ کو واپس دینا ہے۔", "Connect the task": "کام جوڑیں", "Send a task in English, Roman Urdu or Urdu and route it to the right agent.": "انگریزی، رومن اردو یا اردو میں کام بھیجیں اور صحیح ایجنٹ تک پہنچائیں۔", "Handle the result": "نتیجہ سنبھالیں", "Show the reply, save the business change and keep an activity record.": "جواب دکھائیں، کاروباری تبدیلی محفوظ کریں اور سرگرمی کا ریکارڈ رکھیں۔", "Agent skill format": "ایجنٹ مہارت کا فارمیٹ", "A skill is a clear instruction file with a name, description, supported languages and rules for safe action.": "مہارت ایک صاف ہدایت فائل ہے جس میں نام، تفصیل، معاون زبانیں اور محفوظ عمل کے اصول ہوتے ہیں۔", "Task example": "کام کی مثال", "Send the same business task in any supported language; Crewly routes it to the ledger agent.": "وہی کاروباری کام کسی بھی معاون زبان میں بھیجیں؛ Crewly اسے کھاتہ ایجنٹ تک پہنچاتا ہے۔", "Developer resources": "ڈویلپر وسائل", "View the Crewly repository": "Crewly ریپوزٹری دیکھیں", "IkramiFy on GitHub": "گٹ ہب پر IkramiFy", "Contact developer support": "ڈویلپر مدد سے رابطہ کریں", "Roadmap": "روڈ میپ", "Public API": "عوامی اے پی آئی", "Webhooks": "ویب ہکس", "WhatsApp Business integration": "واٹس ایپ بزنس انضمام", "Skill marketplace": "مہارت مارکیٹ پلیس", "Have a skill idea?": "کوئی مہارت کا خیال ہے؟", "Tell the IkramiFy developers what you want to build and which shop problem it solves.": "IkramiFy ڈویلپرز کو بتائیں آپ کیا بنانا چاہتے ہیں اور یہ دکان کا کون سا مسئلہ حل کرے گا۔", "Crewly": "Crewly", "by IkramiFy": "بذریعہ IkramiFy", "Crewly by IkramiFy": "Crewly بذریعہ IkramiFy", "Ikramullah Soomro": "اکرام اللہ سومرو", "GitHub": "GitHub", "LinkedIn": "LinkedIn", "Your message is sent directly — no email login needed.": "آپ کا پیغام براہِ راست بھیج دیا جاتا ہے — ای میل لاگ اِن کی ضرورت نہیں۔", "Sending…": "بھیج رہے ہیں…", "Message sent successfully. We will reply within 1–2 business days.": "پیغام کامیابی سے بھیج دیا گیا۔ ہم ۱–۲ کاروباری دنوں میں جواب دیں گے۔", "Something went wrong. Please try again or email us at": "کچھ مسئلہ ہو گیا۔ دوبارہ کوشش کریں یا ہمیں ای میل کریں:", "Please fill in all fields with a valid email address.": "براہِ کرم تمام خانے درست ای میل کے ساتھ بھریں۔", "Send via WhatsApp": "واٹس ایپ پر بھیجیں", "Or send instantly via WhatsApp": "یا فوراً واٹس ایپ پر بھیجیں", "Direct sending is unavailable right now. Send your inquiry instantly via WhatsApp — your details are already filled in.": "براہِ راست بھیجنا ابھی دستیاب نہیں۔ اپنی انکوائری فوراً واٹس ایپ پر بھیجیں — آپ کی تفصیلات پہلے سے بھری ہوئی ہیں۔", "Email us instead": "اس کے بجائے ای میل کریں"}};
var LANG_KEY="crewly_lang_v2";
function getLang(){try{var v=localStorage.getItem(LANG_KEY);return (v==="en"||v==="roman"||v==="urdu")?v:"en";}catch(e){return "en";}}
var originals=new WeakMap();

/* Phrase patterns for dynamic text (agent replies, workflow steps, feed, toasts) */
var PATTERNS={
en:[
 ["hai. Shukriya!",". Thank you!"], ["Aap ka baaki balance","Your remaining balance is"],["Aap ka total balance","Your total balance is"],["Aap ka balance","Your balance is"], [/^Step (\d+)$/,"Step $1"],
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
 ["mein khush amdeed. Main aap ki kya madad kar sakta hoon?","welcome. How can I help you?"],["aap ko khush amdeed kehta hai.","welcomes you."],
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
 ["Khata Agent","Ledger Agent"],[" udhaar Rs."," credit Rs."],["sales agent active","Sales agent active"],["khata agent active","Ledger agent active"],["marketing agent active","Marketing agent active"],["support agent active","Support agent active"],["manager agent active","Manager agent active"],["sales agent paused","Sales agent paused"],["khata agent paused","Ledger agent paused"],["marketing agent paused","Marketing agent paused"],["support agent paused","Support agent paused"],["manager agent paused","Manager agent paused"],["Udhaar Reminder","Credit Reminder"],["hamari khaas product","our special product"],["hamari special product","our special product"],["Khaas Offer","Special Offer"],["Meherbani karke ada kar dein.","Please pay the remaining balance."],["Assalam-o-Alaikum","Hello"],["Shukriya!","Thank you!"],["baaki balance","remaining balance"],["confirm hai","is confirmed"],
 [/ hai\.$/,"."]
],
roman:[
 ["sales agent active","Sales agent faal hai"],["khata agent active","Khata agent faal hai"],["marketing agent active","Marketing agent faal hai"],["support agent active","Support agent faal hai"],["manager agent active","Manager agent faal hai"],["sales agent paused","Sales agent ruka hua hai"],["khata agent paused","Khata agent ruka hua hai"],["marketing agent paused","Marketing agent ruka hua hai"],["support agent paused","Support agent ruka hua hai"],["manager agent paused","Manager agent ruka hua hai"],["Khata clear hai","Khata saaf hai"],["Koi pending udhaar nahi.","Koi baaki udhaar nahi."], [/^Step (\d+)$/,"Marhala $1"],
 ["Ye agent paused hai. Pehle agent ko Active karein.","Ye agent ruka hua hai. Pehle agent ko faal karein."],
 ["Payment likh di.","Adaigi likh di."],
 ["ka total balance","ka kul balance"],
 ["Main khata sambhalta hoon. Try:","Main khata sambhalta hoon. Aazmayein:"],
 ["Main sales sambhalta hoon. Try:","Main sales sambhalta hoon. Aazmayein:"],
 ["Price bhi likhein, maslan:","Qeemat bhi likhein, maslan:"],
 ["Order confirm!","Order confirm ho gaya!"],
 ["Status: New.","Halat: Naya."],
 ["Assalam-o-Alaikum! Prices product par depend karti hain. Product ka naam bhejein, main exact price bata dunga.","Assalam-o-Alaikum! Qeematein product par munhasir hain. Product ka naam bhejein, main sahi qeemat bata dunga."],
 ["Ji, home delivery available hai. Apna address aur order WhatsApp par bhejein, hum confirm kar denge.","Ji, ghar par delivery dastiyab hai. Apna pata aur order WhatsApp par bhejein, hum tasdeeq kar denge."],
 ["Hamari shop ka address WhatsApp par share kar diya jayega. Aap kis area se hain?","Hamari dukaan ka pata WhatsApp par share kar diya jayega. Aap kis ilaqay se hain?"],
 ["Shukriya message ke liye! Aap ka sawal note kar liya hai, team jald jawab degi. Order ke liye product ka naam bhejein.","Paigham ka shukriya! Aap ka sawal note kar liya hai, team jald jawab degi. Order ke liye product ka naam bhejein."],
 ["Latest order found:","Taza tareen order mila:"],
 ["Confirmation message ready:","Tasdeeqi paigham tayyar:"],
 ["aap ka order confirm hai. Total","aap ka order confirm hai. Kul"],
 ["Ready to send on WhatsApp ✓","WhatsApp par bhejne ke liye tayyar ✓"],
 ["No orders yet","Abhi koi order nahi"],
 ["Pehla order Sales Agent se likhein, phir confirmation automatic hoga.","Pehla order Sales Agent se likhein, phir tasdeeq khudkaar hogi."],
 ["Reminder ready for","Yaad dehani tayyar baraye"],
 ["Total recovery target:","Kul wasooli ka hadaf:"],
 ["Top selling item:","Sab se zyada bikne wali cheez:"],
 ["Stock check karein — zyada bikne wali item khatam na ho jaye.","Stock check karein — zyada bikne wali cheez khatam na ho jaye."],
 ["No sales data yet","Abhi sales ka data nahi"],
 ["Welcome message ready for","Khush amdeed paigham tayyar baraye"],
 ["No customers yet","Abhi koi customer nahi"],
 ["Customer added:","Customer add ho gaya:"],
 ["Post generated:","Post ban gayi:"],
 ["Promo post generated:","Promo post ban gayi:"],
 ["Daily report generated","Rozana report ban gayi"],
 ["Weekly report generated","Hafta waar report ban gayi"],
 [" executed"," chalaya gaya"],
 [" agent active"," agent faal hai"],
 [" agent paused"," agent ruka hua hai"],
 [" total sales"," kul sales"],
 [" sold"," biki"],
 ["My Business","Mera Business"],
 ["SALES AGENT","SALES AGENT"],["KHATA AGENT","KHATA AGENT"],
 ["Order:","Order:"],[" for "," ke liye "],
 ["Auto Order Confirmation","Khudkaar Order Tasdeeq"],
 ["Daily Report — 9 PM","Rozana Report — Raat 9"],
 ["Low-Stock Alert","Stock Kam Alert"],
 ["New Customer Welcome","Naye Customer ko Khush Amdeed"],
 ["Special Offer","Khaas Offer"],
 ["our special product","hamari khaas product"],
 ["special offer","khaas offer"],
 ["Order on WhatsApp","WhatsApp par order karein"],
 ["Premium quality, crafted for you.","Aala mayaar, khaas aap ke liye."],
 ["Order today — fresh, fast and affordable!","Aaj hi order karein — taza, tez aur munasib qeemat!"],
 ["is now available at","ab dastiyab hai"],
 ["Walk-in","Walk-in customer"],["— Ahmed, total","— Ahmed, kul"],["، total","، kul"],[", total",", kul"]
 ],
urdu:[
 ["Aap ka baaki balance","آپ کا باقی بقایا"],["Aap ka total balance","آپ کا کل بقایا"],["Aap ka balance","آپ کا بقایا"],["sales agent active","سیلز ایجنٹ فعال ہے"],["khata agent active","کھاتہ ایجنٹ فعال ہے"],["marketing agent active","مارکیٹنگ ایجنٹ فعال ہے"],["support agent active","سپورٹ ایجنٹ فعال ہے"],["manager agent active","مینیجر ایجنٹ فعال ہے"],["sales agent paused","سیلز ایجنٹ رکا ہوا ہے"],["khata agent paused","کھاتہ ایجنٹ رکا ہوا ہے"],["marketing agent paused","مارکیٹنگ ایجنٹ رکا ہوا ہے"],["support agent paused","سپورٹ ایجنٹ رکا ہوا ہے"],["manager agent paused","مینیجر ایجنٹ رکا ہوا ہے"],[" udhaar Rs."," ادھار Rs."],[" payment Rs."," ادائیگی Rs."],[", آپ","، آپ"], [/^Step (\d+)$/,"مرحلہ $1"],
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
 ["mein khush amdeed.","میں خوش آمدید۔"],["aap ko khush amdeed kehta hai.","آپ کو خوش آمدید کہتا ہے۔"],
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
 ["sales agent active","سیلز ایجنٹ فعال ہے"],["khata agent active","کھاتہ ایجنٹ فعال ہے"],["marketing agent active","مارکیٹنگ ایجنٹ فعال ہے"],["support agent active","سپورٹ ایجنٹ فعال ہے"],["manager agent active","مینیجر ایجنٹ فعال ہے"],["sales agent paused","سیلز ایجنٹ رکا ہوا ہے"],["khata agent paused","کھاتہ ایجنٹ رکا ہوا ہے"],["marketing agent paused","مارکیٹنگ ایجنٹ رکا ہوا ہے"],["support agent paused","سپورٹ ایجنٹ رکا ہوا ہے"],["manager agent paused","مینیجر ایجنٹ رکا ہوا ہے"],["Walk-in","واک اِن"],["Special Offer","خصوصی آفر"],["Khaas Offer","خصوصی آفر"],["hamari khaas product","ہماری خصوصی پروڈکٹ"],["hamari special product","ہماری خصوصی پروڈکٹ"],["our special product","ہماری خصوصی پروڈکٹ"],["Auto Order Confirmation","خودکار آرڈر تصدیق"],["Udhaar Reminder","ادھار یاد دہانی"],["Daily Report — 9 PM","روزانہ رپورٹ — رات 9 بجے"],["Low-Stock Alert","اسٹاک کم ہونے کا الرٹ"],["New Customer Welcome","نئے کسٹمر کو خوش آمدید"],["Try:","آزمائیں:"],["Meherbani karke ada kar dein.","مہربانی کر کے ادا کر دیں۔"],["ada kar dein","ادا کر دیں"],["rabta karne ka shukriya","رابطہ کرنے کا شکریہ"],[", total","، کل"],[" x "," × "],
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
var KK=(typeof window!=="undefined"?window:globalThis).KK; KK.I18N=I18N; KK.PATTERNS=PATTERNS; KK.setLang=setLang; KK.getLang=getLang; KK.applyI18n=apply;
/* Agent replies respect selected language */
var _origTask=KK.agentTask;
KK.agentTask=function(s,agent,text){
  var r=_origTask(s,agent,text); var lang=s.lang||getLang();
  if(r&&r.reply&&!r.isPost) r.reply=applyPatterns(r.reply,lang);
  return r;
};
KK.routeTask=function(s,text){var low=String(text||"").toLowerCase();
  if(/udhaar|balance|khata|payment|paid|credit|ledger|diye|ادھار|کھاتہ|بقایا/.test(low))return{agent:"khata",result:KK.agentTask(s,"khata",text)};
  if(/post|promo|marketing|facebook|instagram|پوسٹ/.test(low))return{agent:"marketing",result:KK.agentTask(s,"marketing",text)};
  if(/report|summary|manager|performance|رپورٹ/.test(low))return{agent:"manager",result:KK.agentTask(s,"manager",text)};
  if(/delivery|timing|location|price|customer pooch|ڈیلیوری|قیمت/.test(low))return{agent:"support",result:KK.agentTask(s,"support",text)};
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

/* v3 SaaS strings — parity en/roman/urdu */
(function(){var KK=(typeof window!=="undefined"?window:globalThis).KK;if(!KK||!KK.I18N)return;
var NEW={
"Crewly by IkramiFy":["Crewly by IkramiFy","Crewly by IkramiFy"],
"Your AI team for everyday business.":["Har roz ke business ke liye aap ki AI team.","روزمرہ کاروبار کے لیے آپ کی AI ٹیم۔"],
"Meet five specialized AI agents for sales, bookkeeping, marketing, support and business management. Work in English, Roman Urdu or Urdu.":["Sales, khata, marketing, support aur business management ke liye paanch khaas AI agents se milein. English, Roman Urdu ya Urdu mein kaam karein.","فروخت، کھاتہ، مارکیٹنگ، سپورٹ اور کاروباری انتظام کے لیے پانچ خصوصی AI ایجنٹس سے ملیں۔ انگریزی، رومن اردو یا اردو میں کام کریں۔"],
"Meet Your AI Team":["Apni AI Team se Milein","اپنی AI ٹیم سے ملیں"],
"Sample workspace":["Namuna workspace","نمونہ ورک اسپیس"],
"Ledger updates":["Khata updates","کھاتہ اپ ڈیٹس"],
"Customer support":["Customer support","کسٹمر سپورٹ"],
"Business reports":["Business reports","کاروباری رپورٹس"],
"Ledger Agent":["Khata Agent","کھاتہ ایجنٹ"],
"Meet your five AI agents":["Apne paanch AI agents se milein","اپنے پانچ AI ایجنٹس سے ملیں"],
"Select an agent to see what it does, a representative task and where to open its workspace.":["Agent chunein aur dekhein woh kya karta hai, us ka namuna task aur workspace kahan khule ga.","ایجنٹ منتخب کریں اور دیکھیں وہ کیا کرتا ہے، اس کا نمونہ کام اور ورک اسپیس کہاں کھلے گا۔"],
"Responsibilities":["Zimmedariyan","ذمہ داریاں"],
"Representative task":["Namuna task","نمونہ کام"],
"Sample preview":["Namuna preview","نمونہ پیش نظارہ"],
"Sample data":["Namuna data","نمونہ ڈیٹا"],
"Records orders, tracks daily sales and confirms every order with the customer.":["Orders likhta hai, rozana sales track karta hai aur har order customer ko confirm karta hai.","آرڈرز لکھتا ہے، روزانہ فروخت کا حساب رکھتا ہے اور ہر آرڈر کسٹمر کو تصدیق کرتا ہے۔"],
"Order saved · Sales updated":["Order save ho gaya · Sales update ho gayi","آرڈر محفوظ ہو گیا · فروخت اپ ڈیٹ ہو گئی"],
"Open Sales workspace":["Sales workspace kholein","سیلز ورک اسپیس کھولیں"],
"Tracks customer credit, payments and balances — your full ledger, always up to date.":["Customer udhaar, payments aur balances ka hisaab rakhta hai — poora khata, hamesha updated.","کسٹمر ادھار، ادائیگیوں اور بقایا جات کا حساب رکھتا ہے — پورا کھاتہ، ہمیشہ اپ ڈیٹ۔"],
"Balance updated · Reminder ready":["Balance update ho gaya · Reminder tayyar hai","بقایا اپ ڈیٹ ہو گیا · یاد دہانی تیار ہے"],
"Open Ledger workspace":["Khata workspace kholein","کھاتہ ورک اسپیس کھولیں"],
"Creates WhatsApp and social posts, offers and hashtags for your products.":["Aap ki products ke liye WhatsApp aur social posts, offers aur hashtags banata hai.","آپ کی مصنوعات کے لیے واٹس ایپ اور سوشل پوسٹس، آفرز اور ہیش ٹیگز بناتا ہے۔"],
"Post draft ready to copy":["Post draft copy karne ke liye tayyar hai","پوسٹ کا مسودہ کاپی کرنے کے لیے تیار ہے"],
"Open Marketing workspace":["Marketing workspace kholein","مارکیٹنگ ورک اسپیس کھولیں"],
"Answers customer questions about price, delivery, timing and location.":["Price, delivery, timing aur location par customer sawalon ke jawab deta hai.","قیمت، ڈیلیوری، اوقات اور مقام پر کسٹمر سوالات کے جواب دیتا ہے۔"],
"Polite reply drafted":["Shayista jawab tayyar hai","شائستہ جواب تیار ہے"],
"Open Support workspace":["Support workspace kholein","سپورٹ ورک اسپیس کھولیں"],
"Daily reports, insights and a recovery action plan for pending credit.":["Rozana reports, insights aur baaki udhaar wasooli ka action plan deta hai.","روزانہ رپورٹس، بصیرت اور بقایا ادھار وصولی کا عملی منصوبہ دیتا ہے۔"],
"Report ready · Insights added":["Report tayyar hai · Insights shamil hain","رپورٹ تیار ہے · بصیرت شامل ہے"],
"Open Reports workspace":["Reports workspace kholein","رپورٹس ورک اسپیس کھولیں"],
"See Crewly in action":["Crewly ko kaam karte dekhein","Crewly کو کام کرتے دیکھیں"],
"Example tasks":["Namuna tasks","نمونہ کام"],
"Sample data — try them live in your workspace.":["Namuna data — apne workspace mein live aazmayein.","نمونہ ڈیٹا — اپنے ورک اسپیس میں براہ راست آزمائیں۔"],
"Record an order":["Order likhein","آرڈر لکھیں"],
"Update customer credit":["Customer udhaar update karein","کسٹمر ادھار اپ ڈیٹ کریں"],
"Draft a promotional message":["Promotional message banayein","تشہیری پیغام بنائیں"],
"Review a daily report":["Rozana report dekhein","روزانہ رپورٹ دیکھیں"],
"Try it live":["Live aazmayein","براہ راست آزمائیں"],
"How Crewly works":["Crewly kaise kaam karta hai","Crewly کیسے کام کرتا ہے"],
"Give a task. Crewly handles it.":["Task dein. Crewly sambhal lega.","کام دیں۔ Crewly سنبھال لے گا۔"],
"1. Give a task":["1. Task dein","1. کام دیں"],
"Tell Crewly in English, Roman Urdu or Urdu — by voice or typing.":["Crewly ko English, Roman Urdu ya Urdu mein batayein — awaaz se ya likh kar.","Crewly کو انگریزی، رومن اردو یا اردو میں بتائیں — آواز سے یا لکھ کر۔"],
"2. The right agent acts":["2. Sahi agent kaam karta hai","2. درست ایجنٹ کام کرتا ہے"],
"Sales, Ledger, Marketing, Support or Manager picks it up and saves real data.":["Sales, Khata, Marketing, Support ya Manager task leta hai aur asal data save karta hai.","سیلز، کھاتہ، مارکیٹنگ، سپورٹ یا مینیجر کام لیتا ہے اور اصل ڈیٹا محفوظ کرتا ہے۔"],
"3. Your business stays updated":["3. Business updated rehta hai","3. کاروبار اپ ڈیٹ رہتا ہے"],
"Dashboard shows sales, pending credit and agent activity at a glance.":["Dashboard par sales, baaki udhaar aur agent activity ek nazar mein dikhti hai.","ڈیش بورڈ پر فروخت، بقایا ادھار اور ایجنٹ سرگرمی ایک نظر میں دکھتی ہے۔"],
"Start free. Upgrade as your business grows.":["Muft shuru karein. Business barhe to upgrade karein.","مفت شروع کریں۔ کاروبار بڑھے تو اپ گریڈ کریں۔"],
"Do I need to know English?":["Kya mujhe English aani chahiye?","کیا مجھے انگریزی آنی چاہیے؟"],
"No. Crewly works in English, Roman Urdu and Urdu.":["Nahi. Crewly English, Roman Urdu aur Urdu mein kaam karta hai.","نہیں۔ Crewly انگریزی، رومن اردو اور اردو میں کام کرتا ہے۔"],
"Where does my data stay?":["Mera data kahan rehta hai?","میرا ڈیٹا کہاں رہتا ہے؟"],
"In your browser. No account needed, and your data does not leave your device.":["Aap ke browser mein. Account ki zaroorat nahi, aur data aap ke device se bahar nahi jata.","آپ کے براؤزر میں۔ اکاؤنٹ کی ضرورت نہیں، اور ڈیٹا آپ کے آلے سے باہر نہیں جاتا۔"],
"How do I start?":["Shuruaat kaise karun?","شروعات کیسے کروں؟"],
"Open the dashboard, add your first customer or order, then give your agents a task.":["Dashboard kholein, pehla customer ya order add karein, phir agents ko task dein.","ڈیش بورڈ کھولیں، پہلا کسٹمر یا آرڈر شامل کریں، پھر ایجنٹس کو کام دیں۔"]
};
Object.keys(NEW).forEach(function(k){
 if(!(k in KK.I18N.en))KK.I18N.en[k]=k;
 if(!(k in KK.I18N.roman))KK.I18N.roman[k]=NEW[k][0];
 if(!(k in KK.I18N.urdu))KK.I18N.urdu[k]=NEW[k][1];
});
})();

/* one-time pricing strings — parity en/roman/urdu */
(function(){var KK=(typeof window!=="undefined"?window:globalThis).KK;if(!KK||!KK.I18N)return;
var NEW={"Answers to customer questions": ["Customer sawalon ke jawab", "کسٹمر سوالات کے جواب"], "Are all plans one-time payments?": ["Kya sab plans one-time payments hain?", "کیا تمام پلانز ایک بار کی ادائیگی ہیں؟"], "Are hosting, AI API and WhatsApp costs included?": ["Kya hosting, AI API aur WhatsApp costs shamil hain?", "کیا ہوسٹنگ، AI API اور واٹس ایپ اخراجات شامل ہیں؟"], "Are third-party costs included?": ["Kya third-party costs shamil hain?", "کیا تھرڈ پارٹی اخراجات شامل ہیں؟"], "Clear scope, no surprises": ["Wazeh scope, koi surprise nahi", "واضح اسکوپ، کوئی حیرت نہیں"], "Compare all features": ["Tamam features compare karein", "تمام خصوصیات کا موازنہ کریں"], "Compare plans": ["Plans compare karein", "پلانز کا موازنہ کریں"], "Contact for Business": ["Business ke liye rabta karein", "بزنس کے لیے رابطہ کریں"], "Contact for Pro": ["Pro ke liye rabta karein", "پرو کے لیے رابطہ کریں"], "Contact for Starter": ["Starter ke liye rabta karein", "اسٹارٹر کے لیے رابطہ کریں"], "Credit reminders": ["Udhaar reminders", "ادھار یاد دہانیاں"], "Credit, payments, balance": ["Udhaar, payments, balance", "ادھار، ادائیگیاں، بقایا"], "Daily reports": ["Rozana reports", "روزانہ رپورٹس"], "Feature": ["Feature", "خصوصیت"], "Feature comparison": ["Features ka muwazna", "خصوصیات کا موازنہ"], "Features marked setup or integration required are configured with you after purchase and may need third-party accounts.": ["Setup ya integration required wale features kharidari ke baad aap ke saath configure kiye jate hain aur third-party accounts ki zaroorat ho sakti hai.", "سیٹ اپ یا انٹیگریشن درکار والی خصوصیات خریداری کے بعد آپ کے ساتھ کنفیگر کی جاتی ہیں اور تھرڈ پارٹی اکاؤنٹس درکار ہو سکتے ہیں۔"], "Five AI agents": ["Paanch AI agents", "پانچ AI ایجنٹس"], "For getting started": ["Shuruaat ke liye", "آغاز کے لیے"], "For growing businesses": ["Barhte hue businesses ke liye", "بڑھتے ہوئے کاروباروں کے لیے"], "For teams and multiple shops": ["Teams aur multiple shops ke liye", "ٹیموں اور متعدد دکانوں کے لیے"], "Hosting, AI API usage and WhatsApp integration or messaging costs, where applicable, are billed separately by the relevant providers.": ["Hosting, AI API usage aur WhatsApp integration ya messaging costs, jahan laagu hon, mutaliqa providers alag se bill karte hain.", "ہوسٹنگ، AI API استعمال اور واٹس ایپ انٹیگریشن یا میسجنگ اخراجات، جہاں لاگو ہوں، متعلقہ فراہم کنندگان الگ سے وصول کرتے ہیں۔"], "Includes the agreed Business setup and configuration. Support covers setup and purchased features; it is not unlimited ongoing service.": ["Mutafiq Business setup aur configuration shamil hai. Support setup aur khareede gaye features ke liye hai; ye unlimited ongoing service nahi hai.", "طے شدہ بزنس سیٹ اپ اور کنفیگریشن شامل ہے۔ سپورٹ سیٹ اپ اور خریدی گئی خصوصیات کے لیے ہے؛ یہ لامحدود جاری سروس نہیں ہے۔"], "Includes the agreed Pro setup and configuration. Support covers setup and purchased features; it is not unlimited ongoing service.": ["Mutafiq Pro setup aur configuration shamil hai. Support setup aur khareede gaye features ke liye hai; ye unlimited ongoing service nahi hai.", "طے شدہ پرو سیٹ اپ اور کنفیگریشن شامل ہے۔ سپورٹ سیٹ اپ اور خریدی گئی خصوصیات کے لیے ہے؛ یہ لامحدود جاری سروس نہیں ہے۔"], "Includes the agreed Starter setup for the current browser workspace. Your data stays in your browser.": ["Maujooda browser workspace ke liye mutafiq Starter setup shamil hai. Aap ka data aap ke browser mein rehta hai.", "موجودہ براؤزر ورک اسپیس کے لیے طے شدہ اسٹارٹر سیٹ اپ شامل ہے۔ آپ کا ڈیٹا آپ کے براؤزر میں رہتا ہے۔"], "Is support unlimited?": ["Kya support unlimited hai?", "کیا سپورٹ لامحدود ہے؟"], "Marketing drafts": ["Marketing drafts", "مارکیٹنگ مسودے"], "Message us for plan questions and quick support.": ["Plan sawalon aur fori support ke liye message karein.", "پلان سوالات اور فوری سپورٹ کے لیے پیغام بھیجیں۔"], "No. Hosting, AI API usage and WhatsApp integration or messaging costs, where applicable, are billed separately by the relevant providers.": ["Nahi. Hosting, AI API usage aur WhatsApp integration ya messaging costs, jahan laagu hon, mutaliqa providers alag se bill karte hain.", "نہیں۔ ہوسٹنگ، AI API استعمال اور واٹس ایپ انٹیگریشن یا میسجنگ اخراجات، جہاں لاگو ہوں، متعلقہ فراہم کنندگان الگ سے وصول کرتے ہیں۔"], "No. Support covers setup and purchased features. Major new features, additional integrations and ongoing managed services are quoted separately.": ["Nahi. Support setup aur khareede gaye features ke liye hai. Bare naye features, additional integrations aur ongoing managed services ki qeemat alag se di jati hai.", "نہیں۔ سپورٹ سیٹ اپ اور خریدی گئی خصوصیات کے لیے ہے۔ بڑی نئی خصوصیات، اضافی انٹیگریشنز اور جاری منظم خدمات کی قیمت الگ سے دی جاتی ہے۔"], "No. Where applicable, those third-party costs are billed separately by the relevant providers and confirmed before setup.": ["Nahi. Jahan laagu hon, ye third-party costs mutaliqa providers alag se bill karte hain aur setup se pehle confirm kiye jate hain.", "نہیں۔ جہاں لاگو ہوں، یہ تھرڈ پارٹی اخراجات متعلقہ فراہم کنندگان الگ سے وصول کرتے ہیں اور سیٹ اپ سے پہلے تصدیق کی جاتی ہے۔"], "One-time package": ["One-time package", "ایک بار کا پیکیج"], "One-time payment": ["One-time payment", "ایک بار کی ادائیگی"], "Orders and ledger": ["Orders aur khata", "آرڈرز اور کھاتہ"], "Orders and sales": ["Orders aur sales", "آرڈرز اور فروخت"], "Payment methods are confirmed in writing before purchase. Hosting, AI API usage and WhatsApp integration or messaging costs, where applicable, are billed separately by the relevant providers. Minor fixes to the purchased setup are included; major new features, additional integrations and ongoing managed services are quoted separately.": ["Payment methods kharidari se pehle tehreeri tor par confirm kiye jate hain. Hosting, AI API usage aur WhatsApp integration ya messaging costs, jahan laagu hon, mutaliqa providers alag se bill karte hain. Khareede gaye setup ki chhoti fixes shamil hain; bare naye features, additional integrations aur ongoing managed services ki qeemat alag se di jati hai.", "ادائیگی کے طریقے خریداری سے پہلے تحریری طور پر تصدیق کیے جاتے ہیں۔ ہوسٹنگ، AI API استعمال اور واٹس ایپ انٹیگریشن یا میسجنگ اخراجات، جہاں لاگو ہوں، متعلقہ فراہم کنندگان الگ سے وصول کرتے ہیں۔ خریدے گئے سیٹ اپ کی چھوٹی اصلاحات شامل ہیں؛ بڑی نئی خصوصیات، اضافی انٹیگریشنز اور جاری منظم خدمات کی قیمت الگ سے دی جاتی ہے۔"], "Payment methods are confirmed in writing before purchase. There is no online checkout on this page.": ["Payment methods kharidari se pehle tehreeri tor par confirm kiye jate hain. Is page par online checkout nahi hai.", "ادائیگی کے طریقے خریداری سے پہلے تحریری طور پر تصدیق کیے جاتے ہیں۔ اس صفحے پر آن لائن چیک آؤٹ نہیں ہے۔"], "Pricing & Payment": ["Pricing aur Payment", "قیمت اور ادائیگی"], "Questions & answers": ["Sawal jawab", "سوالات و جوابات"], "Questions, plan purchase, feedback or partnership — send a message. Payment methods are confirmed in writing before purchase.": ["Sawal, plan kharidari, feedback ya partnership — message bhejein. Payment methods kharidari se pehle tehreeri tor par confirm kiye jate hain.", "سوالات، پلان خریداری، رائے یا شراکت — پیغام بھیجیں۔ ادائیگی کے طریقے خریداری سے پہلے تحریری طور پر تصدیق کیے جاتے ہیں۔"], "Recommended": ["Recommended", "تجویز کردہ"], "Reports and insights": ["Reports aur insights", "رپورٹس اور بصیرت"], "Setup / integration required": ["Setup / integration required", "سیٹ اپ / انٹیگریشن درکار"], "Simple one-time pricing": ["Saada one-time pricing", "سادہ ایک بار کی قیمت"], "Choose Starter, Pro or Business as a one-time package with clear setup scope and support limits.": ["Starter, Pro ya Business one-time package chunein, wazeh setup scope aur support limits ke saath.", "اسٹارٹر، پرو یا بزنس ایک بار کا پیکیج منتخب کریں، واضح سیٹ اپ اسکوپ اور سپورٹ حدود کے ساتھ۔"], "Starter, Pro and Business are one-time package prices for the agreed setup and configuration, confirmed in writing before purchase.": ["Starter, Pro aur Business mutafiq setup aur configuration ke one-time package prices hain, kharidari se pehle tehreeri tor par confirm kiye jate hain.", "اسٹارٹر، پرو اور بزنس طے شدہ سیٹ اپ اور کنفیگریشن کی ایک بار کی پیکیج قیمتیں ہیں، خریداری سے پہلے تحریری طور پر تصدیق کی جاتی ہیں۔"], "Support and updates": ["Support aur updates", "سپورٹ اور اپ ڈیٹس"], "Support covers setup and the features you purchased. Minor fixes to that setup are included; major new features and ongoing managed services are quoted separately.": ["Support setup aur khareede gaye features ke liye hai. Us setup ki chhoti fixes shamil hain; bare naye features aur ongoing managed services ki qeemat alag se di jati hai.", "سپورٹ سیٹ اپ اور خریدی گئی خصوصیات کے لیے ہے۔ اس سیٹ اپ کی چھوٹی اصلاحات شامل ہیں؛ بڑی نئی خصوصیات اور جاری منظم خدمات کی قیمت الگ سے دی جاتی ہے۔"], "Tell us about your business and we will recommend the smallest plan that does the job.": ["Apne business ke baare mein batayein, hum sab se chhota munasib plan recommend karenge.", "اپنے کاروبار کے بارے میں بتائیں، ہم سب سے چھوٹا مناسب پلان تجویز کریں گے۔"], "Third-party costs": ["Third-party costs", "تھرڈ پارٹی اخراجات"], "Voice & Language": ["Awaaz aur Zaban", "آواز اور زبان"], "What does setup or integration required mean?": ["Setup ya integration required ka kya matlab hai?", "سیٹ اپ یا انٹیگریشن درکار کا کیا مطلب ہے؟"], "What is included": ["Kya shamil hai", "کیا شامل ہے"], "WhatsApp automation, multi-shop dashboard, team access and custom agent setup need configuration and may require third-party accounts, hosting or API access.": ["WhatsApp automation, multi-shop dashboard, team access aur custom agent setup ko configuration chahiye aur third-party accounts, hosting ya API access ki zaroorat ho sakti hai.", "واٹس ایپ آٹومیشن، ملٹی شاپ ڈیش بورڈ، ٹیم رسائی اور کسٹم ایجنٹ سیٹ اپ کو کنفیگریشن درکار ہے اور تھرڈ پارٹی اکاؤنٹس، ہوسٹنگ یا API رسائی درکار ہو سکتی ہے۔"], "Which plan should I choose?": ["Mujhe konsa plan chunna chahiye?", "مجھے کون سا پلان منتخب کرنا چاہیے؟"], "Starter covers the core workspace. Pro adds credit reminders, WhatsApp automation setup and weekly insights. Business adds multi-shop, team access and custom agent setup.": ["Starter core workspace cover karta hai. Pro mein credit reminders, WhatsApp automation setup aur weekly insights shamil hain. Business mein multi-shop, team access aur custom agent setup shamil hai.", "اسٹارٹر بنیادی ورک اسپیس شامل کرتا ہے۔ پرو میں ادھار یاد دہانیاں، واٹس ایپ آٹومیشن سیٹ اپ اور ہفتہ وار بصیرت شامل ہے۔ بزنس میں ملٹی شاپ، ٹیم رسائی اور کسٹم ایجنٹ سیٹ اپ شامل ہے۔"], "Yes. Starter is $49 one-time, Pro is $149 one-time and Business is $399 one-time for the agreed package scope. Payment methods are confirmed in writing before purchase.": ["Ji haan. Starter $49 one-time, Pro $149 one-time aur Business $399 one-time hai mutafiq package scope ke liye. Payment methods kharidari se pehle tehreeri tor par confirm kiye jate hain.", "جی ہاں۔ اسٹارٹر $49 ایک بار، پرو $149 ایک بار اور بزنس $399 ایک بار ہے طے شدہ پیکیج اسکوپ کے لیے۔ ادائیگی کے طریقے خریداری سے پہلے تحریری طور پر تصدیق کیے جاتے ہیں۔"], "Everything in Starter": ["Starter ki tamam features", "اسٹارٹر کی تمام خصوصیات"], "View Pricing": ["Pricing dekhein", "قیمتیں دیکھیں"], "Choose a one-time plan and give your first agent a real task.": ["One-time plan chunein aur apne pehle agent ko asal task dein.", "ایک بار کا پلان منتخب کریں اور اپنے پہلے ایجنٹ کو اصل کام دیں۔"], "Starter": ["Starter", "اسٹارٹر"]};
Object.keys(NEW).forEach(function(k){KK.I18N.en[k]=k;KK.I18N.roman[k]=NEW[k][0];KK.I18N.urdu[k]=NEW[k][1];});
})();

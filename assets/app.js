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
    week.push({day:d.toLocaleDateString("en",{weekday:"short"}),total:sum});}
  return {salesToday:salesToday,ordersToday:ordersToday,pending:pending,customers:s.customers.length,week:week,totalOrders:s.orders.length};
}
function topProduct(s){var m={}; s.orders.forEach(function(o){m[o.item]=(m[o.item]||0)+o.qty;}); var best=null; for(var k in m) if(!best||m[k]>m[best]) best=k; return best?{item:best,qty:m[best]}:null;}
function bestCustomer(s){var m={}; s.orders.forEach(function(o){m[o.customer]=(m[o.customer]||0)+o.total;}); var best=null; for(var k in m) if(!best||m[k]>m[best]) best=k; return best?{name:best,total:m[best]}:null;}
function reportText(s,period){
  var st=stats(s), tp=topProduct(s), bc=bestCustomer(s);
  var lines=["Crewly "+(period||"Daily")+" Report — "+s.business,"Date: "+todayKey(),"",
  "Sales today: "+money(st.salesToday)+" ("+st.ordersToday+" orders)",
  "Total orders: "+st.totalOrders,"Customers: "+st.customers,
  "Pending udhaar recovery: "+money(st.pending),
  "Top product: "+(tp?tp.item+" ("+tp.qty+" sold)":"—"),
  "Best customer: "+(bc?bc.name+" ("+money(bc.total)+")":"—"),"",
  st.pending>0?"Action: Send udhaar reminders to recover "+money(st.pending)+".":"Action: Khata is clear. Focus on new sales today."];
  return lines.join("\n");
}
function generatePost(product,offer,tone,lang,business){
  product=product||"our special product"; offer=offer||"special offer"; business=business||"My Business";
  var tags="#"+business.replace(/[^A-Za-z0-9]/g,"")+" #Pakistan #SmallBusiness #ShopLocal";
  if(lang==="urdu") return "🔥 "+offer+"!\n\n"+product+" ab "+business+" par dastiyab hai. Aaj hi order karein, quality ki guarantee!\n\n📲 WhatsApp par order karein\n"+tags;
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
    var post=generatePost(cap(prod),"Special Offer","friendly",/english/.test(low)?"english":"roman",s.business);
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
var I18N={"en": {"Home": "Home", "Dashboard": "Dashboard", "Agents": "Agents", "Workflows": "Workflows", "Customers": "Customers", "Marketing": "Marketing", "Reports": "Reports", "Your AI team at work": "Your AI team at work", "Ek dukaan.": "One shop.", "Paanch AI agents.": "Five AI agents.", "Kaam khud hota rahe.": "Work keeps happening itself.", "Meet Your Agents →": "Meet Your Agents →", "Open Dashboard": "Open Dashboard", "AI agents": "AI agents", "Kaam ready": "Work ready", "Languages: Roman Urdu + English": "Languages: Roman Urdu + English", "Staff salary": "Staff salary", "The Team": "The Team", "Your 5 AI employees": "Your 5 AI employees", "Agents collaborate": "Agents collaborate", "See Workflows": "See Workflows", "Problem": "Problem", "Chhoti dukaan, bare kaam": "Small shop, big work", "1. Task do": "1. Give a task", "2. Agent kaam kare": "2. Agent does the work", "3. Business chale": "3. Business runs", "Plans": "Plans", "Simple pricing": "Simple pricing", "Most Popular": "Most Popular", "Free": "Free", "Start Free": "Start Free", "Try Agents": "Try Agents", "See Reports": "See Reports", "FAQ": "FAQ", "Sawal jawab": "Questions & answers", "Command Center": "Command Center", "Business Dashboard": "Business Dashboard", "Business name": "Business name", "Save": "Save", "Last 7 days sales": "Last 7 days sales", "Quick actions": "Quick actions", "Agent activity": "Agent activity", "AI Team": "AI Team", "Your 5 agents": "Your 5 agents", "Run Task": "Run Task", "Automation": "Automation", "Execution log": "Execution log", "CRM": "CRM", "Add customer": "Add customer", "All customers": "All customers", "Name": "Name", "Phone": "Phone", "Balance": "Balance", "Orders": "Orders", "Action": "Action", "Add": "Add", "Marketing Agent": "Marketing Agent", "Content Generator": "Content Generator", "Product / service": "Product / service", "Offer": "Offer", "Tone": "Tone", "Language": "Language", "Generate Post": "Generate Post", "Your post": "Your post", "Copy Post": "Copy Post", "Saved posts": "Saved posts", "Manager Agent": "Manager Agent", "Reports & Insights": "Reports & Insights", "Daily": "Daily", "Weekly": "Weekly", "Generate Report": "Generate Report", "Copy": "Copy", "Download": "Download", "Sales Agent": "Sales Agent", "Khata Agent": "Khata Agent", "Support Agent": "Support Agent", "Friendly": "Friendly", "Premium": "Premium", "Funny": "Funny", "English": "English", "Roman Urdu": "Roman Urdu", "Built by": "Built by", "Your AI team at work.": "Your AI team at work.", "Sales today": "Sales today", "Orders today": "Orders today", "Pending udhaar": "Pending udhaar", "Send": "Send", "Try example": "Try example", "▶ Run Now": "▶ Run Now", "Best customer": "Best customer", "Top product": "Top product", "Pending recovery": "Pending recovery", "Total orders": "Total orders", "No customers yet": "No customers yet", "No posts yet": "No posts yet", "No agent activity yet": "No agent activity yet", "Orders aur sales": "Orders and sales", "Udhaar, payment, balance": "Udhaar, payments, balance", "Posts aur offers": "Posts and offers", "Customer sawalon ke jawab": "Answers to customer questions", "Report aur insights": "Reports and insights", "Crewly gives your shop a full AI team — Sales, Khata, Marketing, Support and Manager agents working together in Roman Urdu and English. No English software. No typing menus. Just give the task.": "Crewly gives your shop a full AI team — Sales, Khata, Marketing, Support and Manager agents working together in Roman Urdu and English. No English software. No typing menus. Just give the task.", "Har agent ka apna kaam, lekin sab ek hi business data par kaam karte hain — order Sales likhe, Khata update ho, Manager report de.": "Each agent has its own job, but all work on the same business data — Sales writes the order, Khata updates, Manager reports.", "Aaj ka business ek nazar mein — sales, orders, pending udhaar aur agent activity.": "Today's business at a glance — sales, orders, pending udhaar and agent activity.", "Agent ko task dein Roman Urdu ya English mein. Har agent real action leta hai aur data save karta hai.": "Give an agent a task in Roman Urdu or English. Every agent takes real action and saves data.", "Automatic kaam set karein. Run Now se workflow abhi chala kar log dekhein.": "Set up automatic work. Use Run Now to execute a workflow and see the log.", "Customers, balances aur orders — sab ek jagah.": "Customers, balances and orders — all in one place.", "Product aur offer dein, ready-to-post WhatsApp / Facebook post mil jayega.": "Give a product and offer, get a ready-to-post WhatsApp / Facebook post.", "Real business data se daily aur weekly report — copy ya download karein.": "Daily and weekly reports from real business data — copy or download.", "Customer name": "Customer name", "Search customer...": "Search customer..."}, "roman": {"Home": "Home", "Dashboard": "Dashboard", "Agents": "Agents", "Workflows": "Workflows", "Customers": "Customers", "Marketing": "Marketing", "Reports": "Reports", "Your AI team at work": "Aap ki AI team kaam par", "Ek dukaan.": "Ek dukaan.", "Paanch AI agents.": "Paanch AI agents.", "Kaam khud hota rahe.": "Kaam khud hota rahe.", "Meet Your Agents →": "Apne Agents se Milein →", "Open Dashboard": "Dashboard Kholein", "AI agents": "AI agents", "Kaam ready": "Kaam ready", "Languages: Roman Urdu + English": "Zubaanein: Roman Urdu + English", "Staff salary": "Staff salary", "The Team": "Team", "Your 5 AI employees": "Aap ke 5 AI employees", "Agents collaborate": "Agents mil kar kaam karte hain", "See Workflows": "Workflows Dekhein", "Problem": "Masla", "Chhoti dukaan, bare kaam": "Chhoti dukaan, bare kaam", "1. Task do": "1. Task do", "2. Agent kaam kare": "2. Agent kaam kare", "3. Business chale": "3. Business chale", "Plans": "Plans", "Simple pricing": "Asaan qeematein", "Most Popular": "Sab se mashhoor", "Free": "Muft", "Start Free": "Muft Shuru Karein", "Try Agents": "Agents Try Karein", "See Reports": "Reports Dekhein", "FAQ": "Aksar Sawal", "Sawal jawab": "Sawal jawab", "Command Center": "Command Center", "Business Dashboard": "Business Dashboard", "Business name": "Business ka naam", "Save": "Save Karein", "Last 7 days sales": "Pichhle 7 din ki sales", "Quick actions": "Fori actions", "Agent activity": "Agent activity", "AI Team": "AI Team", "Your 5 agents": "Aap ke 5 agents", "Run Task": "Task Chalayein", "Automation": "Automation", "Execution log": "Execution log", "CRM": "CRM", "Add customer": "Customer add karein", "All customers": "Sab customers", "Name": "Naam", "Phone": "Phone", "Balance": "Balance", "Orders": "Orders", "Action": "Action", "Add": "Add Karein", "Marketing Agent": "Marketing Agent", "Content Generator": "Content Generator", "Product / service": "Product / service", "Offer": "Offer", "Tone": "Andaaz", "Language": "Zubaan", "Generate Post": "Post Banayein", "Your post": "Aap ki post", "Copy Post": "Post Copy Karein", "Saved posts": "Save shuda posts", "Manager Agent": "Manager Agent", "Reports & Insights": "Reports aur Insights", "Daily": "Rozana", "Weekly": "Hafta waar", "Generate Report": "Report Banayein", "Copy": "Copy Karein", "Download": "Download Karein", "Sales Agent": "Sales Agent", "Khata Agent": "Khata Agent", "Support Agent": "Support Agent", "Friendly": "Dostana", "Premium": "Premium", "Funny": "Mazahiya", "English": "English", "Roman Urdu": "Roman Urdu", "Built by": "Banaya gaya", "Your AI team at work.": "Aap ki AI team kaam par.", "Sales today": "Aaj ki sales", "Orders today": "Aaj ke orders", "Pending udhaar": "Pending udhaar", "Send": "Bhejein", "Try example": "Example try karein", "▶ Run Now": "▶ Abhi Chalayein", "Best customer": "Behtreen customer", "Top product": "Top product", "Pending recovery": "Pending recovery", "Total orders": "Total orders", "No customers yet": "Abhi koi customer nahi", "No posts yet": "Abhi koi post nahi", "No agent activity yet": "Abhi koi agent activity nahi", "Orders aur sales": "Orders aur sales", "Udhaar, payment, balance": "Udhaar, payment, balance", "Posts aur offers": "Posts aur offers", "Customer sawalon ke jawab": "Customer sawalon ke jawab", "Report aur insights": "Report aur insights", "Crewly gives your shop a full AI team — Sales, Khata, Marketing, Support and Manager agents working together in Roman Urdu and English. No English software. No typing menus. Just give the task.": "Crewly aap ki dukaan ko poori AI team deta hai — Sales, Khata, Marketing, Support aur Manager agents Roman Urdu aur English mein mil kar kaam karte hain. Bas task dein.", "Har agent ka apna kaam, lekin sab ek hi business data par kaam karte hain — order Sales likhe, Khata update ho, Manager report de.": "Har agent ka apna kaam, lekin sab ek hi business data par kaam karte hain — order Sales likhe, Khata update ho, Manager report de.", "Aaj ka business ek nazar mein — sales, orders, pending udhaar aur agent activity.": "Aaj ka business ek nazar mein — sales, orders, pending udhaar aur agent activity.", "Agent ko task dein Roman Urdu ya English mein. Har agent real action leta hai aur data save karta hai.": "Agent ko task dein Roman Urdu ya English mein. Har agent real action leta hai aur data save karta hai.", "Automatic kaam set karein. Run Now se workflow abhi chala kar log dekhein.": "Automatic kaam set karein. Run Now se workflow abhi chala kar log dekhein.", "Customers, balances aur orders — sab ek jagah.": "Customers, balances aur orders — sab ek jagah.", "Product aur offer dein, ready-to-post WhatsApp / Facebook post mil jayega.": "Product aur offer dein, ready-to-post WhatsApp / Facebook post mil jayega.", "Real business data se daily aur weekly report — copy ya download karein.": "Real business data se daily aur weekly report — copy ya download karein.", "Customer name": "Customer ka naam", "Search customer...": "Customer search karein..."}, "urdu": {"Home": "ہوم", "Dashboard": "ڈیش بورڈ", "Agents": "ایجنٹس", "Workflows": "ورک فلو", "Customers": "کسٹمرز", "Marketing": "مارکیٹنگ", "Reports": "رپورٹس", "Your AI team at work": "آپ کی AI ٹیم کام پر", "Ek dukaan.": "ایک دکان۔", "Paanch AI agents.": "پانچ AI ایجنٹس۔", "Kaam khud hota rahe.": "کام خود ہوتا رہے۔", "Meet Your Agents →": "اپنے ایجنٹس سے ملیں ←", "Open Dashboard": "ڈیش بورڈ کھولیں", "AI agents": "AI ایجنٹس", "Kaam ready": "کام تیار", "Languages: Roman Urdu + English": "زبانیں: رومن اردو + انگریزی", "Staff salary": "عملے کی تنخواہ", "The Team": "ٹیم", "Your 5 AI employees": "آپ کے 5 AI ملازمین", "Agents collaborate": "ایجنٹس مل کر کام کرتے ہیں", "See Workflows": "ورک فلو دیکھیں", "Problem": "مسئلہ", "Chhoti dukaan, bare kaam": "چھوٹی دکان، بڑے کام", "1. Task do": "1۔ کام دیں", "2. Agent kaam kare": "2۔ ایجنٹ کام کرے", "3. Business chale": "3۔ کاروبار چلے", "Plans": "پلانز", "Simple pricing": "آسان قیمتیں", "Most Popular": "سب سے مقبول", "Free": "مفت", "Start Free": "مفت شروع کریں", "Try Agents": "ایجنٹس آزمائیں", "See Reports": "رپورٹس دیکھیں", "FAQ": "عام سوالات", "Sawal jawab": "سوال جواب", "Command Center": "کمانڈ سینٹر", "Business Dashboard": "کاروباری ڈیش بورڈ", "Business name": "کاروبار کا نام", "Save": "محفوظ کریں", "Last 7 days sales": "پچھلے 7 دن کی فروخت", "Quick actions": "فوری اقدامات", "Agent activity": "ایجنٹ سرگرمی", "AI Team": "AI ٹیم", "Your 5 agents": "آپ کے 5 ایجنٹس", "Run Task": "کام چلائیں", "Automation": "خودکاری", "Execution log": "عمل درآمد لاگ", "CRM": "کسٹمر مینجمنٹ", "Add customer": "کسٹمر شامل کریں", "All customers": "تمام کسٹمرز", "Name": "نام", "Phone": "فون", "Balance": "بقایا", "Orders": "آرڈرز", "Action": "عمل", "Add": "شامل کریں", "Marketing Agent": "مارکیٹنگ ایجنٹ", "Content Generator": "مواد بنانے والا", "Product / service": "پروڈکٹ / سروس", "Offer": "آفر", "Tone": "انداز", "Language": "زبان", "Generate Post": "پوسٹ بنائیں", "Your post": "آپ کی پوسٹ", "Copy Post": "پوسٹ کاپی کریں", "Saved posts": "محفوظ پوسٹس", "Manager Agent": "مینیجر ایجنٹ", "Reports & Insights": "رپورٹس اور بصیرت", "Daily": "روزانہ", "Weekly": "ہفتہ وار", "Generate Report": "رپورٹ بنائیں", "Copy": "کاپی کریں", "Download": "ڈاؤن لوڈ کریں", "Sales Agent": "سیلز ایجنٹ", "Khata Agent": "کھاتہ ایجنٹ", "Support Agent": "سپورٹ ایجنٹ", "Friendly": "دوستانہ", "Premium": "پریمیم", "Funny": "مزاحیہ", "English": "انگریزی", "Roman Urdu": "رومن اردو", "Built by": "بنایا گیا", "Your AI team at work.": "آپ کی AI ٹیم کام پر۔", "Sales today": "آج کی فروخت", "Orders today": "آج کے آرڈرز", "Pending udhaar": "بقایا ادھار", "Send": "بھیجیں", "Try example": "مثال آزمائیں", "▶ Run Now": "▶ ابھی چلائیں", "Best customer": "بہترین کسٹمر", "Top product": "سب سے زیادہ بکنے والی چیز", "Pending recovery": "بقایا وصولی", "Total orders": "کل آرڈرز", "No customers yet": "ابھی کوئی کسٹمر نہیں", "No posts yet": "ابھی کوئی پوسٹ نہیں", "No agent activity yet": "ابھی کوئی ایجنٹ سرگرمی نہیں", "Orders aur sales": "آرڈرز اور فروخت", "Udhaar, payment, balance": "ادھار، ادائیگی، بقایا", "Posts aur offers": "پوسٹس اور آفرز", "Customer sawalon ke jawab": "کسٹمر کے سوالات کے جواب", "Report aur insights": "رپورٹ اور بصیرت", "Crewly gives your shop a full AI team — Sales, Khata, Marketing, Support and Manager agents working together in Roman Urdu and English. No English software. No typing menus. Just give the task.": "Crewly آپ کی دکان کو مکمل AI ٹیم دیتا ہے — سیلز، کھاتہ، مارکیٹنگ، سپورٹ اور مینیجر ایجنٹس رومن اردو اور انگریزی میں مل کر کام کرتے ہیں۔ بس کام دیں۔", "Har agent ka apna kaam, lekin sab ek hi business data par kaam karte hain — order Sales likhe, Khata update ho, Manager report de.": "ہر ایجنٹ کا اپنا کام ہے، لیکن سب ایک ہی کاروباری ڈیٹا پر کام کرتے ہیں۔", "Aaj ka business ek nazar mein — sales, orders, pending udhaar aur agent activity.": "آج کا کاروبار ایک نظر میں — فروخت، آرڈرز، بقایا ادھار اور ایجنٹ سرگرمی۔", "Agent ko task dein Roman Urdu ya English mein. Har agent real action leta hai aur data save karta hai.": "ایجنٹ کو رومن اردو یا انگریزی میں کام دیں۔ ہر ایجنٹ حقیقی عمل کرتا ہے اور ڈیٹا محفوظ کرتا ہے۔", "Automatic kaam set karein. Run Now se workflow abhi chala kar log dekhein.": "خودکار کام سیٹ کریں۔ ابھی چلائیں سے ورک فلو چلا کر لاگ دیکھیں۔", "Customers, balances aur orders — sab ek jagah.": "کسٹمرز، بقایا اور آرڈرز — سب ایک جگہ۔", "Product aur offer dein, ready-to-post WhatsApp / Facebook post mil jayega.": "پروڈکٹ اور آفر دیں، تیار واٹس ایپ / فیس بک پوسٹ مل جائے گی۔", "Real business data se daily aur weekly report — copy ya download karein.": "حقیقی کاروباری ڈیٹا سے روزانہ اور ہفتہ وار رپورٹ — کاپی یا ڈاؤن لوڈ کریں۔", "Customer name": "کسٹمر کا نام", "Search customer...": "کسٹمر تلاش کریں..."}};
var LANG_KEY="kaamkar_lang";
function getLang(){try{return localStorage.getItem(LANG_KEY)||"roman";}catch(e){return "roman";}}
var originals=new WeakMap();
function translateNode(node,lang){
  var orig=originals.get(node);
  if(orig===undefined){orig=node.nodeValue;originals.set(node,orig);}
  var key=orig.trim(); if(!key) return;
  var dict=I18N[lang]||{};
  if(dict[key]) node.nodeValue=orig.replace(key,dict[key]);
  else if(lang==="roman"||lang==="en") node.nodeValue=orig;
}
function apply(lang){
  lang=lang||getLang();
  document.documentElement.lang=lang==="urdu"?"ur":lang==="roman"?"ur-Latn":"en";
  document.documentElement.dir=lang==="urdu"?"rtl":"ltr";
  var walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
  var nodes=[]; while(walker.nextNode()) nodes.push(walker.currentNode);
  nodes.forEach(function(n){if(n.parentElement&&!/SCRIPT|STYLE/.test(n.parentElement.tagName))translateNode(n,lang);});
  document.querySelectorAll("[placeholder]").forEach(function(el){
    if(!el.dataset.i18nPh) el.dataset.i18nPh=el.getAttribute("placeholder");
    var d=I18N[lang]||{}; el.setAttribute("placeholder",d[el.dataset.i18nPh]||el.dataset.i18nPh);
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
var PHRASES={
 en:[["Udhaar likh diya.","Udhaar recorded."],["ka total balance","'s total balance is"],["Payment likh di.","Payment recorded."],["ka baaki balance","'s remaining balance is"],["Order confirm!","Order confirmed!"],["Aaj ki sale","Today's sales are"],["hai,","from"],["orders se.","orders."],["abhi khata mein nahi hai. Pehle udhaar likhein:","is not in the khata yet. First add udhaar:"],["Ye agent paused hai. Pehle agent ko Active karein.","This agent is paused. Activate it first."]],
 urdu:[["Udhaar likh diya.","ادھار لکھ دیا۔"],["ka total balance","کا کل بقایا"],["Payment likh di.","ادائیگی لکھ دی۔"],["ka baaki balance","کا باقی بقایا"],["Order confirm!","آرڈر کنفرم!"],["Aaj ki sale","آج کی فروخت"],["orders se.","آرڈرز سے۔"],["Ye agent paused hai. Pehle agent ko Active karein.","یہ ایجنٹ رکا ہوا ہے۔ پہلے اسے فعال کریں۔"]]
};
KK.agentTask=function(s,agent,text){
  var r=_origTask(s,agent,text); var lang=s.lang||getLang();
  if(PHRASES[lang]&&r&&r.reply){PHRASES[lang].forEach(function(p){r.reply=r.reply.split(p[0]).join(p[1]);});}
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

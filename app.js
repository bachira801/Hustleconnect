// HustleConnect v1 — Supabase-backed starter.
// Configure SUPABASE_URL and SUPABASE_ANON_KEY in this file after creating your project.
// Never put a Supabase service_role key in browser code.
const SUPABASE_URL = "YOUR_SUPABASE_PROJECT_URL";
const SUPABASE_ANON_KEY = "YOUR_SUPABASE_ANON_PUBLIC_KEY";
const configured = SUPABASE_URL.startsWith("https://") && !SUPABASE_URL.includes("YOUR_") && !SUPABASE_ANON_KEY.includes("YOUR_");
const client = configured && window.supabase ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY) : null;
const $ = (id) => document.getElementById(id);
let currentUser = null, currentProfile = null;

const CATEGORIES = [
  ["Graphic Design","🎨","Logos, brand identity, posters and social media designs"],
  ["Writing & Translation","✍️","Articles, CVs, proofreading and translation"],
  ["Video & Animation","🎬","TikTok edits, YouTube videos and animation"],
  ["Programming & Technology","💻","Websites, apps, software and technical support"],
  ["Digital Marketing","📈","Social media, SEO and online campaigns"],
  ["Virtual Assistance","🧑‍💼","Admin support, research and data entry"],
  ["Photography","📷","Portraits, products and event photography"],
  ["Business & Education","🎓","Tutoring, bookkeeping and business support"]
];
function setupCategories(){
  $("categoryDirectory").innerHTML = CATEGORIES.map(([name,icon,desc]) =>
    `<div class="category-tile"><strong>${icon} ${escapeHtml(name)}</strong><span>${escapeHtml(desc)}</span></div>`
  ).join("");
  $("jobCategory").innerHTML = CATEGORIES.map(([name]) =>
    `<option value="${escapeHtml(name)}">${escapeHtml(name)}</option>`
  ).join("");
  $("profileCategories").innerHTML = CATEGORIES.map(([name,icon]) =>
    `<label class="check-option"><input type="checkbox" value="${escapeHtml(name)}"><span>${icon} ${escapeHtml(name)}</span></label>`
  ).join("");
}


function message(id, text, type="notice") {
  const el = $(id); el.className = `notice ${type}`; el.textContent = text; el.classList.remove("hidden");
}
function clearMessage(id){const el=$(id);el.textContent="";el.className="hidden";}
function money(amount,currency){try{return new Intl.NumberFormat(undefined,{style:"currency",currency}).format(amount)}catch{return `${currency} ${amount}`}}
function showAuth(){
  $("authView").classList.remove("hidden");$("appView").classList.add("hidden");$("nav").classList.add("hidden");
}
function showApp(){
  $("authView").classList.add("hidden");$("appView").classList.remove("hidden");$("nav").classList.remove("hidden");
  $("welcomeTitle").textContent=`Welcome, ${currentProfile?.full_name || currentUser?.email || "HustleConnect member"}`;
  $("profileName").value=currentProfile?.full_name||"";
  $("profileUsername").value=currentProfile?.username||"";
  $("profileCountry").value=currentProfile?.country||"Kenya";
  $("profileRole").value=currentProfile?.role||"both";
  $("profileSkills").value=currentProfile?.skills||"";
  $("profileBio").value=currentProfile?.bio||"";
  go("home"); loadJobs();
}
function go(page){
  document.querySelectorAll("[data-page]").forEach(b=>b.classList.toggle("active",b.dataset.page===page));
  ["home","jobs","post","profile"].forEach(p=>$(`page-${p}`).classList.toggle("hidden",p!==page));
  if(page==="jobs") loadJobs();
}
async function loadProfile(){
  const {data,error}=await client.from("profiles").select("*").eq("id",currentUser.id).maybeSingle();
  if(error) throw error;
  if(!data){
    const meta=currentUser.user_metadata||{};
    const {data:created,error:createError}=await client.from("profiles").insert({
      id:currentUser.id,full_name:meta.full_name||"",country:meta.country||"Kenya",role:meta.role||"both"
    }).select().single();
    if(createError) throw createError;
    currentProfile=created;
  } else currentProfile=data;
}
async function loadJobs(){
  const target=$("jobList"), home=$("homeJobs");
  if(!client){target.innerHTML='<div class="empty">Connect Supabase to load shared jobs.</div>';home.innerHTML='<p class="muted">Connect the database to see live jobs.</p>';return;}
  const {data,error}=await client.from("jobs").select("id,title,description,category,budget,currency,country,created_at,customer_id").eq("status","open").order("created_at",{ascending:false}).limit(50);
  if(error){target.textContent=error.message;return;}
  const render=(job,includeApply=true)=>`<article class="job"><div class="jobtop"><div><h3>${escapeHtml(job.title)}</h3><div class="small muted">${escapeHtml(job.category)} · ${escapeHtml(job.country)}</div></div><div class="price">${money(job.budget,job.currency)}</div></div><p>${escapeHtml(job.description.slice(0,320))}${job.description.length>320?"…":""}</p><div class="actions"><span class="pill">Open</span>${includeApply && job.customer_id!==currentUser.id?`<button class="secondary" data-apply="${job.id}">Send proposal</button>`:""}</div></article>`;
  target.innerHTML=data.length?data.map(j=>render(j)).join(""):'<div class="empty">No open jobs yet. Check back soon or post the first job.</div>';
  home.innerHTML=data.length?data.slice(0,3).map(j=>render(j,false)).join(""):'<p class="muted">No jobs have been posted yet.</p>';
  document.querySelectorAll("[data-apply]").forEach(b=>b.addEventListener("click",()=>applyToJob(b.dataset.apply)));
}
function escapeHtml(s=""){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
async function applyToJob(jobId){
  const proposal=prompt("Write a short proposal explaining how you would do this job:");
  if(!proposal)return;
  const amount=prompt("What is your proposed price? Enter a number:");
  if(!amount || !Number.isFinite(Number(amount)) || Number(amount)<=0){message("appMessage","Please enter a valid proposed price.","error");return;}
  const {error}=await client.from("proposals").insert({job_id:jobId,freelancer_id:currentUser.id,message:proposal,price:Number(amount)});
  if(error) message("appMessage",error.message,"error"); else message("appMessage","Proposal sent. The customer can review it in a future proposals dashboard.","success");
}
async function init(){
  setupCategories();
  if(!configured){$("setupNotice").classList.remove("hidden");return;}
  $("setupNotice").classList.add("hidden");
  const {data:{session}}=await client.auth.getSession();
  if(session){currentUser=session.user;try{await loadProfile();showApp()}catch(e){message("appMessage",e.message,"error")}}
  client.auth.onAuthStateChange(async(_event,session)=>{
    currentUser=session?.user||null;
    if(currentUser){try{await loadProfile();showApp()}catch(e){message("appMessage",e.message,"error")}}else showAuth();
  });
}
$("signupForm").addEventListener("submit",async e=>{
  e.preventDefault();clearMessage("authMessage");
  if(!client){message("authMessage","Supabase is not connected yet. Follow README.md to connect the database.","error");return;}
  const full_name=$("signupName").value.trim(),email=$("signupEmail").value.trim(),password=$("signupPassword").value,country=$("signupCountry").value,role=$("signupRole").value;
  const {data,error}=await client.auth.signUp({email,password,options:{data:{full_name,country,role}}});
  if(error){message("authMessage",error.message,"error");return;}
  if(data.session){currentUser=data.user;try{await loadProfile();showApp()}catch(err){message("authMessage",err.message,"error")}}
  else message("authMessage","Account created. Check your email for the confirmation link, then log in.","success");
});
$("loginForm").addEventListener("submit",async e=>{
  e.preventDefault();clearMessage("authMessage");if(!client){message("authMessage","Connect Supabase first using README.md.","error");return;}
  const {error}=await client.auth.signInWithPassword({email:$("loginEmail").value.trim(),password:$("loginPassword").value});
  if(error)message("authMessage",error.message,"error");
});
$("logoutBtn").addEventListener("click",async()=>{if(client)await client.auth.signOut();});
document.querySelectorAll("[data-page]").forEach(b=>b.addEventListener("click",()=>go(b.dataset.page)));
document.querySelectorAll("[data-go]").forEach(b=>b.addEventListener("click",()=>go(b.dataset.go)));
$("profileForm").addEventListener("submit",async e=>{
  e.preventDefault();const payload={id:currentUser.id,full_name:$("profileName").value.trim(),username:$("profileUsername").value.trim()||null,country:$("profileCountry").value,role:$("profileRole").value,skills:$("profileSkills").value.trim(),bio:$("profileBio").value.trim(),updated_at:new Date().toISOString()};
  const {data,error}=await client.from("profiles").upsert(payload).select().single();
  if(error)message("appMessage",error.message,"error");else{currentProfile=data;$("welcomeTitle").textContent=`Welcome, ${data.full_name}`;message("appMessage","Profile saved.","success");}
});
$("jobForm").addEventListener("submit",async e=>{
  e.preventDefault();const payload={customer_id:currentUser.id,title:$("jobTitle").value.trim(),category:$("jobCategory").value,description:$("jobDescription").value.trim(),budget:Number($("jobBudget").value),currency:$("jobCurrency").value,country:$("jobCountry").value,status:"open"};
  const {error}=await client.from("jobs").insert(payload);
  if(error)message("appMessage",error.message,"error");else{e.target.reset();message("appMessage","Your job has been published.","success");go("jobs");}
});
$("jobSearch").addEventListener("input",async()=>{
  const q=$("jobSearch").value.toLowerCase();const {data}=await client.from("jobs").select("id,title,description,category,budget,currency,country,created_at,customer_id").eq("status","open").order("created_at",{ascending:false}).limit(100);
  if(!data)return;const filtered=data.filter(j=>[j.title,j.description,j.category,j.country].join(" ").toLowerCase().includes(q));
  $("jobList").innerHTML=filtered.length?filtered.map(j=>`<article class="job"><div class="jobtop"><div><h3>${escapeHtml(j.title)}</h3><div class="small muted">${escapeHtml(j.category)} · ${escapeHtml(j.country)}</div></div><div class="price">${money(j.budget,j.currency)}</div></div><p>${escapeHtml(j.description.slice(0,320))}</p>${j.customer_id!==currentUser.id?`<button class="secondary" data-apply="${j.id}">Send proposal</button>`:""}</article>`).join(""):'<div class="empty">No matching jobs.</div>';
  document.querySelectorAll("[data-apply]").forEach(b=>b.addEventListener("click",()=>applyToJob(b.dataset.apply)));
});
if("serviceWorker" in navigator && location.protocol.startsWith("http"))window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));
init().catch(e=>message("authMessage",e.message,"error"));

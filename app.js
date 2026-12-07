const starterPlants = [
 {id:1,name:"Monstera Deliciosa",type:"Swiss Cheese Plant",room:"Living room",emoji:"🌿",frequency:10,lastWatered:3,health:96,light:"Bright, indirect",notes:"A new leaf is unfurling!"},
 {id:2,name:"Snake Plant",type:"Sansevieria",room:"Bedroom",emoji:"🌵",frequency:21,lastWatered:15,health:58,light:"Low to bright",notes:"Let the soil dry between watering."},
 {id:3,name:"Ficus Lyrata",type:"Fiddle-leaf Fig",room:"Office",emoji:"🪴",frequency:7,lastWatered:5,health:82,light:"Bright, indirect",notes:"Rotate occasionally for even growth."},
 {id:4,name:"Golden Pothos",type:"Epipremnum aureum",room:"Kitchen",emoji:"🌱",frequency:10,lastWatered:2,health:94,light:"Indirect light",notes:"Happy trailing along the shelf."}
];
function dateDaysAgo(daysAgo=0){
 const date=new Date();
 date.setHours(12,0,0,0);
 date.setDate(date.getDate()-Math.max(0,Math.floor(Number(daysAgo)||0)));
 return date.toISOString();
}
function isValidWaterDate(value){
 return typeof value==="string"&&Number.isFinite(new Date(value).getTime());
}
const dailyCareTasks = [
 {key:"feed",icon:"✿",title:"A little plant food",desc:"2 plants could use some nutrients",action:"Mark done"},
 {key:"sun",icon:"☼",title:"Check in on the sunlight",desc:"Give your sun-lovers a little turn",action:"Mark done"}
];
const libraryPlants = [
 {name:"Monstera deliciosa",type:"Swiss cheese plant",emoji:"🌿",light:"Bright, indirect light",water:"Check soil about every 10 days",frequency:10,difficulty:"easy",lowLight:false,notes:"Famous for its split leaves. Give it room to climb.",care:"Under typical indoor conditions, use this as a soil-check reminder. Water when the top 2–3 cm feels dry, then let excess water drain.",fact:"The holes and splits in its leaves are called fenestrations."},
 {name:"Dracaena trifasciata",type:"Snake plant",emoji:"🌵",light:"Low to bright light",water:"Check soil about every 21 days",frequency:21,difficulty:"easy",lowLight:true,notes:"A resilient favorite that likes its soil to dry out.",care:"Use this as a reminder to check, not an instruction to water. Let the soil dry out fully between waterings and avoid standing water.",fact:"It uses a water-saving form of photosynthesis that opens its leaf pores mostly at night."},
 {name:"Epipremnum aureum",type:"Golden pothos",emoji:"🌱",light:"Low to bright, indirect",water:"Check soil about every 10 days",frequency:10,difficulty:"easy",lowLight:true,notes:"An easy trailing plant that adapts to many rooms.",care:"Use this as a soil-check reminder. Water when the top 2–3 cm feels dry; check less often in cooler, darker months.",fact:"In the wild, its aerial roots help it climb tree trunks toward the light."},
 {name:"Ficus lyrata",type:"Fiddle-leaf fig",emoji:"🪴",light:"Bright, indirect light",water:"Check soil about every 7 days",frequency:7,difficulty:"careful",lowLight:false,notes:"Keep it in a bright spot and avoid moving it often.",care:"Use this as a soil-check reminder. Water when the top 2–3 cm is dry, and avoid soggy soil.",fact:"In its native West African forests, it can grow into a large tree."},
 {name:"Spathiphyllum wallisii",type:"Peace lily",emoji:"🌸",light:"Low to medium, indirect",water:"Check soil about every 7 days",frequency:7,difficulty:"easy",lowLight:true,notes:"Elegant white blooms and a helpful tell: drooping leaves need a drink.",care:"Check the soil regularly and keep it lightly moist, not waterlogged. Drooping leaves can indicate it is time to check.",fact:"Its white 'flower' is a leaf-like spathe wrapped around a tiny flower-covered spike."},
 {name:"Ficus elastica",type:"Rubber plant",emoji:"🌳",light:"Bright, indirect light",water:"Check soil about every 10 days",frequency:10,difficulty:"easy",lowLight:false,notes:"Glossy leaves look their best with gentle, filtered light.",care:"Use this as a soil-check reminder. Water when the top 2–3 cm feels dry, and let excess water drain.",fact:"A new leaf unfolds from a protective sheath that drops away as it grows."},
 {name:"Chlorophytum comosum",type:"Spider plant",emoji:"🌿",light:"Bright, indirect light",water:"Check soil about every 10 days",frequency:10,difficulty:"easy",lowLight:true,notes:"Arching leaves and dangling plantlets make this an easygoing favorite.",care:"Use this as a soil-check reminder. Water when the top 2–3 cm feels dry and let excess water drain; check more often in warm, bright conditions.",fact:"Its dangling baby plantlets can root and grow into new plants."}
];
const starterEntries = [
 {id:1,title:"A new leaf, a new beginning",plant:"Monstera Deliciosa",note:"Your Monstera is unfurling a fresh leaf. That's a sign it's feeling right at home.",date:new Date().toISOString()}
];
const storedPlants=JSON.parse(localStorage.getItem("plantpal_plants")||"null");
const initialPlants=storedPlants||starterPlants;
const starterReminderUpdates={
 1:{name:"Monstera Deliciosa",from:7,to:10},
  2:{name:"Snake Plant",from:14,to:21},
  4:{name:"Golden Pothos",from:5,to:10}
};
let plants=initialPlants.map(plant=>{
 const reminder=starterReminderUpdates[plant.id];
 const migrateReminder=reminder&&plant.name===reminder.name&&Number(plant.frequency)===reminder.from;
 return {
  ...plant,
  frequency:migrateReminder?reminder.to:plant.frequency,
  lastWateredAt:isValidWaterDate(plant.lastWateredAt)?plant.lastWateredAt:dateDaysAgo(plant.lastWatered||0)
 };
});
const legacyPlantsForImport=storedPlants?plants:[];
let completed = JSON.parse(localStorage.getItem("plantpal_done") || "[]");
const storedJournalEntries=JSON.parse(localStorage.getItem("plantpal_journal")||"null");
const legacyJournalEntries=Array.isArray(storedJournalEntries)?storedJournalEntries:starterEntries;
let journalEntries=legacyJournalEntries;
let selectedJournalEntryId = null;
let editingJournalEntryId = null;
const storedWishlistItems=JSON.parse(localStorage.getItem("plantpal_wishlist")||"[]");
const legacyWishlistItems=Array.isArray(storedWishlistItems)?storedWishlistItems:[];
let wishlistItems=legacyWishlistItems;
let profile = JSON.parse(localStorage.getItem("plantpal_profile") || "null") || {name:"Alex Morgan",email:"",bio:"",photo:""};
let settings = JSON.parse(localStorage.getItem("plantpal_settings") || "null") || {theme:"light",startPage:"dashboard"};
let weatherLocation = JSON.parse(localStorage.getItem("plantpal_weather_location") || "null");
let weatherController = null;
let pendingProfilePhoto = "";
let pendingPlantPhoto = "";
let plantPhotoProcessing = false;
let plantPhotoSelectionId = 0;
let profilePhotoProcessing = false;
let profilePhotoSelectionId = 0;
let editingPlantId = null;
let selectedPlantGuide = null;
let selectedOnlinePlantCare = null;
let plantCareController = null;
let activeFilter = "all";
let libraryFilter = "all";
let librarySearchTimer = null;
let librarySearchController = null;
let onlineLibraryResults = [];
let onlineLibraryQuery = "";
let librarySearchState = "idle";
let plantSuggestionTimer = null;
let plantSuggestionController = null;
let plantSuggestionResults = [];
let plantSuggestionQuery = "";
let plantSuggestionState = "idle";
const availableViews = ["dashboard","plants","calendar","library","wishlist","insights"];
const pageFiles = {dashboard:"index.php",plants:"plants.php",calendar:"calendar.php",library:"library.php",wishlist:"wishlist.php",insights:"journal.php"};
if(!["light","dark"].includes(settings.theme))settings.theme="light";
if(!availableViews.includes(settings.startPage))settings.startPage="dashboard";
const requestedFilter=new URLSearchParams(window.location.search).get("filter");
if(requestedFilter==="attention")activeFilter="attention";
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
async function createPlant(plant){
 try{
  const result=await window.PlantPalAuth.request("api/plants.php",{method:"POST",body:plant});
  plants=[result.plant,...plants];
  return result.plant;
 }catch(error){
  console.error("Could not create plant",error);
  toast(`Could not save your plant. ${error.message}`);
  return null;
 }
}
async function updatePlant(plant){
 try{
  const result=await window.PlantPalAuth.request(`api/plants.php?id=${encodeURIComponent(plant.id)}`,{method:"PUT",body:plant});
  plants=plants.map(item=>item.id===result.plant.id?result.plant:item);
  return result.plant;
 }catch(error){
  console.error("Could not update plant",error);
  toast(`Could not update your plant. ${error.message}`);
  return null;
 }
}
async function deletePlant(id){
 try{
  await window.PlantPalAuth.request(`api/plants.php?id=${encodeURIComponent(id)}`,{method:"DELETE",body:{}});
  plants=plants.filter(item=>item.id!==id);
  return true;
 }catch(error){
  console.error("Could not delete plant",error);
  toast(`Could not delete your plant. ${error.message}`);
  return false;
 }
}
async function createJournalEntry(entry){
 try{
  const result=await window.PlantPalAuth.request("api/journal.php",{method:"POST",body:entry});
  journalEntries=[result.entry,...journalEntries];
  return result.entry;
 }catch(error){console.error("Could not create journal entry",error);toast(`Could not save your journal entry. ${error.message}`);return null}
}
async function updateJournalEntry(entry){
 try{
  const result=await window.PlantPalAuth.request(`api/journal.php?id=${encodeURIComponent(entry.id)}`,{method:"PUT",body:entry});
  journalEntries=journalEntries.map(item=>item.id===result.entry.id?result.entry:item);
  return result.entry;
 }catch(error){console.error("Could not update journal entry",error);toast(`Could not update your journal entry. ${error.message}`);return null}
}
async function deleteJournalEntry(id){
 try{
  await window.PlantPalAuth.request(`api/journal.php?id=${encodeURIComponent(id)}`,{method:"DELETE",body:{}});
  journalEntries=journalEntries.filter(item=>item.id!==id);
  return true;
 }catch(error){console.error("Could not delete journal entry",error);toast(`Could not delete your journal entry. ${error.message}`);return false}
}
async function createWishlistItem(item){
 try{
  const result=await window.PlantPalAuth.request("api/wishlist.php",{method:"POST",body:item});
  wishlistItems=[result.item,...wishlistItems];
  return result.item;
 }catch(error){console.error("Could not add wishlist item",error);toast(`Could not add ${item.name} to your wishlist. ${error.message}`);return null}
}
async function deleteWishlistItem(key){
 try{
  await window.PlantPalAuth.request(`api/wishlist.php?key=${encodeURIComponent(key)}`,{method:"DELETE",body:{}});
  wishlistItems=wishlistItems.filter(item=>item.key!==key);
  return true;
 }catch(error){console.error("Could not remove wishlist item",error);toast(`Could not remove the wishlist item. ${error.message}`);return false}
}
function daysSinceWatered(plant){
 const lastWatered=new Date(plant.lastWateredAt);
 if(!Number.isFinite(lastWatered.getTime()))return Math.max(0,Number(plant.lastWatered)||0);
 const today=new Date();
 const todayNumber=Date.UTC(today.getFullYear(),today.getMonth(),today.getDate());
 const wateredNumber=Date.UTC(lastWatered.getFullYear(),lastWatered.getMonth(),lastWatered.getDate());
 return Math.max(0,Math.floor((todayNumber-wateredNumber)/86400000));
}
const daysUntil = plant => plant.frequency - daysSinceWatered(plant);
const needsWater = p => daysUntil(p) <= 0;
const overdueDays = plant => Math.max(0,daysSinceWatered(plant)-plant.frequency);
const plantWellness = plant => Math.max(0,Math.min(100,Number(plant.health)-overdueDays(plant)*2));
const escapeHTML = s => String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function toast(message){const el=$("#toast");el.textContent=message;el.classList.add("show");clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.classList.remove("show"),2400)}
function applyTheme(theme){document.documentElement.dataset.theme=theme}

const weatherConditions = {
 0:["☀","Clear sky"],1:["🌤","Mainly clear"],2:["⛅","Partly cloudy"],3:["☁","Overcast"],
 45:["🌫","Fog"],48:["🌫","Depositing rime fog"],51:["🌦","Light drizzle"],53:["🌦","Drizzle"],55:["🌧","Dense drizzle"],
 56:["🌧","Freezing drizzle"],57:["🌧","Dense freezing drizzle"],61:["🌧","Light rain"],63:["🌧","Rain"],65:["🌧","Heavy rain"],
 66:["🌧","Freezing rain"],67:["🌧","Heavy freezing rain"],71:["🌨","Light snow"],73:["🌨","Snow"],75:["❄","Heavy snow"],
 77:["🌨","Snow grains"],80:["🌦","Light rain showers"],81:["🌧","Rain showers"],82:["🌧","Heavy rain showers"],
 85:["🌨","Snow showers"],86:["🌨","Heavy snow showers"],95:["⛈","Thunderstorm"],96:["⛈","Thunderstorm with hail"],99:["⛈","Severe thunderstorm with hail"]
};

function weatherLocationName(location){
 return [location.name,location.country].filter(Boolean).join(", ");
}

function openWeatherModal(){
 const form=$("#weatherCityForm");
 form.elements.city.value=weatherLocation?.name||"";
 $("#weatherError").hidden=true;
 $("#weatherError").textContent="";
 $("#weatherModal").classList.add("open");
 $("#weatherModal").setAttribute("aria-hidden","false");
 document.body.style.overflow="hidden";
 setTimeout(()=>form.elements.city.focus(),50);
}

function closeWeatherModal(){
 $("#weatherModal").classList.remove("open");
 $("#weatherModal").setAttribute("aria-hidden","true");
 document.body.style.overflow="";
}

function displayWeather(location,weather){
 const current=weather.current;
 const condition=weatherConditions[current.weather_code]||["☁","Current conditions"];
 const label=weatherLocationName(location);
 const updatedAt=new Date().toLocaleTimeString(undefined,{hour:"numeric",minute:"2-digit"});
 $("#weatherIcon").textContent=condition[0];
 $("#weatherTemperature").textContent=`${Math.round(current.temperature_2m)}°`;
 $("#weatherSummary").textContent=`${condition[1]} · ${label}`;
 $("#weatherPill").title=`Current weather in ${label}, updated at ${updatedAt}`;
}

async function loadWeather(city,persistLocation=false){
 if(weatherController)weatherController.abort();
 const controller=new AbortController();
 weatherController=controller;
 const temperature=$("#weatherTemperature");
 const summary=$("#weatherSummary");
 const errorMessage=$("#weatherError");
 const cityName=typeof city==="string"?city.trim():weatherLocationName(city);
 if(errorMessage){errorMessage.hidden=true;errorMessage.textContent=""}
 if(temperature)temperature.textContent="--°";
 if(summary)summary.textContent=`Loading weather for ${cityName}…`;
 try{
  let location;
  if(typeof city==="string"){
   const geocodingParams=new URLSearchParams({name:city,count:"1",language:"en",format:"json"});
   const geocodingResponse=await fetch(`https://geocoding-api.open-meteo.com/v1/search?${geocodingParams}`,{signal:controller.signal});
   if(!geocodingResponse.ok)throw new Error(`Open-Meteo geocoding returned HTTP ${geocodingResponse.status}`);
   const geocodingData=await geocodingResponse.json();
   if(!Array.isArray(geocodingData.results)||!geocodingData.results.length)throw new Error("No matching city was found. Check the spelling or add the country.");
   const result=geocodingData.results[0];
   location={name:result.name,country:result.country||"",latitude:Number(result.latitude),longitude:Number(result.longitude)};
  }else{
   location=city;
  }
  if(!Number.isFinite(location.latitude)||!Number.isFinite(location.longitude))throw new Error("The selected city did not include valid coordinates.");
  const weatherParams=new URLSearchParams({latitude:String(location.latitude),longitude:String(location.longitude),current:"temperature_2m,weather_code",temperature_unit:"celsius",timezone:"auto"});
  const weatherResponse=await fetch(`https://api.open-meteo.com/v1/forecast?${weatherParams}`,{signal:controller.signal});
  if(!weatherResponse.ok)throw new Error(`Open-Meteo weather returned HTTP ${weatherResponse.status}`);
  const weather=await weatherResponse.json();
  if(!weather.current||!Number.isFinite(Number(weather.current.temperature_2m))||!Number.isFinite(Number(weather.current.weather_code)))throw new Error("Open-Meteo returned incomplete current weather data.");
  if(controller.signal.aborted||weatherController!==controller)return;
  if(persistLocation){
   try{localStorage.setItem("plantpal_weather_location",JSON.stringify(location))}
   catch(error){console.error("Could not save weather location",error);throw new Error("Could not save your city. Check browser storage and try again.")}
  }
  weatherLocation=location;
  displayWeather(location,weather);
  if(persistLocation){closeWeatherModal();toast(`Weather updated for ${weatherLocationName(location)}.`)}
 }catch(error){
  if(controller.signal.aborted||error.name==="AbortError")return;
  console.error("Could not load current weather",error);
  const message=error.message||"Weather is unavailable right now. Please try again.";
  if(summary)summary.textContent=weatherLocation?`Unavailable · ${weatherLocationName(weatherLocation)}`:"Weather unavailable · tap to retry";
  if($("#weatherPill"))$("#weatherPill").title=message;
  if(errorMessage){errorMessage.textContent=message;errorMessage.hidden=false}
 }finally{
  if(weatherController===controller)weatherController=null;
 }
}

function renderPhoto(target,photo,name){
 if(photo){
  const image=document.createElement("img");
  image.className="profile-photo-image";
  image.src=photo;
  image.alt=`${name}'s profile photo`;
  target.replaceChildren(image);
 }else{
  target.textContent=name.trim().charAt(0).toUpperCase()||"P";
 }
}
function preparePhoto(file){
 return new Promise((resolve,reject)=>{
 const looksLikeImage=(file.type||"").startsWith("image/")||/\.(?:jpe?g|jfif|png|webp|gif|avif|bmp)$/i.test(file.name||"");
if(!looksLikeImage){reject(new Error("Choose an image file (JPG, PNG, WEBP, GIF or AVIF)."));return}
if(file.size>25*1024*1024){reject(new Error("Please choose an image smaller than 25 MB."));return}
  const reader=new FileReader();
  reader.onload=()=>{
   if(typeof reader.result!=="string"){reject(new Error("Could not read that image. Please try another file."));return}
   const image=new Image();
   image.onload=()=>{
    const canvas=document.createElement("canvas");
    const context=canvas.getContext("2d");
    if(!context){reject(new Error("Your browser couldn't process this image."));return}
    const size=Math.min(image.naturalWidth,image.naturalHeight);
    if(!size){reject(new Error("Could not open that image. Please try another file."));return}
    const x=(image.naturalWidth-size)/2,y=(image.naturalHeight-size)/2;
    canvas.width=640;canvas.height=640;
    try{
   context.drawImage(image,x,y,size,size,0,0,640,640);
resolve(canvas.toDataURL("image/jpeg",.85));
    }catch(error){console.error("Could not process photo",error);reject(new Error("Could not process that photo. Please try another image."))}
   };
   image.onerror=()=>reject(new Error("Could not open that image. Please try another file."));
   image.src=reader.result;
  };
  reader.onerror=()=>reject(new Error("Could not read that image. Please try another file."));
  reader.onabort=()=>reject(new Error("Photo processing was canceled."));
  try{reader.readAsDataURL(file)}
  catch(error){console.error("Could not read photo",error);reject(new Error("Could not read that image. Please try another file."))}
 });
}
function renderPlantPhotoPreview(){
 const preview=$("#plantPhotoPreview");
 if(pendingPlantPhoto){
  const image=document.createElement("img");
  image.src=pendingPlantPhoto;
  image.alt="Selected plant photo";
  preview.replaceChildren(image);
 }else{
  preview.textContent=$("#plantForm [name='emoji']").value||"🌿";
 }
 $("#removePlantPhoto").hidden=!pendingPlantPhoto;
 const status=$("#plantPhotoStatus");
 if(status&&!plantPhotoProcessing)status.textContent=pendingPlantPhoto?"Photo ready. Save the plant to keep it.":"PNG, JPG, WEBP, or GIF · up to 5 MB";
}
function renderProfile(){
 $("#profileDisplayName").textContent=profile.name;
 $("#profileDisplayBio").textContent=profile.bio||"Plant parent";
 renderPhoto($("#profileAvatar"),profile.photo,profile.name);
}
function renderGreeting(){
 if(!$("#greeting"))return;
 const now=new Date();
 const greeting=now.getHours()<12?"Good morning":now.getHours()<18?"Good afternoon":"Good evening";
 const icon=now.getHours()<18?"☀️":"🌙";
 const firstName=profile.name.trim().split(/\s+/)[0]||"there";
 $("#greeting").innerHTML=`${greeting}, ${escapeHTML(firstName)} <span>${icon}</span>`;
}
function updateProfilePreview(){
 renderPhoto($("#profilePreview"),pendingProfilePhoto,$("#profileForm [name='name']").value||profile.name);
}

function render(){
 const total=plants.length,due=plants.filter(needsWater).length;
 if($("#statPlants"))$("#statPlants").textContent=String(total).padStart(2,"0");
 if($("#statTasks"))$("#statTasks").textContent=String(due+dailyCareTasks.filter(task=>!completed.includes(task.key)).length).padStart(2,"0");
 if($("#statHealth"))$("#statHealth").innerHTML=`${total?Math.round(plants.reduce((a,p)=>a+plantWellness(p),0)/total):0}<span class="stat-unit">%</span>`;
 if($("#navPlantCount"))$("#navPlantCount").textContent=total;
 if($("#plantHeadingCount"))$("#plantHeadingCount").textContent=String(total).padStart(2,"0");
 if($("#plantsPageCount"))$("#plantsPageCount").textContent=String(total).padStart(2,"0");
 renderTasks();
 renderPlants();
 renderCalendar();
 renderLibrary();
 renderWishlist();
 renderJournal();
 renderPlantOfTheWeek();
}

function plantOfTheWeek(){
 const now=new Date();
 const mondayOffset=(now.getDay()+6)%7;
 const mondayUtc=Date.UTC(now.getFullYear(),now.getMonth(),now.getDate()-mondayOffset);
 const weekNumber=Math.floor(mondayUtc/604800000);
 return libraryPlants[((weekNumber%libraryPlants.length)+libraryPlants.length)%libraryPlants.length];
}

function renderPlantOfTheWeek(){
 if(!$("#plantWeekCard"))return;
 const plant=plantOfTheWeek();
 $("#plantWeekEmoji").textContent=plant.emoji;
 $("#plantWeekName").textContent=plant.name;
 $("#plantWeekType").textContent=plant.type;
 $("#plantWeekFact").textContent=plant.fact;
 $("#plantWeekCare").textContent=`Care note: ${plant.care}`;
}

function renderTasks(){
 if(!$("#taskStrip"))return;
 const due=plants.filter(needsWater);
 const waterTask={key:"water",icon:"💧",title:"Check soil before watering",desc:due.length?`${due.length} plant${due.length===1?"":"s"} due for a soil check`:"No soil checks due right now",action:"See calendar"};
 $("#taskStrip").innerHTML=careTaskCard(waterTask,due.length===0)+dailyCareTasks.map(task=>careTaskCard(task,completed.includes(task.key))).join("");
 bindCareTaskActions($("#taskStrip"));
}

function careTaskCard(task,isDone){
 return `<article class="task-card"><span class="task-icon ${task.key}">${task.icon}</span><div class="task-info"><strong>${task.title}</strong><small>${task.desc}</small></div><button class="task-action ${isDone?"done":""}" data-task="${task.key}" ${isDone?"disabled":""}>${isDone?"✓ Done":task.action}</button></article>`;
}

function bindCareTaskActions(container){
 container.querySelectorAll("[data-task]").forEach(button=>button.addEventListener("click",()=>{
  const key=button.dataset.task;
  if(key==="water"){
   if(plants.some(needsWater))goView("calendar");
   return;
  }
  if(!dailyCareTasks.some(task=>task.key===key)||completed.includes(key))return;
  const nextCompleted=[...completed,key];
  try{localStorage.setItem("plantpal_done",JSON.stringify(nextCompleted))}
  catch(error){console.error("Could not save completed care tasks",error);toast("Could not save your task. Check your browser storage and try again.");return}
  completed=nextCompleted;
  render();
  toast("Lovely! One more little thing done.");
 }));
}

function plantCard(p,showWaterAction){
 const d=daysUntil(p),health=plantWellness(p);
 const visual=p.photo?`<img class="plant-photo" src="${escapeHTML(p.photo)}" alt="${escapeHTML(p.name)}">`:`<span class="plant-emoji">${escapeHTML(p.emoji)}</span>`;
const waterAction=showWaterAction?`<button class="water-btn" type="button" data-water="${p.id}" aria-label="Record watering for ${escapeHTML(p.name)} after checking the soil">💧 Water</button>`:"";
return `<article class="plant-card" data-id="${p.id}"><div class="plant-visual ${p.photo?"has-photo":""}">${visual}<span class="room-tag">${escapeHTML(p.room.toUpperCase())}</span></div><div class="plant-body"><div class="plant-title-row"><h3 class="plant-title" title="${escapeHTML(p.name)}">${escapeHTML(p.name)}</h3><button class="plant-menu" data-menu="${p.id}" aria-label="Plant options for ${escapeHTML(p.name)}" aria-haspopup="menu" aria-expanded="false">···</button></div><p class="plant-type">${escapeHTML(p.type||"Your leafy companion")}</p><div class="health-row"><span>PLANT WELLNESS</span><strong>${health}%</strong></div><div class="health-track"><div class="health-fill ${health<65?"low":""}" style="width:${health}%"></div></div><div class="plant-meta"><span class="${needsWater(p)?"water-status":""}">${needsWater(p)?"● Soil check due":`◷ Check soil in ${d} day${d===1?"":"s"}`}</span>${waterAction}</div></div></article>`;
}

function renderPlants(){
 const grids=$$(".plant-grid");
 if(!grids.length)return;
 const query=$("#searchInput")?.value.trim().toLowerCase()||"";
 const list=plants.filter(p=>(activeFilter==="all"||needsWater(p))&&(`${p.name} ${p.type} ${p.room}`).toLowerCase().includes(query));
const showWaterAction=true;
const html=list.length?list.map(plant=>plantCard(plant,showWaterAction)).join(""):`<div class="empty-state">No plants found here. Try another search or add a new leafy friend 🌱</div>`;
 grids.forEach(grid=>grid.innerHTML=html);
 $$("[data-filter]").forEach(button=>button.classList.toggle("selected",button.dataset.filter===activeFilter));
 if(showWaterAction)$$(".plant-grid [data-water]").forEach(b=>b.addEventListener("click",()=>waterPlant(Number(b.dataset.water))));
 $$(".plant-grid [data-menu]").forEach(b=>b.addEventListener("click",()=>plantOptions(Number(b.dataset.menu),b)));
}

function renderCalendar(){
 if(!$("#calendarWeek"))return;
 const now=new Date();
 $("#calendarTodayLabel").textContent=now.toLocaleDateString("en-US",{weekday:"long",month:"long",day:"numeric"});
 const due=plants.filter(needsWater);
 const wateringTasks=due.length?due.map(p=>`<article class="task-card"><span class="task-icon water">💧</span><div class="task-info"><strong>Check ${escapeHTML(p.name)}'s soil</strong><small>${escapeHTML(p.room)} · soil-check reminder every ${p.frequency} days</small></div><button class="task-action" data-calendar-water="${p.id}">Record watering</button></article>`).join(""):careTaskCard({key:"water",icon:"💧",title:"No soil checks due today",desc:"Check the soil before watering if your plant looks thirsty."},true);
 $("#calendarTodayTasks").innerHTML=wateringTasks+dailyCareTasks.map(task=>careTaskCard(task,completed.includes(task.key))).join("");
 bindCareTaskActions($("#calendarTodayTasks"));
 const week=Array.from({length:7},(_,offset)=>{
  const date=new Date(now);
  date.setDate(now.getDate()+offset);
  const dayPlants=plants.filter(p=>(daysUntil(p)<=0?0:daysUntil(p))===offset);
  return `<article class="calendar-day ${offset===0?"today":""}"><div class="calendar-day-head"><span>${offset===0?"TODAY":date.toLocaleDateString("en-US",{weekday:"short"}).toUpperCase()}</span><strong>${date.getDate()}</strong></div><div class="calendar-day-tasks">${dayPlants.length?dayPlants.map(p=>`<div class="calendar-event"><span>💧</span><span>Check ${escapeHTML(p.name)}'s soil</span></div>`).join(""):`<span class="calendar-empty-label">Nothing planned</span>`}</div></article>`;
 }).join("");
 $("#calendarWeek").innerHTML=week;
 $$("[data-calendar-water]").forEach(b=>b.addEventListener("click",()=>waterPlant(Number(b.dataset.calendarWater))));
}

function renderLibrary(){
 const searchInput=$("#librarySearchInput");
 if(!$("#libraryGrid")||!searchInput)return;
 const rawQuery=searchInput.value.trim();
 const query=rawQuery.toLowerCase();
 const filtered=libraryPlants.filter(p=>{
  const matchesFilter=libraryFilter==="all"||(libraryFilter==="easy"&&p.difficulty==="easy")||(libraryFilter==="low-light"&&p.lowLight);
  return matchesFilter&&`${p.name} ${p.type} ${p.light} ${p.notes} ${p.care}`.toLowerCase().includes(query);
 });
 $("#libraryGrid").innerHTML=filtered.length?filtered.map(p=>`<article class="library-card"><div class="library-visual"><span>${escapeHTML(p.emoji)}</span><small>${p.difficulty==="easy"?"EASY CARE":"A LITTLE EXTRA CARE"}</small></div><div class="library-card-body"><h3>${escapeHTML(p.name)}</h3><p class="library-type">${escapeHTML(p.type)}</p><p class="library-notes">${escapeHTML(p.notes)}</p><p class="library-care">${escapeHTML(p.care)}</p><div class="library-meta"><span>☼ ${escapeHTML(p.light)}</span><span>◷ ${escapeHTML(p.water)}</span></div><button class="button button-primary library-add" data-library-plant="${escapeHTML(p.name)}">＋ Add to my plants</button><button class="button button-quiet library-wishlist ${isWishlisted(p.name,p.type)?"wishlisted":""}" data-wishlist-name="${escapeHTML(p.name)}" ${isWishlisted(p.name,p.type)?"disabled":""}>${isWishlisted(p.name,p.type)?"✓ In wishlist":"♡ Add to wishlist"}</button></div></article>`).join(""):`<div class="empty-state">No curated care guides match your search. Try another name or filter.</div>`;
 $$("[data-library-plant]").forEach(b=>b.addEventListener("click",()=>addLibraryPlant(b.dataset.libraryPlant)));
 $$("[data-wishlist-name]").forEach(b=>b.addEventListener("click",()=>addCuratedToWishlist(b.dataset.wishlistName)));
 renderOnlineLibraryResults(rawQuery);
}

function isWishlisted(name,scientificName=""){
 const names=[name,scientificName].filter(Boolean).map(value=>value.toLowerCase());
 return wishlistItems.some(item=>[item.name,item.scientificName,item.commonName].filter(Boolean).some(value=>names.includes(value.toLowerCase())));
}

async function addToWishlist(item){
 if(isWishlisted(item.name,item.scientificName)){toast(`${item.name} is already in your wishlist.`);return}
 if(!await createWishlistItem(item))return;
 renderWishlist();
 renderLibrary();
 toast(`${item.name} has been added to your wishlist.`);
}

function addCuratedToWishlist(name){
 const item=libraryPlants.find(plant=>plant.name===name);
 if(!item)return;
 addToWishlist({key:`curated:${item.name.toLowerCase()}`,name:item.name,commonName:item.type,emoji:item.emoji,light:item.light,water:item.water,frequency:item.frequency,care:item.care,notes:item.notes});
}

function addOnlineToWishlist(key){
 const record=onlineLibraryResults.find(item=>String(item.key)===String(key));
 if(!record)return;
 const commonName=(record.vernacularNames||[]).find(item=>item.language==="eng"&&item.vernacularName)?.vernacularName?.split(",")[0].trim();
 const scientificName=record.canonicalName||record.scientificName||"Scientific name unavailable";
 addToWishlist({key:`gbif:${record.key}`,name:commonName||scientificName,scientificName,emoji:"🌿",light:"Not listed",water:"Not listed",notes:"Plant species record. Check a care guide for growing instructions."});
}

function renderWishlist(){
 const grid=$("#wishlistGrid");
 if(!grid)return;
 grid.innerHTML=wishlistItems.length?wishlistItems.map(item=>`<article class="wishlist-card"><div class="wishlist-card-visual"><span>${escapeHTML(item.emoji||"🌿")}</span><button class="wishlist-remove" type="button" data-remove-wishlist="${escapeHTML(item.key)}" aria-label="Remove ${escapeHTML(item.name)} from wishlist">×</button></div><div class="wishlist-card-body"><h3>${escapeHTML(item.name)}</h3><p class="library-type">${escapeHTML(item.commonName?`Common name: ${item.commonName}`:item.scientificName?`Scientific name: ${item.scientificName}`:"Dream plant")}</p>${item.notes?`<p class="library-notes">${escapeHTML(item.notes)}</p>`:""}<button class="button button-primary" type="button" data-acquire-wishlist="${escapeHTML(item.key)}">Add to my plants</button></div></article>`).join(""):`<div class="empty-state wishlist-empty">Your wishlist is waiting for its first dream plant. Find one in the <a href="library.php?nav=1">plant library</a> 🌱</div>`;
 $$("[data-remove-wishlist]").forEach(button=>button.addEventListener("click",()=>removeFromWishlist(button.dataset.removeWishlist)));
 $$("[data-acquire-wishlist]").forEach(button=>button.addEventListener("click",()=>addWishlistedPlant(button.dataset.acquireWishlist)));
}

async function removeFromWishlist(key){
 if(!wishlistItems.some(item=>item.key===key)||!await deleteWishlistItem(key))return;
 renderWishlist();
 renderLibrary();
 toast("Plant removed from your wishlist.");
}

async function addWishlistedPlant(key){
 const item=wishlistItems.find(plant=>plant.key===key);
 if(!item)return;
 const identities=[item.name,item.scientificName,item.commonName].filter(Boolean).map(value=>value.toLowerCase());
 const alreadyAdded=plants.some(plant=>[plant.name,plant.type].some(value=>identities.includes(value.toLowerCase())));
 const guide=libraryPlants.find(plant=>[plant.name,plant.type].some(value=>identities.includes(value.toLowerCase())));
 if(!alreadyAdded){
  const created=await createPlant({name:guide?.name||item.name,type:guide?.type||item.commonName||item.scientificName||"A new leafy friend",room:"Living room",emoji:item.emoji||guide?.emoji||"🌿",frequency:guide?.frequency||item.frequency||7,lastWateredAt:dateDaysAgo(),health:100,light:item.light||guide?.light||"Indirect light",notes:item.notes||guide?.notes||"Your plant journey starts here.",care:item.care||guide?.care||"",photo:null});
  if(!created)return;
 }
 if(!await deleteWishlistItem(key)){render();return}
 render();
 toast(alreadyAdded?`${item.name} is already in your plants and has been removed from your wishlist.`:`${item.name} has been added to your plants.`);
}

function renderOnlineLibraryResults(query){
 const section=$("#libraryOnlineSection");
 const status=$("#librarySearchStatus");
 const grid=$("#libraryOnlineResults");
 if(!section||!status||!grid)return;
 if(query.length<2){section.hidden=true;return}
 section.hidden=false;
 if(onlineLibraryQuery!==query){status.textContent="Preparing online plant search…";grid.innerHTML="";return}
 if(librarySearchState==="loading"){status.textContent="Searching GBIF for plant species…";grid.innerHTML="";return}
 if(librarySearchState==="error"){status.textContent="Online search is unavailable right now. Your PlantPal care guides above are still available.";grid.innerHTML="";return}
 if(librarySearchState!=="loaded"){status.textContent="";grid.innerHTML="";return}
 const curatedNames=libraryPlants.map(plant=>plant.name.toLowerCase());
 const results=onlineLibraryResults.filter(record=>{
  const names=(record.vernacularNames||[]).flatMap(item=>(item.vernacularName||"").split(",")).map(name=>name.trim().toLowerCase());
  return !curatedNames.some(name=>names.includes(name));
 });
 if(!results.length){status.textContent="No additional online species matched. Try a scientific or common name.";grid.innerHTML="";return}
 status.textContent=`${results.length} online species record${results.length===1?"":"s"} found. These records provide taxonomy, not care instructions.`;
 grid.innerHTML=results.map(record=>{
  const commonName=(record.vernacularNames||[]).find(item=>item.language==="eng"&&item.vernacularName)?.vernacularName?.split(",")[0].trim();
  const name=commonName||record.canonicalName||record.scientificName||"Plant species";
  const scientificName=record.canonicalName||record.scientificName||"Scientific name unavailable";
  const family=record.family||"Family not listed";
  const isSaved=isWishlisted(name,scientificName);
  return `<article class="library-card library-online-card"><div class="library-visual"><span>🌿</span><small>GBIF SPECIES</small></div><div class="library-card-body"><h3>${escapeHTML(name)}</h3><p class="library-type">${escapeHTML(scientificName)}</p><p class="library-notes">Plant species record. Check a care guide for growing instructions.</p><div class="library-meta"><span>Family: ${escapeHTML(family)}</span><span>Rank: ${escapeHTML(record.rank||"Species")}</span></div><button class="button button-quiet library-wishlist ${isSaved?"wishlisted":""}" data-wishlist-key="${escapeHTML(String(record.key))}" ${isSaved?"disabled":""}>${isSaved?"✓ In wishlist":"♡ Add to wishlist"}</button><a class="button button-quiet library-add" href="https://www.gbif.org/species/${encodeURIComponent(record.key)}" target="_blank" rel="noopener noreferrer">View species record ↗</a></div></article>`;
 }).join("");
 $$("[data-wishlist-key]").forEach(button=>button.addEventListener("click",()=>addOnlineToWishlist(button.dataset.wishlistKey)));
}

function queueOnlineLibrarySearch(){
 const query=$("#librarySearchInput").value.trim();
 clearTimeout(librarySearchTimer);
 if(librarySearchController){librarySearchController.abort();librarySearchController=null}
 onlineLibraryResults=[];
 if(query.length<2){
  onlineLibraryQuery="";
  librarySearchState="idle";
  renderLibrary();
  return;
 }
 onlineLibraryQuery=query;
 librarySearchState="loading";
 renderLibrary();
 librarySearchTimer=setTimeout(()=>searchOnlineLibrary(query),300);
}

async function searchOnlineLibrary(query){
 const controller=new AbortController();
 librarySearchController=controller;
 try{
  const results=await searchGBIFPlantSpecies(query,controller.signal,12);
  if(controller.signal.aborted||librarySearchController!==controller||$("#librarySearchInput").value.trim()!==query)return;
  onlineLibraryResults=results;
  librarySearchState="loaded";
 }catch(error){
  if(controller.signal.aborted||error.name==="AbortError")return;
  console.error("Could not search GBIF plant species",error);
  if(librarySearchController!==controller||$("#librarySearchInput").value.trim()!==query)return;
  librarySearchState="error";
 }finally{
  if(librarySearchController===controller)librarySearchController=null;
 }
 renderLibrary();
}

async function searchGBIFPlantSpecies(query,signal,limit){
 const params=new URLSearchParams({q:query,rank:"SPECIES",highertaxon_key:"6",limit:String(limit)});
 const response=await fetch(`https://api.gbif.org/v1/species/search?${params}`,{signal});
 if(!response.ok)throw new Error(`GBIF returned HTTP ${response.status}`);
 const data=await response.json();
 if(!Array.isArray(data.results))throw new Error("GBIF returned an invalid species list");
 return data.results.filter(record=>record.kingdom==="Plantae"&&record.rank==="SPECIES"&&record.taxonomicStatus==="ACCEPTED");
}

function renderJournal(){
 if(!$("#journalEntries")&&!$("#dashboardJournalEntry")&&!$("#journalPlant"))return;
 const sorted=[...journalEntries].sort((a,b)=>new Date(b.date)-new Date(a.date));
 const formatDate=value=>new Date(value).toLocaleDateString("en-US",{day:"2-digit",month:"short",year:"numeric"});
 const entryMarkup=entry=>`<div><p class="journal-title">${escapeHTML(entry.title)}</p><p class="journal-copy">${escapeHTML(entry.note)}</p><span class="journal-tag">${escapeHTML(entry.plant||"PLANTPAL JOURNAL")} · ${formatDate(entry.date).toUpperCase()}</span></div>`;
 if($("#journalEntries")){
  const selected=sorted.find(entry=>String(entry.id)===String(selectedJournalEntryId))||sorted[0];
  selectedJournalEntryId=selected?String(selected.id):null;
  $("#journalEntryCount").textContent=String(sorted.length);
  $("#journalEntries").innerHTML=sorted.length?sorted.map(entry=>`<button class="journal-list-item ${selected&&String(selected.id)===String(entry.id)?"selected":""}" type="button" data-journal-entry="${escapeHTML(String(entry.id))}" aria-pressed="${selected&&String(selected.id)===String(entry.id)}"><span class="journal-list-marker" aria-hidden="true">✳</span><span class="journal-list-item-copy"><span class="journal-list-item-title">${escapeHTML(entry.title)}</span><span class="journal-list-item-meta">${escapeHTML(entry.plant||"PlantPal note")} · ${formatDate(entry.date)}</span></span></button>`).join(""):`<div class="journal-empty-list">Your journal is ready for its first little moment.</div>`;
  $$("[data-journal-entry]").forEach(button=>button.addEventListener("click",()=>{selectedJournalEntryId=button.dataset.journalEntry;editingJournalEntryId=null;if($("#journalForm")){$("#journalForm").reset();$("#journalForm").hidden=true;setJournalFormMode(false)}$("#journalDetail").hidden=false;renderJournal()}));
  if($("#journalDetail")){
   $("#journalDetail").innerHTML=selected?`<header class="journal-detail-header"><p class="eyebrow">${new Date(selected.date).toLocaleDateString("en-US",{weekday:"long",day:"numeric",month:"long",year:"numeric"}).toUpperCase()}</p><div class="journal-entry-actions"><span>Saved in your journal</span><button class="journal-entry-action" type="button" data-edit-journal>Edit</button><button class="journal-entry-action journal-entry-delete" type="button" data-delete-journal>Delete</button></div></header><h2 class="journal-detail-title">${escapeHTML(selected.title)}</h2><p class="journal-detail-plant">${escapeHTML(selected.plant||"PlantPal note")}</p><div class="journal-detail-divider"></div><div class="journal-detail-note">${escapeHTML(selected.note)}</div>`:`<div class="journal-detail-empty"><span>✳</span><h2>Your next little moment</h2><p>Choose an entry or write a new note to get started.</p></div>`;
   const editButton=$("#journalDetail").querySelector("[data-edit-journal]");
   if(editButton)editButton.addEventListener("click",()=>{
    const entry=journalEntries.find(item=>String(item.id)===String(selected.id));
    if(!entry)return;
    editingJournalEntryId=String(entry.id);
    const form=$("#journalForm");
    const plantSelect=form.elements.plant;
    if(entry.plant&&!Array.from(plantSelect.options).some(option=>option.value===entry.plant))plantSelect.add(new Option(entry.plant,entry.plant));
    form.elements.title.value=entry.title;
    plantSelect.value=entry.plant||"";
    form.elements.note.value=entry.note;
    setJournalFormMode(true);
    form.hidden=false;
    $("#journalDetail").hidden=true;
    form.elements.title.focus();
   });
   const deleteButton=$("#journalDetail").querySelector("[data-delete-journal]");
   if(deleteButton)deleteButton.addEventListener("click",async()=>{
    const entry=journalEntries.find(item=>String(item.id)===String(selected.id));
    if(!entry||!confirm(`Delete "${entry.title}" from your journal? This cannot be undone.`))return;
    if(!await deleteJournalEntry(entry.id))return;
    selectedJournalEntryId=journalEntries.length?String([...journalEntries].sort((a,b)=>new Date(b.date)-new Date(a.date))[0].id):null;
    editingJournalEntryId=null;
    $("#journalForm").reset();
    $("#journalForm").hidden=true;
    setJournalFormMode(false);
    $("#journalDetail").hidden=false;
    renderJournal();
    toast("Journal entry deleted.");
   });
  }
 }
 if($("#dashboardJournalEntry")&&sorted.length){
  const latest=sorted[0],date=new Date(latest.date);
  $("#dashboardJournalEntry").innerHTML=`<div class="journal-date"><strong>${date.toLocaleDateString("en-US",{day:"2-digit"})}</strong><small>${date.toLocaleDateString("en-US",{month:"short"}).toUpperCase()}</small></div>${entryMarkup(latest)}`;
 }else if($("#dashboardJournalEntry")){$("#dashboardJournalEntry").innerHTML=`<p class="journal-copy">Your plant story starts with a little note.</p>`}
 if($("#journalPlant"))$("#journalPlant").innerHTML=plants.length?plants.map(p=>`<option value="${escapeHTML(p.name)}">${escapeHTML(p.name)}</option>`).join(""):'<option value="">No plants yet</option>';
}

function setJournalFormMode(isEditing){
 $("#journalFormHeading").textContent=isEditing?"Edit journal entry":"Write a journal entry";
 $("#journalSubmitButton").textContent=isEditing?"Save changes":"Save entry";
}

async function waterPlant(id){
 const plant=plants.find(item=>item.id===id);
 if(!plant)return;
 const updated=await updatePlant({...plant,lastWateredAt:new Date().toISOString(),health:Math.min(100,plantWellness(plant)+2)});
 if(!updated)return;
 render();toast(`${plant.name} got a refreshing drink! 💧`);
}
function closePlantMenus(){
 $$(".plant-options-menu").forEach(menu=>menu.remove());
 $$(".plant-grid [data-menu]").forEach(button=>button.setAttribute("aria-expanded","false"));
}
function plantOptions(id,button){
 const row=button.closest(".plant-title-row");
 const existingMenu=row.querySelector(".plant-options-menu");
 if(existingMenu){existingMenu.remove();button.setAttribute("aria-expanded","false");return}
 closePlantMenus();
 const menu=document.createElement("div");
 menu.className="plant-options-menu";
 menu.setAttribute("role","menu");
 menu.innerHTML=`<button type="button" role="menuitem" data-edit-plant="${id}">Edit details</button><button type="button" role="menuitem" class="delete-option" data-delete-plant="${id}">Delete plant</button>`;
 row.append(menu);
 button.setAttribute("aria-expanded","true");
 menu.querySelector("[data-edit-plant]").addEventListener("click",()=>openPlantEditor(id));
 menu.querySelector("[data-delete-plant]").addEventListener("click",async()=>{
  const plant=plants.find(item=>item.id===id);
  if(!plant)return;
  if(confirm(`Delete ${plant.name} from your collection?`)){
   if(!await deletePlant(id))return;
   render();toast(`${plant.name} has been deleted.`);
  }else closePlantMenus();
 });
}
async function addLibraryPlant(name){
 const item=libraryPlants.find(p=>p.name===name);
 if(!item)return;
 const identities=[item.name,item.type].map(value=>value.toLowerCase());
 if(plants.some(plant=>[plant.name,plant.type].some(value=>identities.includes(value.toLowerCase())))){toast(`${item.name} is already in your collection.`);return}
 const created=await createPlant({name:item.name,type:item.type,room:"Living room",emoji:item.emoji,frequency:item.frequency,lastWateredAt:dateDaysAgo(),health:100,light:item.light,notes:item.notes,care:item.care,photo:null});
 if(!created)return;
 render();toast(`${item.name} has joined your plant family! 🌱`);
}

function resetPlantSuggestionSearch(){
 clearTimeout(plantSuggestionTimer);
 plantSuggestionTimer=null;
 if(plantSuggestionController){plantSuggestionController.abort();plantSuggestionController=null}
 plantSuggestionResults=[];
 plantSuggestionQuery="";
 plantSuggestionState="idle";
}

function queuePlantSuggestionSearch(query){
 const normalizedQuery=query.trim().toLowerCase();
 clearTimeout(plantSuggestionTimer);
 if(plantSuggestionController){plantSuggestionController.abort();plantSuggestionController=null}
 plantSuggestionResults=[];
 if(normalizedQuery.length<2){
  plantSuggestionQuery="";
  plantSuggestionState="idle";
  renderPlantGuideSuggestions(query);
  return;
 }
 plantSuggestionQuery=normalizedQuery;
 plantSuggestionState="loading";
 renderPlantGuideSuggestions(query);
 plantSuggestionTimer=setTimeout(()=>searchPlantSuggestions(normalizedQuery),300);
}

async function searchPlantSuggestions(query){
 const controller=new AbortController();
 plantSuggestionController=controller;
 try{
  const results=await searchGBIFPlantSpecies(query,controller.signal,8);
  if(controller.signal.aborted||plantSuggestionController!==controller||$("#plantNameInput").value.trim().toLowerCase()!==query)return;
  plantSuggestionResults=results;
  plantSuggestionState="loaded";
 }catch(error){
  if(controller.signal.aborted||error.name==="AbortError")return;
  console.error("Could not search GBIF plant suggestions",error);
  if(plantSuggestionController!==controller||$("#plantNameInput").value.trim().toLowerCase()!==query)return;
  plantSuggestionState="error";
 }finally{
  if(plantSuggestionController===controller)plantSuggestionController=null;
 }
 renderPlantGuideSuggestions($("#plantNameInput").value);
}

function showPlantModal(title,submitLabel){
 $("#modalTitle").textContent=title;
 $("#plantForm button[type='submit']").innerHTML=`${submitLabel} <span>↗</span>`;
 $("#plantModal").classList.add("open");
 $("#plantModal").setAttribute("aria-hidden","false");
 document.body.style.overflow="hidden";
 setTimeout(()=>$('#plantForm [name="name"]').focus(),50);
}
function removeCustomWaterOption(){
 $("#plantForm [name='watered'] [data-custom-watered]")?.remove();
}
function resetPlantCareLookup(){
 if(plantCareController){plantCareController.abort();plantCareController=null}
 selectedOnlinePlantCare=null;
 const frequency=$("#plantForm [name='frequency']");
 const submit=$("#plantForm button[type='submit']");
 if(frequency)frequency.disabled=false;
 if(submit)submit.disabled=plantPhotoProcessing;
}
function removeCustomPlantFrequencies(){
 $$("#plantForm [name='frequency'] [data-custom-frequency]").forEach(option=>option.remove());
}
function setPlantFrequency(value){
 const frequency=Math.round(Number(value));
 if(!Number.isFinite(frequency)||frequency<1||frequency>90)return false;
 const select=$("#plantForm [name='frequency']");
 let option=Array.from(select.options).find(item=>Number(item.value)===frequency);
 if(!option){
  removeCustomPlantFrequencies();
  option=document.createElement("option");
  option.value=String(frequency);
  option.textContent=`${frequency} days`;
  option.dataset.customFrequency="true";
  select.append(option);
 }
 select.value=String(frequency);
 return true;
}
function clearPlantGuideSelection(){
 selectedPlantGuide=null;
 $("#plantFrequencyField").hidden=false;
 setPlantFrequency(7);
 $("#plantGuideSummary").hidden=true;
 $("#plantNameInput").setAttribute("aria-expanded","false");
}
function renderPlantGuideSuggestions(query){
 const container=$("#plantGuideSuggestions");
 const input=$("#plantNameInput");
 const normalizedQuery=query.trim().toLowerCase();
 if(editingPlantId!==null||!normalizedQuery||(selectedPlantGuide&&normalizedQuery===selectedPlantGuide.name.toLowerCase())){
  container.hidden=true;
  input.setAttribute("aria-expanded","false");
  return;
 }
 const matches=libraryPlants.filter(plant=>`${plant.name} ${plant.type}`.toLowerCase().includes(normalizedQuery));
 const curatedMarkup=matches.map(plant=>{
  const identities=[plant.name,plant.type].map(value=>value.toLowerCase());
  const alreadyAdded=plants.some(item=>[item.name,item.type].some(value=>identities.includes(value.toLowerCase())));
  return `<button class="plant-guide-suggestion" type="button" role="option" aria-selected="false" data-plant-guide="${escapeHTML(plant.name)}" ${alreadyAdded?"disabled":""}><span class="plant-guide-emoji">${escapeHTML(plant.emoji)}</span><span class="plant-guide-copy"><strong>${escapeHTML(plant.name)}</strong><small>${escapeHTML(plant.type)} · ${escapeHTML(plant.light)}</small><span>${escapeHTML(plant.notes)}</span><span class="plant-guide-care">${escapeHTML(plant.care)}</span><small>${escapeHTML(plant.water)} · reminder only; water if the soil is dry</small></span><span class="plant-guide-select">${alreadyAdded?"Already added":"Use guide"}</span></button>`;
 }).join("");
 let onlineMarkup="";
 let statusMessage="";
 if(normalizedQuery.length<2&&!matches.length){
  statusMessage="No curated care guide matches. Type at least 2 letters to search live species; you can still add this plant manually.";
 }else if(normalizedQuery.length>=2){
  if(plantSuggestionQuery!==normalizedQuery||plantSuggestionState==="loading"){
   statusMessage="Searching live plant species…";
  }else if(plantSuggestionState==="error"){
   statusMessage="Live plant search is unavailable right now. You can still add this plant manually.";
  }else if(plantSuggestionState==="loaded"){
   const normalizeName=value=>String(value||"").toLowerCase().replace(/[^a-z0-9]+/g," ").trim();
   const curatedNames=new Set(libraryPlants.flatMap(plant=>[plant.name,plant.type]).map(normalizeName));
   const records=plantSuggestionResults.filter(record=>{
    const identities=[record.commonName,record.canonicalName,record.scientificName];
    return !identities.some(name=>curatedNames.has(normalizeName(name)));
   });
   onlineMarkup=records.map(record=>{
    const vernacularName=(record.vernacularNames||[]).find(item=>item.language==="eng"&&item.vernacularName)?.vernacularName?.split(",")[0].trim();
    const commonName=record.commonName||vernacularName||"";
    const scientificName=record.canonicalName||record.scientificName||"Plant species";
    const name=commonName||scientificName;
    const identities=[commonName,scientificName].filter(Boolean).map(normalizeName);
    const alreadyAdded=plants.some(plant=>[plant.name,plant.type].some(value=>identities.includes(normalizeName(value))));
    return `<button class="plant-guide-suggestion plant-online-suggestion" type="button" role="option" aria-selected="false" data-online-plant="${escapeHTML(String(record.key))}" ${alreadyAdded?"disabled":""}><span class="plant-guide-emoji">🌿</span><span class="plant-guide-copy"><strong>${escapeHTML(name)}</strong><small>${escapeHTML(scientificName)} · GBIF species record</small><span>Family: ${escapeHTML(record.family||"not listed")} · Rank: ${escapeHTML(record.rank||"Species")}</span><small>Plant-care benchmark is checked when selected.</small></span><span class="plant-guide-select">${alreadyAdded?"Already added":"Use species"}</span></button>`;
   }).join("");
   statusMessage=records.length?`${records.length} live species result${records.length===1?"":"s"} · taxonomy only, no care instructions.`:"No additional live species matched. You can still add this plant manually.";
  }
 }
 container.innerHTML=`${curatedMarkup}${onlineMarkup}${statusMessage?`<p class="plant-guide-empty" role="status">${escapeHTML(statusMessage)}</p>`:""}`;
 container.hidden=false;
 input.setAttribute("aria-expanded","true");
 container.querySelectorAll("[data-plant-guide]").forEach(button=>button.addEventListener("click",()=>{
  const guide=libraryPlants.find(plant=>plant.name===button.dataset.plantGuide);
  if(!guide)return;
  resetPlantCareLookup();
  resetPlantSuggestionSearch();
  selectedPlantGuide=guide;
  const form=$("#plantForm");
  form.elements.name.value=guide.name;
  form.elements.type.value=guide.type;
  form.elements.frequency.value=String(guide.frequency);
  form.elements.emoji.value=guide.emoji;
  $("#plantFrequencyField").hidden=true;
  $("#plantGuideSummary").textContent=`Typical indoor baseline with well-draining soil: ${guide.water}. This is a soil-check reminder, not a command to water; water only if the soil is dry.`;
  $("#plantGuideSummary").hidden=false;
  container.hidden=true;
  input.setAttribute("aria-expanded","false");
  renderPlantPhotoPreview();
 }));
 container.querySelectorAll("[data-online-plant]").forEach(button=>button.addEventListener("click",()=>{
  const record=plantSuggestionResults.find(item=>String(item.key)===button.dataset.onlinePlant);
  if(!record)return;
  selectOnlinePlantSuggestion(record);
 }));
}
async function selectOnlinePlantSuggestion(record){
 const vernacularName=(record.vernacularNames||[]).find(item=>item.language==="eng"&&item.vernacularName)?.vernacularName?.split(",")[0].trim();
 const commonName=record.commonName||vernacularName||"";
 const scientificName=record.canonicalName||record.scientificName||"Plant species";
 const form=$("#plantForm");
 const selectedPlantName=commonName||scientificName;
 resetPlantCareLookup();
 clearPlantGuideSelection();
 resetPlantSuggestionSearch();
 form.elements.name.value=selectedPlantName;
 form.elements.type.value=commonName?scientificName:(record.genus||"Plant species");
 form.elements.emoji.value="🌿";
 setPlantFrequency(7);
 $("#plantGuideSummary").textContent="Looking up a species-specific watering benchmark…";
 $("#plantGuideSummary").hidden=false;
 $("#plantGuideSuggestions").hidden=true;
 $("#plantNameInput").setAttribute("aria-expanded","false");
 $("#plantForm [name='frequency']").disabled=true;
 $("#plantForm button[type='submit']").disabled=true;
 renderPlantPhotoPreview();

 const controller=new AbortController();
 plantCareController=controller;
 const params=new URLSearchParams({name:commonName||scientificName,scientificName});
 try{
  const response=await fetch(`plant-care-lookup.php?${params}`,{signal:controller.signal});
  const care=await response.json();
  if(!response.ok)throw new Error(care.error||`Plant-care lookup returned HTTP ${response.status}`);
  if(controller.signal.aborted||plantCareController!==controller||!$("#plantModal").classList.contains("open")||$("#plantNameInput").value!==selectedPlantName)return;
  if(!Number.isInteger(Number(care.recommendedFrequencyDays))||Number(care.recommendedFrequencyDays)<1||Number(care.recommendedFrequencyDays)>90)throw new Error("The care provider did not return a usable watering interval.");
  selectedOnlinePlantCare=care;
  setPlantFrequency(care.recommendedFrequencyDays);
  const benchmark=`${care.benchmarkValue} ${care.benchmarkUnit}`;
  $("#plantGuideSummary").textContent=`${care.source} watering benchmark: every ${benchmark}. Soil-check reminder set to ${care.recommendedFrequencyDays} days; water only if the soil is dry and adjust for your plant's conditions.`;
 }catch(error){
  if(controller.signal.aborted||error.name==="AbortError")return;
  console.error("Could not load a plant-specific watering benchmark",error);
  if(plantCareController!==controller||!$("#plantModal").classList.contains("open"))return;
  setPlantFrequency(7);
  $("#plantGuideSummary").textContent=`Could not load a verified species interval: ${error.message} A 7-day soil-check reminder is only a fallback, not a confirmed watering schedule.`;
 }finally{
  if(plantCareController===controller){
   plantCareController=null;
   $("#plantForm [name='frequency']").disabled=false;
   $("#plantForm button[type='submit']").disabled=plantPhotoProcessing;
  }
 }
}
function openModal(){
 plantPhotoSelectionId++;
 plantPhotoProcessing=false;
 editingPlantId=null;
 resetPlantCareLookup();
 resetPlantSuggestionSearch();
 removeCustomPlantFrequencies();
 clearPlantGuideSelection();
 pendingPlantPhoto="";
 removeCustomWaterOption();
 $("#plantForm").reset();
 $("#plantGuideSuggestions").hidden=true;
 renderPlantPhotoPreview();
 showPlantModal("Add a new plant","Add to my jungle");
}
function openPlantEditor(id){
 const plant=plants.find(item=>item.id===id);
 if(!plant){toast("That plant could not be found.");return}
 closePlantMenus();
 resetPlantCareLookup();
 resetPlantSuggestionSearch();
 removeCustomPlantFrequencies();
 editingPlantId=id;
 clearPlantGuideSelection();
 $("#plantGuideSuggestions").hidden=true;
 removeCustomWaterOption();
 const form=$("#plantForm");
 form.elements.name.value=plant.name;
 form.elements.type.value=plant.type||"";
 form.elements.room.value=plant.room;
 setPlantFrequency(plant.frequency);
 const watered=form.elements.watered;
 const daysSince=daysSinceWatered(plant);
 if(!Array.from(watered.options).some(option=>Number(option.value)===daysSince)){
  const option=document.createElement("option");
  option.value=String(daysSince);
  option.textContent=`${daysSince} days ago`;
  option.dataset.customWatered="true";
  watered.append(option);
 }
 watered.value=String(daysSince);
 form.elements.emoji.value=plant.emoji;
 pendingPlantPhoto=plant.photo||"";
 renderPlantPhotoPreview();
 showPlantModal("Edit plant details","Save changes");
}
function closeModal(){
 plantPhotoSelectionId++;
 plantPhotoProcessing=false;
 resetPlantCareLookup();
 resetPlantSuggestionSearch();
 removeCustomPlantFrequencies();
 $("#plantModal").classList.remove("open");
 $("#plantModal").setAttribute("aria-hidden","true");
 document.body.style.overflow="";
 $("#plantForm").reset();
 clearPlantGuideSelection();
 $("#plantGuideSuggestions").hidden=true;
 pendingPlantPhoto="";
 renderPlantPhotoPreview();
 removeCustomWaterOption();
 editingPlantId=null;
}
function openProfileModal(){
 profilePhotoSelectionId++;
 profilePhotoProcessing=false;
 const form=$("#profileForm");
 form.elements.name.value=profile.name;
 form.elements.email.value=profile.email;
 form.elements.bio.value=profile.bio||"";
 pendingProfilePhoto=profile.photo;
 updateProfilePreview();
 $("#profileModal").classList.add("open");
 $("#profileModal").setAttribute("aria-hidden","false");
 document.body.style.overflow="hidden";
 setTimeout(()=>form.elements.name.focus(),50);
}
function closeProfileModal(){
 profilePhotoSelectionId++;
 profilePhotoProcessing=false;
 $("#profileModal").classList.remove("open");
 $("#profileModal").setAttribute("aria-hidden","true");
 document.body.style.overflow="";
 $("#profileForm button[type='submit']").disabled=false;
 pendingProfilePhoto=profile.photo;
 $("#profileForm").reset();
}
function openSettingsModal(){
 const form=$("#settingsForm");
 form.elements.theme.value=settings.theme;
 form.elements.startPage.value=settings.startPage;
 $("#settingsModal").classList.add("open");
 $("#settingsModal").setAttribute("aria-hidden","false");
 document.body.style.overflow="hidden";
 setTimeout(()=>form.elements.theme.focus(),50);
}
function closeSettingsModal(){
 $("#settingsModal").classList.remove("open");
 $("#settingsModal").setAttribute("aria-hidden","true");
 document.body.style.overflow="";
}
$("#plantForm").addEventListener("submit",async e=>{
 e.preventDefault();
 if(plantPhotoProcessing){toast("Please wait for the photo to finish preparing.");return}
 if(plantCareController){toast("Please wait for the plant-care lookup to finish.");return}
 const form=new FormData(e.currentTarget);
 const name=form.get("name").trim();
 if(!name)return;
 const careGuide=editingPlantId===null&&selectedPlantGuide&&selectedPlantGuide.name.toLowerCase()===name.toLowerCase()?selectedPlantGuide:null;
 const updates={name,type:form.get("type").trim()||"A new leafy friend",room:form.get("room"),emoji:form.get("emoji"),frequency:careGuide?careGuide.frequency:Number(form.get("frequency")),lastWateredAt:dateDaysAgo(Number(form.get("watered"))),photo:pendingPlantPhoto};
 if(careGuide){updates.light=careGuide.light;updates.notes=careGuide.notes;updates.care=careGuide.care}
 else if(editingPlantId===null&&selectedOnlinePlantCare){
  updates.light=selectedOnlinePlantCare.light||"Indirect light";
  updates.notes=`Care benchmark from ${selectedOnlinePlantCare.source}. Check soil and adjust for growing conditions.`;
  updates.care=`Watering benchmark: every ${selectedOnlinePlantCare.benchmarkValue} ${selectedOnlinePlantCare.benchmarkUnit}.`;
 }
 const submitButton=$("#plantForm button[type='submit']");
 submitButton.disabled=true;
 try{
  if(editingPlantId!==null){
   const plant=plants.find(item=>item.id===editingPlantId);
   if(!plant){toast("That plant could not be found. Please reopen its options.");closeModal();return}
   const saved=await updatePlant({...plant,...updates});
   if(!saved)return;
   closeModal();render();toast(`${name} has been updated.`);
  }else{
   const created=await createPlant({...updates,health:100,light:updates.light||"Indirect light",notes:updates.notes||"Your plant journey starts here.",care:updates.care||""});
   if(!created)return;
   closeModal();render();toast(`${name} has joined your plant family! 🌱`);
  }
 }finally{
  submitButton.disabled=plantPhotoProcessing||Boolean(plantCareController);
 }
});
$("#plantNameInput").addEventListener("input",e=>{
 const name=e.currentTarget.value.trim().toLowerCase();
 if(plantCareController||selectedOnlinePlantCare){
  resetPlantCareLookup();
  setPlantFrequency(7);
  $("#plantGuideSummary").hidden=true;
 }
 if(selectedPlantGuide&&selectedPlantGuide.name.toLowerCase()!==name)clearPlantGuideSelection();
 queuePlantSuggestionSearch(name);
});
$("#plantForm [name='emoji']").addEventListener("input",()=>{if(!pendingPlantPhoto)renderPlantPhotoPreview()});
$("#plantPhotoInput").addEventListener("change",async e=>{
 const file=e.currentTarget.files[0];
 e.currentTarget.value="";
 if(!file)return;
 const selectionId=++plantPhotoSelectionId;
 let photoError=null;
 plantPhotoProcessing=true;
 $("#plantForm button[type='submit']").disabled=true;
 $("#plantPhotoStatus").textContent="Preparing photo…";
 try{
  const photo=await preparePhoto(file);
  if(selectionId!==plantPhotoSelectionId)return;
  pendingPlantPhoto=photo;
  renderPlantPhotoPreview();
 }catch(error){
  if(selectionId!==plantPhotoSelectionId)return;
  photoError=error;
  console.error("Could not prepare plant photo",error);
  toast(error.message);
 }finally{
  if(selectionId===plantPhotoSelectionId){
   plantPhotoProcessing=false;
   const status=$("#plantPhotoStatus");
   if(status)status.textContent=photoError?photoError.message:pendingPlantPhoto?"Photo ready. Save the plant to keep it.":"PNG, JPG, WEBP, or GIF · up to 5 MB";
   $("#plantForm button[type='submit']").disabled=Boolean(plantCareController);
  }
 }
});
$("#removePlantPhoto").addEventListener("click",()=>{
 plantPhotoSelectionId++;
 plantPhotoProcessing=false;
 pendingPlantPhoto="";
 renderPlantPhotoPreview();
 $("#plantForm button[type='submit']").disabled=Boolean(plantCareController);
});
["#addPlantTop","#addPlantRound","#addPlantPage"].forEach(s=>{const button=$(s);if(button)button.addEventListener("click",openModal)});
$("#closeModal").addEventListener("click",closeModal);$("#cancelModal").addEventListener("click",closeModal);
$("#plantModal").addEventListener("click",e=>{if(e.target.id==="plantModal")closeModal()});
$("#profileBtn").addEventListener("click",openProfileModal);
$("#profileOptionsBtn").addEventListener("click",openProfileModal);
$("#closeProfileModal").addEventListener("click",closeProfileModal);
$("#cancelProfileModal").addEventListener("click",closeProfileModal);
$("#profileModal").addEventListener("click",e=>{if(e.target.id==="profileModal")closeProfileModal()});
$("#profileForm [name='name']").addEventListener("input",updateProfilePreview);
$("#removeProfilePhoto").addEventListener("click",()=>{
 profilePhotoSelectionId++;
 profilePhotoProcessing=false;
 pendingProfilePhoto="";
 $("#profileForm button[type='submit']").disabled=false;
 updateProfilePreview();
});
$("#profilePhotoInput").addEventListener("change",async e=>{
 const file=e.currentTarget.files[0];
 e.currentTarget.value="";
 if(!file)return;
 const selectionId=++profilePhotoSelectionId;
 profilePhotoProcessing=true;
 $("#profileForm button[type='submit']").disabled=true;
 try{
  const photo=await preparePhoto(file);
  if(selectionId!==profilePhotoSelectionId)return;
  pendingProfilePhoto=photo;
  updateProfilePreview();
 }catch(error){
  if(selectionId!==profilePhotoSelectionId)return;
  console.error("Could not prepare profile photo",error);
  toast(error.message);
 }finally{
  if(selectionId===profilePhotoSelectionId){
   profilePhotoProcessing=false;
   $("#profileForm button[type='submit']").disabled=false;
  }
 }
});
$("#profileForm").addEventListener("submit",async e=>{
 e.preventDefault();
 if(profilePhotoProcessing){toast("Please wait for the photo to finish preparing.");return}
 const submitButton=$("#profileForm button[type='submit']");
 submitButton.disabled=true;
 try{
  const form=new FormData(e.currentTarget);
  let nextProfile={name:form.get("name").trim(),email:form.get("email").trim(),bio:form.get("bio").trim(),photo:pendingProfilePhoto};
  try{
   const account=await window.PlantPalAuth.updateProfile({name:nextProfile.name,email:nextProfile.email});
   nextProfile={...nextProfile,name:account.name,email:account.email};
  }catch(error){console.error("Could not update account profile",error);toast(`Could not save your account details. ${error.message}`);return}
  profile=nextProfile;
  try{localStorage.setItem("plantpal_profile",JSON.stringify(nextProfile))}
  catch(error){console.error("Could not save profile preferences",error);renderProfile();renderGreeting();closeProfileModal();toast("Your account details were saved, but your local profile photo and bio could not be saved.");return}
  renderProfile();renderGreeting();closeProfileModal();
  toast("Your profile has been updated.");
 }finally{
  submitButton.disabled=profilePhotoProcessing;
 }
});
$("#settingsBtn").addEventListener("click",openSettingsModal);
$("#closeSettingsModal").addEventListener("click",closeSettingsModal);
$("#cancelSettingsModal").addEventListener("click",closeSettingsModal);
$("#settingsModal").addEventListener("click",e=>{if(e.target.id==="settingsModal")closeSettingsModal()});
if($("#weatherLocationButton"))$("#weatherLocationButton").addEventListener("click",openWeatherModal);
$("#closeWeatherModal").addEventListener("click",closeWeatherModal);
$("#cancelWeatherModal").addEventListener("click",closeWeatherModal);
$("#weatherModal").addEventListener("click",e=>{if(e.target.id==="weatherModal")closeWeatherModal()});
$("#weatherCityForm").addEventListener("submit",e=>{
 e.preventDefault();
 const city=String(new FormData(e.currentTarget).get("city")||"").trim();
 if(city)loadWeather(city,true);
});
$("#signOutBtn").addEventListener("click",async()=>{
 closeSettingsModal();
 try{await window.PlantPalAuth.signOut()}
 catch(error){console.error("Could not sign out",error);toast(`Could not sign out. ${error.message}`)}
});
$("#resetSettings").addEventListener("click",()=>{$("#settingsForm").elements.theme.value="light";$("#settingsForm").elements.startPage.value="dashboard";toast("Default preferences selected. Save to apply them.")});
$("#settingsForm").addEventListener("submit",e=>{
 e.preventDefault();
 const form=new FormData(e.currentTarget);
 const nextSettings={theme:form.get("theme"),startPage:form.get("startPage")};
 try{localStorage.setItem("plantpal_settings",JSON.stringify(nextSettings))}
 catch(error){console.error("Could not save settings",error);toast("Could not save your settings. Please try again.");return}
 settings=nextSettings;
 applyTheme(settings.theme);
 closeSettingsModal();
 toast("Your settings have been saved.");
});
document.addEventListener("keydown",e=>{if(e.key==="Escape"){closeModal();closeProfileModal();closeSettingsModal();closeWeatherModal();closePlantMenus()}if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==="k"){e.preventDefault();const searchInput=$("#librarySearchInput")||$("#searchInput");if(searchInput)searchInput.focus()}});
if($("#searchInput"))$("#searchInput").addEventListener("input",renderPlants);
if($("#librarySearchInput"))$("#librarySearchInput").addEventListener("input",queueOnlineLibrarySearch);
document.addEventListener("click",e=>{
 const filter=e.target.closest("button[data-filter]");
 if(filter){activeFilter=filter.dataset.filter;$$("[data-filter]").forEach(button=>button.classList.toggle("selected",button.dataset.filter===activeFilter));renderPlants()}
 const libraryButton=e.target.closest("button[data-library-filter]");
 if(libraryButton){libraryFilter=libraryButton.dataset.libraryFilter;$$("[data-library-filter]").forEach(button=>button.classList.toggle("selected",button===libraryButton));renderLibrary()}
 if(!e.target.closest(".plant-title-row"))closePlantMenus();
});
if($("#addJournalEntry"))$("#addJournalEntry").addEventListener("click",()=>{editingJournalEntryId=null;$("#journalForm").reset();setJournalFormMode(false);$("#journalDetail").hidden=true;$("#journalForm").hidden=false;$("#journalForm [name='title']").focus()});
if($("#cancelJournalEntry"))$("#cancelJournalEntry").addEventListener("click",()=>{editingJournalEntryId=null;$("#journalForm").reset();setJournalFormMode(false);$("#journalForm").hidden=true;$("#journalDetail").hidden=false;renderJournal()});
if($("#journalForm"))$("#journalForm").addEventListener("submit",async e=>{
 e.preventDefault();
 const journalForm=e.currentTarget;
 const form=new FormData(journalForm);
 const wasEditing=editingJournalEntryId!==null;
 let saved;
 if(wasEditing){
  const entry=journalEntries.find(item=>String(item.id)===editingJournalEntryId);
  if(!entry){toast("This journal entry is no longer available.");return}
  saved=await updateJournalEntry({...entry,title:form.get("title").trim(),plant:form.get("plant"),note:form.get("note").trim()});
 }else{
  saved=await createJournalEntry({title:form.get("title").trim(),plant:form.get("plant"),note:form.get("note").trim(),date:new Date().toISOString()});
 }
 if(!saved)return;
 selectedJournalEntryId=String(saved.id);
 editingJournalEntryId=null;
 journalForm.reset();
 journalForm.hidden=true;
 $("#journalDetail").hidden=false;
 setJournalFormMode(false);
 renderJournal();
 toast(wasEditing?"Your journal entry has been updated.":"Your journal entry has been saved ✨");
});

function goView(view,query=""){
 if(!pageFiles[view])view="dashboard";
 window.location.href=`${pageFiles[view]}?nav=1${query?`&${query}`:""}`;
}
$$("[data-go]").forEach(b=>b.addEventListener("click",()=>goView(b.dataset.go)));
$("#mobileMenu").addEventListener("click",()=>$("#sidebar").classList.toggle("open"));
$("#notificationBtn").addEventListener("click",()=>toast("You're all caught up. Keep growing! ✳"));
if($("#todayLabel"))$("#todayLabel").textContent=new Date().toLocaleDateString("en-US",{weekday:"long",month:"long",day:"numeric"}).toUpperCase();

async function startPlantPal(){
 const session=await window.PlantPalAuth.ready;
 if(!session.authenticated)return;
 try{
  profile={...profile,name:session.user.name,email:session.user.email};
  const journalData=await window.PlantPalAuth.request("api/journal.php",{
   method:"POST",
   body:{action:"initialize",entries:legacyJournalEntries}
  });
  journalEntries=journalData.entries;
  try{localStorage.removeItem("plantpal_journal")}
  catch(error){console.error("Could not remove the imported browser journal",error);toast("Your journal was imported, but its old browser copy could not be removed.")}
  const wishlistData=await window.PlantPalAuth.request("api/wishlist.php",{
   method:"POST",
   body:{action:"initialize",items:legacyWishlistItems}
  });
  wishlistItems=wishlistData.items;
  try{localStorage.removeItem("plantpal_wishlist")}
  catch(error){console.error("Could not remove the imported browser wishlist",error);toast("Your wishlist was imported, but its old browser copy could not be removed.")}
  const collection=await window.PlantPalAuth.request("api/plants.php");
  plants=collection.plants;
  if(!collection.initialized){
   const initialized=await window.PlantPalAuth.request("api/plants.php",{
    method:"POST",
    body:{action:"initialize",plants:legacyPlantsForImport}
   });
   plants=initialized.plants;
   if(initialized.imported){
    try{localStorage.removeItem("plantpal_plants")}
    catch(error){console.error("Could not remove the imported browser plant copy",error);toast("Your plants were imported, but the old browser copy could not be removed.")}
   }
  }
  renderProfile();renderGreeting();render();
  applyTheme(settings.theme);
  if(weatherLocation&&$("#weatherPill")){
   const savedLocation={...weatherLocation,latitude:Number(weatherLocation.latitude),longitude:Number(weatherLocation.longitude)};
   if(Number.isFinite(savedLocation.latitude)&&Number.isFinite(savedLocation.longitude)){
    loadWeather(savedLocation);
    window.setInterval(()=>{if(weatherLocation)loadWeather(weatherLocation)},15*60*1000);
   }else{
    console.error("The saved PlantPal weather location is invalid");
    $("#weatherSummary").textContent="Saved city is invalid · choose a city";
    $("#weatherPill").title="The saved weather city is invalid. Set it again to continue.";
   }
  }
  window.PlantPalAuth.activateApp();
  const startupPage=document.body.dataset.page||"dashboard";
  const currentUrl=new URL(window.location.href);
  const afterLogin=currentUrl.searchParams.get("afterLogin")==="1";
  if(afterLogin){
   currentUrl.searchParams.delete("afterLogin");
   window.history.replaceState(null,"",currentUrl.toString());
  }
  const isInAppNavigation=new URLSearchParams(window.location.search).get("nav")==="1";
  if(settings.startPage!=="dashboard"&&(afterLogin||(startupPage==="dashboard"&&!isInAppNavigation)))window.location.replace(pageFiles[settings.startPage]);
 }catch(error){
  console.error("Could not load PlantPal data",error);
  window.PlantPalAuth.showStartupError(error.message);
 }
}
startPlantPal();

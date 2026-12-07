(() => {
 const body=document.body;
 const loader=document.createElement("div");
 loader.className="app-loader";
 loader.setAttribute("role","status");
 loader.setAttribute("aria-live","polite");
 loader.innerHTML='<span class="auth-brand-mark">🌿</span><strong>plantpal</strong><span class="auth-spinner" aria-hidden="true"></span><p>Checking your account...</p>';

 const screen=document.createElement("section");
 screen.className="auth-screen";
 screen.setAttribute("aria-label","Sign in to PlantPal");
 screen.innerHTML='<div class="auth-card"><div class="auth-brand"><span class="auth-brand-mark">🌿</span><span><strong>plantpal</strong><small>grow at your own pace</small></span></div><p class="auth-eyebrow">WELCOME TO YOUR GREEN SPACE</p><h1 id="authTitle">Sign in</h1><p class="auth-intro" id="authIntro">Sign in to your PlantPal account.</p><p class="auth-error" id="authStartupError" role="alert" hidden></p><form id="accountForm"><label class="auth-field" id="authNameField" hidden>Name<input name="name" type="text" autocomplete="name" maxlength="70"></label><label class="auth-field">Email address<input name="email" type="email" autocomplete="username" maxlength="254" placeholder="you@example.com" required></label><label class="auth-field">Password<input name="password" type="password" autocomplete="current-password" minlength="8" maxlength="72" placeholder="At least 8 characters" required></label><p class="auth-error" id="authError" role="alert" hidden></p><button class="button button-primary auth-submit" id="authSubmit" type="submit">Sign in <span>↗</span></button></form><p class="auth-mode-prompt" id="authModePrompt">New to PlantPal? <button class="text-link" id="authModeToggle" type="button">Create an account</button></p><button class="button button-quiet auth-retry" id="authRetry" type="button" hidden>Retry loading PlantPal</button><p class="auth-footer">Your plants are saved to your PlantPal account.</p></div>';
 body.append(loader,screen);

 const form=screen.querySelector("#accountForm");
 const nameField=screen.querySelector("#authNameField");
 const errorMessage=screen.querySelector("#authError");
 const startupError=screen.querySelector("#authStartupError");
 const submitButton=screen.querySelector("#authSubmit");
 const modeToggle=screen.querySelector("#authModeToggle");
 const modePrompt=screen.querySelector("#authModePrompt");
 const retryButton=screen.querySelector("#authRetry");
 let registrationMode=false;
 let csrfToken="";
 let currentUser=null;

 async function request(url,options={}){
  const method=options.method||"GET";
  const headers={Accept:"application/json"};
  const requestOptions={method,credentials:"same-origin",headers};
  if(Object.prototype.hasOwnProperty.call(options,"body")){
   headers["Content-Type"]="application/json";
   headers["X-CSRF-Token"]=csrfToken;
   requestOptions.body=JSON.stringify(options.body);
  }
  const response=await fetch(url,requestOptions);
  const raw=await response.text();
  let payload;
  try{payload=JSON.parse(raw)}
  catch(error){throw new Error("The server returned an invalid response. Check the PHP error log.")}
  if(!response.ok)throw new Error(payload.error||`The request failed with HTTP ${response.status}.`);
  return payload;
 }

 function showSignIn(message=""){
  loader.remove();
  body.classList.remove("auth-starting");
  body.classList.add("auth-locked");
  screen.classList.add("open");
  form.hidden=false;
  modePrompt.hidden=false;
  retryButton.hidden=true;
  errorMessage.textContent=message;
  errorMessage.hidden=!message;
  startupError.hidden=true;
  screen.querySelector('[name="email"]').focus();
 }

 function setRegistrationMode(enabled){
  registrationMode=enabled;
  nameField.hidden=!enabled;
  nameField.querySelector("input").required=enabled;
  screen.querySelector("#authTitle").textContent=enabled?"Create your account":"Sign in";
  screen.querySelector("#authIntro").textContent=enabled?"Create an account to save your plants.":"Sign in to your PlantPal account.";
  submitButton.innerHTML=enabled?'Create account <span>↗</span>':'Sign in <span>↗</span>';
  screen.querySelector('[name="password"]').autocomplete=enabled?"new-password":"current-password";
  modePrompt.firstChild.textContent=enabled?"Already have an account? ":"New to PlantPal? ";
  modeToggle.textContent=enabled?"Sign in":"Create an account";
  errorMessage.hidden=true;
 }

 const ready=(async()=>{
  try{
   const session=await request("api/auth.php");
   csrfToken=session.csrfToken;
   currentUser=session.user;
   if(!session.authenticated)showSignIn();
   return session;
  }catch(error){
   console.error("Could not check the PlantPal account session",error);
   showSignIn(error.message);
   return {authenticated:false,user:null,error};
  }
 })();

 modeToggle.addEventListener("click",()=>setRegistrationMode(!registrationMode));
 retryButton.addEventListener("click",()=>window.location.reload());
 form.addEventListener("submit",async event=>{
  event.preventDefault();
  const values=new FormData(form);
  const payload={
   action:registrationMode?"register":"login",
   email:String(values.get("email")||"").trim(),
   password:String(values.get("password")||"")
  };
  if(registrationMode)payload.name=String(values.get("name")||"").trim();
  errorMessage.hidden=true;
  submitButton.disabled=true;
  try{
   const session=await request("api/auth.php",{method:"POST",body:payload});
   csrfToken=session.csrfToken||csrfToken;
   currentUser=session.user;
   const nextUrl=new URL(window.location.href);
   nextUrl.searchParams.set("afterLogin","1");
   window.location.replace(nextUrl.toString());
  }catch(error){
   console.error("PlantPal account request failed",error);
   errorMessage.textContent=error.message;
   errorMessage.hidden=false;
  }finally{
   submitButton.disabled=false;
  }
 });

 const auth={
  ready,
  request,
  activateApp(){
   loader.remove();
   screen.classList.remove("open");
   body.classList.remove("auth-starting","auth-locked");
  },
  showStartupError(message){
   showSignIn(message);
   startupError.textContent=message;
   startupError.hidden=false;
   form.hidden=true;
   modePrompt.hidden=true;
   retryButton.hidden=false;
  },
  async updateProfile(profile){
   const result=await request("api/auth.php",{method:"POST",body:{action:"profile",...profile}});
   currentUser=result.user;
   return result.user;
  },
  async signOut(){
   await request("api/auth.php",{method:"POST",body:{action:"logout"}});
   currentUser=null;
   window.location.reload();
  }
 };
 Object.defineProperty(auth,"user",{get:()=>currentUser});
 window.PlantPalAuth=Object.freeze(auth);
})();

// Front-end demonstration only. Replace with secure server-side authentication before deployment.
function showToast(message){
 const toast=document.getElementById("toast");toast.textContent=message;toast.classList.add("show");
 clearTimeout(window.loginToastTimer);window.loginToastTimer=setTimeout(()=>toast.classList.remove("show"),3000);
}
document.addEventListener("DOMContentLoaded",()=>{
 document.getElementById("year").textContent=new Date().getFullYear();
 const password=document.getElementById("password"),toggle=document.getElementById("togglePassword");
 toggle.addEventListener("click",()=>{const show=password.type==="password";password.type=show?"text":"password";toggle.textContent=show?"Hide":"Show";});
 document.getElementById("forgotPassword").addEventListener("click",()=>showToast("Password recovery will be connected when the backend is implemented."));
 document.getElementById("loginForm").addEventListener("submit",event=>{
  event.preventDefault();
  const email=document.getElementById("email").value.trim(),pass=password.value,error=document.getElementById("loginError");
  error.classList.remove("show");
  if(!email||!pass){error.textContent="Please enter both your email address and password.";error.classList.add("show");return;}
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){error.textContent="Please enter a valid email address.";error.classList.add("show");return;}
  // Prototype: accepts any non-empty password. This does not authenticate or secure the admin pages.
  const button=document.getElementById("submitButton");button.disabled=true;button.textContent="Signing in...";
  sessionStorage.setItem("adminPanelDemoSession","active");
  if(document.getElementById("remember").checked)sessionStorage.setItem("adminPanelRememberDemo","true");
  showToast("Demo sign-in successful. Opening your dashboard...");
  setTimeout(()=>window.location.href="dashboard.html",650);
 });
});
console.log("AUTH.JS CARGADO");

import { supabase } from "./supabase.js";

const tabLogin = document.getElementById("tab-login");
const tabRegister = document.getElementById("tab-register");

const loginForm = document.getElementById("login-form");
const registerForm = document.getElementById("register-form");
const errorMsg = document.getElementById("error-msg");

// Tabs
tabLogin.onclick = () => {
  tabLogin.classList.add("active");
  tabRegister.classList.remove("active");
  loginForm.classList.remove("hidden");
  registerForm.classList.add("hidden");
  errorMsg.textContent = "";
};

tabRegister.onclick = () => {
  tabRegister.classList.add("active");
  tabLogin.classList.remove("active");
  registerForm.classList.remove("hidden");
  loginForm.classList.add("hidden");
  errorMsg.textContent = "";
};

// Helpers
function validar(code, pin) {
  if (!/^[A-Za-z]{3}$/.test(code)) return "El código debe ser de 3 letras";
  if (!/^\d{4}$/.test(pin)) return "El PIN debe ser de 4 dígitos";
  return null;
}

function validarNombre(name) {
  if (!name || name.trim().length < 2) {
    return "El nombre debe tener al menos 2 letras";
  }
  return null;
}

// LOGIN
loginForm.onsubmit = async (e) => {
  e.preventDefault();

  const code = document.getElementById("login-code").value.toUpperCase();
  const pin = document.getElementById("login-pin").value;

  const error = validar(code, pin);
  if (error) return errorMsg.textContent = error;

    const { data, error: err } = await supabase
    .from("users")
    .select("*")
    .eq("username", code)
    .eq("pin", pin)
    .single();


  if (err || !data) {
    errorMsg.textContent = "Credenciales incorrectas";
    return;
  }

  function validarNombre(name) {
  if (!name || name.trim().length < 2) {
    return "El nombre debe tener al menos 2 letras";
  }
  return null;
}

  localStorage.setItem("user", JSON.stringify(data));
  window.location.href = "welcome.html";
};

// REGISTRO
registerForm.onsubmit = async (e) => {
  e.preventDefault();
  console.log("CLICK EN REGISTRO");

    const code = document.getElementById("register-code").value.toUpperCase();
    const pin = document.getElementById("register-pin").value;
    const name = document.getElementById("register-name").value.trim();

    let error = validar(code, pin);
    if (error) return errorMsg.textContent = error;

    error = validarNombre(name);
    if (error) return errorMsg.textContent = error;

    const { data, error: insertError } = await supabase
        .from("users")
        .insert({
            username: code,
            pin: pin,
            display_name: name
        })
  .select();



  if (insertError) {
    errorMsg.textContent = "Ese código ya existe";
    return;
  }

  alert("Registro exitoso 🎉 Ahora puedes ingresar");
  tabLogin.click();
};

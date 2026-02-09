const user = JSON.parse(localStorage.getItem("user"));

if (!user) {
  window.location.href = "index.html";
}

const title = document.getElementById("welcome-title");
title.textContent = `Bienvenido, ${user.display_name} 🎉`;

document.getElementById("go-nominations").onclick = () => {
  window.location.href = "nominations.html";
};

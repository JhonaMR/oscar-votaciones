console.log("VOTE.JS CARGADO");

import { supabase } from "./supabase.js";

/* ---------------------------
   DOM
---------------------------- */
const titleEl = document.getElementById("category-title");
const nomineesContainer = document.getElementById("nominees");
const prevBtn = document.getElementById("prev-btn");
const nextBtn = document.getElementById("next-btn");
const progressBar = document.getElementById("progress-bar");
const progressText = document.getElementById("progress-text");

/* ---------------------------
   USER
---------------------------- */
const user = JSON.parse(localStorage.getItem("user"));

if (!user) {
  alert("Usuario no encontrado");
  window.location.href = "index.html";
}

/* ---------------------------
   STATE
---------------------------- */
let categories = [];
let currentIndex = 0;
let selectedVotes = {}; // category_id -> nomination_id

/* ---------------------------
   INIT
---------------------------- */
(async () => {
  await ensureUserExists();
  await loadUserVotes();
  await loadCategories();
})();

/* ---------------------------
   ENSURE USER EXISTS
---------------------------- */
async function ensureUserExists() {
  const { data, error } = await supabase
    .from("users")
    .select("id")
    .eq("id", user.id)
    .single();

  if (!data) {
    const { error: insertError } = await supabase
      .from("users")
      .insert({
        id: user.id,
        username: user.username,
        display_name: user.display_name,
        pin: user.pin
      });

    if (insertError) {
      console.error("❌ Error creando usuario:", insertError);
    } else {
      console.log("✅ Usuario creado en Supabase");
    }
  } else {
    console.log("✅ Usuario ya existe");
  }
}

/* ---------------------------
   LOAD USER VOTES
---------------------------- */
async function loadUserVotes() {
  const { data, error } = await supabase
    .from("votes")
    .select("category_id, nomination_id")
    .eq("user_id", user.id);

  if (error) {
    console.error("❌ Error cargando votos:", error);
    return;
  }

  data.forEach(vote => {
    selectedVotes[vote.category_id] = vote.nomination_id;
  });

  console.log("🗳️ Votos cargados:", selectedVotes);
}

/* ---------------------------
   LOAD CATEGORIES
---------------------------- */
async function loadCategories() {
  const { data, error } = await supabase
    .from("categories")
    .select("id, name")
    .order("order_index", { ascending: true });

  if (error) {
    console.error("❌ Error cargando categorías:", error);
    return;
  }

  categories = data;
  loadCategory();
}

/* ---------------------------
   LOAD CATEGORY
---------------------------- */
async function loadCategory() {
  const category = categories[currentIndex];

  titleEl.textContent = category.name;
  nomineesContainer.innerHTML = "";
  nextBtn.disabled = false;

  updateProgress();

  const { data: nominations, error } = await supabase
    .from("nominations")
    .select(`
      id,
      nominee_name,
      movies (
        title,
        poster_url
      )
    `)
    .eq("category_id", category.id);

  if (error) {
    console.error("❌ Error cargando nominaciones:", error);
    return;
  }

  nominations.forEach(nomination => {
    const card = document.createElement("div");
    card.className = "nominee-card";

    const poster = nomination.movies?.poster_url;

    card.innerHTML = `
      <div class="card-poster">
        ${
          poster
            ? `<img src="${poster}" alt="${nomination.movies.title}">`
            : `<div class="poster-placeholder">🎬</div>`
        }
      </div>
      <div class="card-info">
        <h3>${nomination.nominee_name ?? nomination.movies.title}</h3>
        ${
          nomination.nominee_name
            ? `<p class="movie-name">${nomination.movies.title}</p>`
            : ""
        }
      </div>
    `;

    card.onclick = () =>
      selectNominee(category.id, nomination.id, card);

    if (selectedVotes[category.id] === nomination.id) {
      card.classList.add("selected");
    }

    nomineesContainer.appendChild(card);
  });
}

/* ---------------------------
   SELECT
---------------------------- */
async function selectNominee(categoryId, nominationId, card) {
  selectedVotes[categoryId] = nominationId;

  document.querySelectorAll(".nominee-card").forEach(c => {
    c.classList.remove("selected");
    c.classList.add("dimmed");
  });

  card.classList.remove("dimmed");
  card.classList.add("selected");

  await saveVote(categoryId, nominationId);
}

/* ---------------------------
   SAVE VOTE
---------------------------- */
async function saveVote(categoryId, nominationId) {
  const { error } = await supabase
    .from("votes")
    .upsert(
      {
        user_id: user.id,
        category_id: categoryId,
        nomination_id: nominationId
      },
      { onConflict: "user_id,category_id" }
    );

  if (error) {
    console.error("❌ Error guardando voto:", error);
  } else {
    console.log("✅ Voto guardado");
  }
}

/* ---------------------------
   NAVIGATION
---------------------------- */
nextBtn.onclick = () => {
  if (currentIndex < categories.length - 1) {
    currentIndex++;
    loadCategory();
  }
};

prevBtn.onclick = () => {
  if (currentIndex > 0) {
    currentIndex--;
    loadCategory();
  }
};

/* ---------------------------
   PROGRESS
---------------------------- */
function updateProgress() {
  const percent = ((currentIndex + 1) / categories.length) * 100;
  progressBar.style.width = percent + "%";
  progressText.textContent = `${currentIndex + 1} de ${categories.length}`;
}

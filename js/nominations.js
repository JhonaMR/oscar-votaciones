import { supabase } from "./supabase.js";

console.log("NOMINATIONS.JS CARGADO");

const container = document.getElementById("movies-container");

const user = JSON.parse(localStorage.getItem("user"));
if (!user) {
  window.location.href = "index.html";
}

// Cargar películas + feedback
async function loadMovies() {

  // 1. Películas ordenadas por nominaciones
  const { data: movies, error } = await supabase
    .from("movies")
    .select(`
      id,
      title,
      poster_url,
      nominations ( id )
    `);

  if (error) {
    console.error(error);
    return;
  }

  // Ordenar manualmente por cantidad de nominaciones
  movies.sort((a, b) => b.nominations.length - a.nominations.length);

  // 2. Feedback del usuario
  const { data: feedback } = await supabase
    .from("movie_feedback")
    .select("*")
    .eq("user_id", user.id);

  renderMovies(movies, feedback || []);
}

function renderMovies(movies, feedback) {
  container.innerHTML = "";

  movies.forEach(movie => {

    const saved = feedback.find(f => f.movie_id === movie.id) || {};

    const card = document.createElement("div");
    card.className = "movie-card";

    card.innerHTML = `
      <img class="movie-poster" src="${movie.poster_url}" alt="${movie.title}">

      <div class="movie-header">
        <div class="movie-title">${movie.title}</div>
        <div class="movie-nominations">
          ${movie.nominations.length} nominaciones
        </div>
      </div>


      <div class="controls">
        <label class="seen-toggle">
          <input type="checkbox" data-seen ${saved.seen ? "checked" : ""}>
          Ya la vi
        </label>

        <div class="rating-container">
          <input
            type="range"
            min="0"
            max="10"
            step="0.1"
            value="${saved.rating ?? 0}"
            data-rating
          >
          <div class="rating-value">
            Puntaje:
            <span>${(saved.rating ?? 0).toFixed(1)}</span>
          </div>
        </div>
      </div>
    `;

    const seenInput = card.querySelector("[data-seen]");
    const ratingInput = card.querySelector("[data-rating]");
    const ratingValue = card.querySelector(".rating-value span");

    ratingInput.addEventListener("input", () => {
      ratingValue.textContent = Number(ratingInput.value).toFixed(1);
    });

    async function saveFeedback() {
      await supabase
        .from("movie_feedback")
        .upsert({
          user_id: user.id,
          movie_id: movie.id,
          seen: seenInput.checked,
          rating: Number(ratingInput.value)
        }, { onConflict: "user_id,movie_id" });
    }

    seenInput.addEventListener("change", saveFeedback);
    ratingInput.addEventListener("change", saveFeedback);

    container.appendChild(card);
  });
}

loadMovies();

const goVoteBtn = document.getElementById("go-vote-btn");

if (goVoteBtn) {
  goVoteBtn.addEventListener("click", () => {
    window.location.href = "vote.html";
  });
}

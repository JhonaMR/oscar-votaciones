import { supabase } from "./supabase.js";

const container = document.getElementById("community-container");
const lockedMessage = document.getElementById("locked-message");

const OPEN_DATE = new Date("2026-03-15T00:00:00");

if (new Date() < OPEN_DATE) {
  lockedMessage.classList.remove("hidden");
  container.style.display = "none";
} else {
  loadCommunityVotes();
}

async function loadCommunityVotes() {
  const { data, error } = await supabase
    .from("votes")
    .select(`
      user_id,
      category_id,
      users:user_id ( email ),
      nominations (
        id,
        nominee_name,
        movies ( title )
      ),
      categories ( name ),
      winners ( nomination_id )
    `)
    .order("category_id");

  if (error) {
    console.error(error);
    return;
  }

  renderVotes(data);
}

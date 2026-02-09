import { supabase } from "./supabase.js";

export async function getCategories() {
  const { data, error } = await supabase
    .from("categories")
    .select("id, name")
    .order("name");

  if (error) {
    console.error("Error cargando categorías", error);
    return [];
  }

  return data;
}

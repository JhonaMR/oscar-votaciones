import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js/+esm";

export const supabase = createClient(
  "https://fyxexocruhewoaqxmxla.supabase.co",
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZ5eGV4b2NydWhld29hcXhteGxhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njk3NjcxNTksImV4cCI6MjA4NTM0MzE1OX0.P7EdrxsiW8vDbwd7t0gcx_CqZlBSaJcIToKbt5zJ2z4"
);

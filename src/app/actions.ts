"use server";

import { createClient } from "@/utils/supabase/server";

export async function searchCompanies(query: string) {
  if (!query || query.length < 2) return [];

  const supabase = await createClient();

  const { data, error } = await supabase
    .from("businesses")
    .select("id, name, slug, domain")
    .ilike("name", `%${query}%`) // Case-insensitive partial match
    .limit(5);

  if (error) {
    console.error("Search error:", error);
    return [];
  }

  return data;
}
"use server";

import { redirect } from "next/navigation";

import { createClient } from "@/lib/supabase/server";

export async function signOut() {
  const supabase = await createClient();
  // "local": sign out this device only, not the user's phone and laptop both.
  await supabase.auth.signOut({ scope: "local" });
  redirect("/auth");
}

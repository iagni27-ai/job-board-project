import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const destination = new URL("/login", url.origin);

  if (!code) {
    destination.searchParams.set("verification", "failed");
    return NextResponse.redirect(destination);
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.exchangeCodeForSession(code);
  if (error) {
    destination.searchParams.set("verification", "failed");
    return NextResponse.redirect(destination);
  }

  // Email sudah terverifikasi. Keluar agar halaman login dapat menampilkan
  // konfirmasi dan pengguna masuk kembali dengan alur aplikasi yang normal.
  await supabase.auth.signOut();
  destination.searchParams.set("verification", "success");
  return NextResponse.redirect(destination);
}

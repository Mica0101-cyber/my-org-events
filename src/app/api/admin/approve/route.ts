// app/api/admin/approve/route.ts
import { NextResponse } from "next/server";
import { supabaseAdmin } from "../../../../lib/supabaseAdmin";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { eventId, action } = body;
    if (!eventId || !action) return NextResponse.json({ error: "Missing fields" }, { status: 400 });

    // authorize: try bearer token OR fallback to x-admin-secret
    const authHeader = req.headers.get("authorization") || "";
    const bearer = authHeader.startsWith("Bearer ") ? authHeader.replace("Bearer ", "") : null;
    const adminSecret = req.headers.get("x-admin-secret");

    let isAdmin = false;
    if (bearer) {
      // verify token -> get user; then check profiles.role
      const { data: userData, error: userErr } = await supabaseAdmin.auth.getUser(bearer);
      if (userErr || !userData?.user) return NextResponse.json({ error: "Invalid token" }, { status: 401 });
      const userId = userData.user.id;
      const { data: profile, error: profileErr } = await supabaseAdmin.from("profiles").select("role").eq("id", userId).single();
      if (profileErr) return NextResponse.json({ error: "Profile lookup failed" }, { status: 500 });
      if (profile?.role === "admin") isAdmin = true;
    } else if (adminSecret && adminSecret === process.env.ADMIN_SECRET) {
      isAdmin = true;
    }

    if (!isAdmin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const status = action === "approve" ? "approved" : "rejected";
    const { error } = await supabaseAdmin.from("events").update({ status }).eq("id", eventId);
    if (error) return NextResponse.json({ error }, { status: 500 });

    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ error: "Server error", details: err.message }, { status: 500 });
  }
}

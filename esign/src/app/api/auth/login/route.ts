import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createSession, ensureAdminSeeded, verifyPassword } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    await ensureAdminSeeded();
    const body = await req.json();
    const email = String(body.email || "")
      .toLowerCase()
      .trim();
    const password = String(body.password || "");
    if (!email || !password) {
      return NextResponse.json({ error: "Email and password required" }, { status: 400 });
    }

    const admin = await prisma.admin.findUnique({ where: { email } });
    if (!admin || !(await verifyPassword(password, admin.passwordHash))) {
      return NextResponse.json({ error: "Invalid email or password" }, { status: 401 });
    }

    await createSession(admin.id, admin.email);
    return NextResponse.json({ ok: true, email: admin.email });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Login failed" }, { status: 500 });
  }
}

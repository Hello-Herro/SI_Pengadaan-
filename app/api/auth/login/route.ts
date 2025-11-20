import { type NextRequest, NextResponse } from "next/server"
import { query } from "@/lib/db"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { username, password } = body

    if (!username || !password) {
      return NextResponse.json({ error: "Username dan password harus diisi" }, { status: 400 })
    }

    console.log("[v0] Login attempt with username:", username)

    const results = await query("SELECT * FROM user WHERE username = ?", [username])

    const users = Array.isArray(results) ? results : []

    if (users.length === 0) {
      console.log("[v0] User not found:", username)
      return NextResponse.json({ error: "Username atau password salah" }, { status: 401 })
    }

    const user = users[0] as any

    // Simple password check (untuk sekarang)
    // TODO: Gunakan bcrypt untuk verifikasi password yang proper
    if (user.password !== password) {
      console.log("[v0] Password mismatch for user:", username)
      return NextResponse.json({ error: "Username atau password salah" }, { status: 401 })
    }

    const roleResults = await query("SELECT nama_role FROM role WHERE idrole = ?", [user.idrole])

    const roles = Array.isArray(roleResults) ? roleResults : []
    const roleName = roles.length > 0 ? roles[0]?.nama_role : "Unknown"

    console.log("[v0] Login successful for user:", username, "with role:", roleName)

    const userData = {
      id: user.iduser,
      username: user.username,
      role: roleName,
      loginTime: new Date().toISOString(),
    }

    return NextResponse.json({
      success: true,
      data: userData,
    })
  } catch (error) {
    console.error("[v0] Login API Error:", error)
    return NextResponse.json({ error: "Server error, silakan coba lagi" }, { status: 500 })
  }
}

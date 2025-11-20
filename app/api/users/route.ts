import { query } from "@/lib/db"

export async function GET() {
  try {
    const rows = await query(`
      SELECT u.iduser, u.username, r.nama_role as role, u.idrole
      FROM user u
      JOIN role r ON u.idrole = r.idrole
      ORDER BY u.iduser ASC
    `)
    return Response.json(rows)
  } catch (error: any) {
    console.error("[v0] Error fetching users:", error.message)
    return Response.json({ error: "Failed to fetch users" }, { status: 500 })
  }
}

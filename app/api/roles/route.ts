import { query } from "@/lib/db"

export async function GET() {
  try {
    const rows = await query(`
      SELECT idrole, nama_role
      FROM role
      ORDER BY idrole ASC
    `)
    return Response.json(rows)
  } catch (error: any) {
    console.error("[v0] Error fetching roles:", error.message)
    return Response.json({ error: "Failed to fetch roles" }, { status: 500 })
  }
}

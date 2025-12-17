import { query } from "@/lib/db"
import { NextResponse } from "next/server"

export async function GET() {
  try {
    const rows = await query(`
      SELECT * FROM view_satuan_lengkap
      ORDER BY idsatuan ASC
    `)
    return NextResponse.json(rows)
  } catch (error: any) {
    console.error("[Satuan API] Error fetching satuan:", error.message)
    return NextResponse.json({ error: "Failed to fetch satuan" }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { nama_satuan } = body
    const result = await query(
      `INSERT INTO satuan (nama_satuan, status) VALUES (?, 1)`,
      [nama_satuan]
    )
    const newId = (result as any[])[0]?.insertId || null
    const newRows = await query(`SELECT * FROM view_satuan_lengkap WHERE idsatuan = ?`, [newId])
    const newData = newRows[0] || null
    return NextResponse.json({ id: newId, data: newData, message: "Satuan berhasil ditambahkan" }, { status: 201 })
  } catch (error: any) {
    console.error("[Satuan API] Error creating satuan:", error.message)
    return NextResponse.json({ error: "Failed to create satuan" }, { status: 500 })
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json()
    const { idsatuan } = body
    if (!idsatuan) {
      return NextResponse.json({ error: "ID satuan wajib" }, { status: 400 })
    }
    // Call SP untuk toggle status
    const result = await query(`CALL sp_toggle_status_satuan(?)`, [idsatuan])
    const newStatus = result[0][0].new_status
    const updatedRows = await query(`SELECT * FROM view_satuan_lengkap WHERE idsatuan = ?`, [idsatuan])
    const updatedData = updatedRows[0] || null
    return NextResponse.json({ new_status: newStatus, data: updatedData, message: "Status satuan berhasil diubah" }, { status: 200 })
  } catch (error: any) {
    console.error("[Satuan API] Error updating status satuan:", error.message)
    return NextResponse.json({ error: "Failed to update status satuan" }, { status: 500 })
  }
}
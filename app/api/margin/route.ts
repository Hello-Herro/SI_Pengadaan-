import { query } from "@/lib/db"
import { NextResponse } from "next/server"

export async function GET() {
  try {
    const rows = await query(`
      SELECT * FROM view_margin_lengkap
      ORDER BY idmargin_penjualan ASC
    `)
    return NextResponse.json(rows)
  } catch (error: any) {
    console.error("[Margin API] Error fetching margin:", error.message)
    return NextResponse.json({ error: "Failed to fetch margin" }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { persen, iduser } = body
    const result = await query(
      `INSERT INTO margin_penjualan (persen, status, iduser, created_at, updated_at) VALUES (?, 1, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)`,
      [persen, iduser]
    )
    const newId = (result as any[])[0]?.insertId || null
    const newRows = await query(`SELECT * FROM view_margin_lengkap WHERE idmargin_penjualan = ?`, [newId])
    const newData = newRows[0] || null
    return NextResponse.json({ id: newId, data: newData, message: "Margin berhasil ditambahkan" }, { status: 201 })
  } catch (error: any) {
    console.error("[Margin API] Error creating margin:", error.message)
    return NextResponse.json({ error: "Failed to create margin" }, { status: 500 })
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json()
    const { idmargin_penjualan, persen } = body
    if (!idmargin_penjualan) {
      return NextResponse.json({ error: "ID wajib" }, { status: 400 })
    }
    const result = await query(
      `UPDATE margin_penjualan SET persen = ?, updated_at = CURRENT_TIMESTAMP WHERE idmargin_penjualan = ?`,
      [persen, idmargin_penjualan]
    )
    if (result.affectedRows === 0) {
      return NextResponse.json({ error: "Margin tidak ditemukan" }, { status: 404 })
    }
    const updatedRows = await query(`SELECT * FROM view_margin_lengkap WHERE idmargin_penjualan = ?`, [idmargin_penjualan])
    const updatedData = updatedRows[0] || null
    return NextResponse.json({ data: updatedData, message: "Margin berhasil diupdate" }, { status: 200 })
  } catch (error: any) {
    console.error("[Margin API] Error updating margin:", error.message)
    return NextResponse.json({ error: "Failed to update margin" }, { status: 500 })
  }
}
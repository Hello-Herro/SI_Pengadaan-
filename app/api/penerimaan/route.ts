import { query } from "@/lib/db"
import { NextResponse } from "next/server"

export async function GET() {
  try {
    const rows = await query(`
      SELECT * FROM view_penerimaan_lengkap
      ORDER BY created_at DESC
    `)
    return NextResponse.json(rows)
  } catch (error: any) {
    console.error("[Penerimaan API] Error fetching penerimaan:", error.message)
    return NextResponse.json({ error: "Failed to fetch penerimaan" }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { status, idpengadaan, iduser } = body
    const result = await query(
      `INSERT INTO penerimaan (created_at, status, idpengadaan, iduser) VALUES (CURRENT_TIMESTAMP, ?, ?, ?)`,
      [status, idpengadaan, iduser]
    )
    const newId = (result as any[])[0]?.insertId || null
    const newRows = await query(`SELECT * FROM view_penerimaan_lengkap WHERE idpenerimaan = ?`, [newId])
    const newData = newRows[0] || null
    return NextResponse.json({ id: newId, data: newData, message: "Penerimaan berhasil ditambahkan" }, { status: 201 })
  } catch (error: any) {
    console.error("[Penerimaan API] Error creating penerimaan:", error.message)
    return NextResponse.json({ error: "Failed to create penerimaan" }, { status: 500 })
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json()
    const { idpenerimaan, status } = body
    if (!idpenerimaan) {
      return NextResponse.json({ error: "ID wajib" }, { status: 400 })
    }
    const result = await query(
      `UPDATE penerimaan SET status = ? WHERE idpenerimaan = ?`,
      [status, idpenerimaan]
    )
    if (result.affectedRows === 0) {
      return NextResponse.json({ error: "Penerimaan tidak ditemukan" }, { status: 404 })
    }
    const updatedRows = await query(`SELECT * FROM view_penerimaan_lengkap WHERE idpenerimaan = ?`, [idpenerimaan])
    const updatedData = updatedRows[0] || null
    return NextResponse.json({ data: updatedData, message: "Penerimaan berhasil diupdate" }, { status: 200 })
  } catch (error: any) {
    console.error("[Penerimaan API] Error updating penerimaan:", error.message)
    return NextResponse.json({ error: "Failed to update penerimaan" }, { status: 500 })
  }
}
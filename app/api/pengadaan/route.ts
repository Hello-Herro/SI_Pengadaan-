import { query } from "@/lib/db"
import { NextResponse } from "next/server"

export async function GET() {
  try {
    const rows = await query(`
      SELECT * FROM view_pengadaan_lengkap
      ORDER BY timestamp DESC
    `)
    return NextResponse.json(rows)
  } catch (error: any) {
    console.error("[Pengadaan API] Error fetching pengadaan:", error.message)
    return NextResponse.json({ error: "Failed to fetch pengadaan" }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    console.log("[Pengadaan POST] Body received:", body)  // Log untuk debug
    const { user_iduser, status, vendor_idvendor, subtotal_nilai, ppn } = body
    const total_nilai = subtotal_nilai + ppn
    const result = await query(
      `INSERT INTO pengadaan (timestamp, user_iduser, status, vendor_idvendor, subtotal_nilai, ppn, total_nilai) VALUES (CURRENT_TIMESTAMP, ?, ?, ?, ?, ?, ?)`,
      [user_iduser, status, vendor_idvendor, subtotal_nilai, ppn, total_nilai]
    )
    console.log("[Pengadaan POST] Insert result:", result)  // Log result
    const newId = (result as any[])[0]?.insertId || null
    const newRows = await query(`SELECT * FROM view_pengadaan_lengkap WHERE idpengadaan = ?`, [newId])
    const newData = newRows[0] || null
    return NextResponse.json({ id: newId, data: newData, message: "Pengadaan berhasil ditambahkan" }, { status: 201 })
  } catch (error: any) {
    console.error("[Pengadaan API] Error creating pengadaan:", error.message, error)  // Log full error
    return NextResponse.json({ error: "Failed to create pengadaan", details: error.message }, { status: 500 })
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json()
    const { idpengadaan, status } = body
    if (!idpengadaan) {
      return NextResponse.json({ error: "ID wajib" }, { status: 400 })
    }
    const result = await query(
      `UPDATE pengadaan SET status = ? WHERE idpengadaan = ?`,
      [status, idpengadaan]
    )
    if (result.affectedRows === 0) {
      return NextResponse.json({ error: "Pengadaan tidak ditemukan" }, { status: 404 })
    }
    const updatedRows = await query(`SELECT * FROM view_pengadaan_lengkap WHERE idpengadaan = ?`, [idpengadaan])
    const updatedData = updatedRows[0] || null
    return NextResponse.json({ data: updatedData, message: "Pengadaan berhasil diupdate" }, { status: 200 })
  } catch (error: any) {
    console.error("[Pengadaan API] Error updating pengadaan:", error.message)
    return NextResponse.json({ error: "Failed to update pengadaan" }, { status: 500 })
  }
}
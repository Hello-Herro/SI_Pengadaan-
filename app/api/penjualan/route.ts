import { query } from "@/lib/db"
import { NextResponse } from "next/server"

export async function GET() {
  try {
    const rows = await query(`
      SELECT * FROM view_penjualan_lengkap
      ORDER BY created_at DESC
    `)
    return NextResponse.json(rows)
  } catch (error: any) {
    console.error("[Penjualan API] Error fetching penjualan:", error.message)
    return NextResponse.json({ error: "Failed to fetch penjualan" }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { subtotal_nilai, ppn, idmargin_penjualan, iduser } = body
    const total_nilai = subtotal_nilai + ppn
    const result = await query(
      `INSERT INTO penjualan (created_at, subtotal_nilai, ppn, total_nilai, idmargin_penjualan, iduser, updated_at) VALUES (CURRENT_TIMESTAMP, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)`,
      [subtotal_nilai, ppn, total_nilai, idmargin_penjualan, iduser]
    )
    const newId = (result as any[])[0]?.insertId || null
    
    // Call SP untuk update stok setelah penjualan (sesuaikan dengan ID penjualan baru)
    await query(`CALL sp_update_stok_setelah_penjualan(?, @msg)`, [newId])
    
    // Re-fetch VIEW
    const newRows = await query(`SELECT * FROM view_penjualan_lengkap WHERE idpenjualan = ?`, [newId])
    const newData = newRows[0] || null
    return NextResponse.json({ id: newId, data: newData, message: "Penjualan berhasil ditambahkan & stok diupdate" }, { status: 201 })
  } catch (error: any) {
    console.error("[Penjualan API] Error creating penjualan:", error.message)
    return NextResponse.json({ error: "Failed to create penjualan" }, { status: 500 })
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json()
    const { idpenjualan, subtotal_nilai, ppn } = body
    if (!idpenjualan) {
      return NextResponse.json({ error: "ID wajib" }, { status: 400 })
    }
    const total_nilai = subtotal_nilai + ppn
    const result = await query(
      `UPDATE penjualan SET subtotal_nilai = ?, ppn = ?, total_nilai = ?, updated_at = CURRENT_TIMESTAMP WHERE idpenjualan = ?`,
      [subtotal_nilai, ppn, total_nilai, idpenjualan]
    )
    if (result.affectedRows === 0) {
      return NextResponse.json({ error: "Penjualan tidak ditemukan" }, { status: 404 })
    }
    const updatedRows = await query(`SELECT * FROM view_penjualan_lengkap WHERE idpenjualan = ?`, [idpenjualan])
    const updatedData = updatedRows[0] || null
    return NextResponse.json({ data: updatedData, message: "Penjualan berhasil diupdate" }, { status: 200 })
  } catch (error: any) {
    console.error("[Penjualan API] Error updating penjualan:", error.message)
    return NextResponse.json({ error: "Failed to update penjualan" }, { status: 500 })
  }
}
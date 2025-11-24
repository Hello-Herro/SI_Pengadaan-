import { query } from "@/lib/db"
import { NextResponse } from "next/server"

export async function GET() {
  try {
    const rows = await query(`
      SELECT * FROM view_kartu_stok_ringkasan
      ORDER BY total_stock DESC
    `)
    return NextResponse.json(rows)
  } catch (error: any) {
    console.error("[Kartu Stok API] Error fetching kartu stok:", error.message)
    return NextResponse.json({ error: "Failed to fetch kartu stok" }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { jenis_transaksi, masuk, keluar, idtransaksi, idbarang } = body
    const newStock = (masuk || 0) - (keluar || 0)  // Hitung stock sederhana
    const result = await query(
      `INSERT INTO kartu_stok (jenis_transaksi, masuk, keluar, stock, created_at, idtransaksi, idbarang) VALUES (?, ?, ?, ?, CURRENT_TIMESTAMP, ?, ?)`,
      [jenis_transaksi, masuk || 0, keluar || 0, newStock, idtransaksi, idbarang]
    )
    const newId = (result as any[])[0]?.insertId || null
    const newRows = await query(`SELECT * FROM view_kartu_stok_ringkasan WHERE idbarang = ?`, [idbarang])
    const newData = newRows[0] || null
    return NextResponse.json({ id: newId, data: newData, message: "Kartu stok berhasil ditambahkan" }, { status: 201 })
  } catch (error: any) {
    console.error("[Kartu Stok API] Error creating kartu stok:", error.message)
    return NextResponse.json({ error: "Failed to create kartu stok" }, { status: 500 })
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json()
    const { idkartu_stok, masuk, keluar } = body
    if (!idkartu_stok) {
      return NextResponse.json({ error: "ID wajib" }, { status: 400 })
    }
    const newStock = (masuk || 0) - (keluar || 0)
    const result = await query(
      `UPDATE kartu_stok SET masuk = ?, keluar = ?, stock = ? WHERE idkartu_stok = ?`,
      [masuk || 0, keluar || 0, newStock, idkartu_stok]
    )
    if (result.affectedRows === 0) {
      return NextResponse.json({ error: "Kartu stok tidak ditemukan" }, { status: 404 })
    }
    const updatedRows = await query(`SELECT * FROM view_kartu_stok_ringkasan WHERE idbarang = (SELECT idbarang FROM kartu_stok WHERE idkartu_stok = ?)`, [idkartu_stok])
    const updatedData = updatedRows[0] || null
    return NextResponse.json({ data: updatedData, message: "Kartu stok berhasil diupdate" }, { status: 200 })
  } catch (error: any) {
    console.error("[Kartu Stok API] Error updating kartu stok:", error.message)
    return NextResponse.json({ error: "Failed to update kartu stok" }, { status: 500 })
  }
}
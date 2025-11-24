import { query } from "@/lib/db"
import { NextResponse } from "next/server"

export async function GET() {
  try {
    // Query ke view_stok_dinamis (tampil semua barang, status benar)
    const rows = await query(`
      SELECT * FROM view_stok_dinamis
      ORDER BY idbarang ASC
    `)
    return NextResponse.json(rows)
  } catch (error: any) {
    console.error("[Barang API] Error fetching barang:", error.message)
    return NextResponse.json({ error: "Failed to fetch barang" }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { nama, harga, idsatuan, jenis } = body
    const result = await query(
      `INSERT INTO barang (jenis, nama, idsatuan, status, harga) 
       VALUES (?, ?, ?, 1, ?)`,  // Status default 1 (aktif)
      [jenis || 'B', nama, idsatuan, harga]
    )
    const newId = (result as any[])[0]?.insertId || null
    
    // Refresh VIEW
    const newRows = await query(`SELECT * FROM view_stok_dinamis WHERE idbarang = ?`, [newId])
    const newData = newRows[0] || null

    return NextResponse.json({ id: newId, data: newData, message: "Barang berhasil ditambahkan" }, { status: 201 })
  } catch (error: any) {
    console.error("[Barang API] Error creating barang:", error.message)
    return NextResponse.json({ error: "Failed to create barang" }, { status: 500 })
  }
}

// Baru: PUT untuk toggle status (call SP)
export async function PUT(request: Request) {
  try {
    const body = await request.json()
    const { idbarang } = body
    if (!idbarang) {
      return NextResponse.json({ error: "ID barang wajib" }, { status: 400 })
    }
    // Call SP untuk toggle status
    const result = await query(`CALL sp_toggle_status_barang(?)`, [idbarang])
    const newStatus = result[0][0].new_status  // Ambil result SP
    const updatedRows = await query(`SELECT * FROM view_stok_dinamis WHERE idbarang = ?`, [idbarang])
    const updatedData = updatedRows[0] || null
    return NextResponse.json({ new_status: newStatus, data: updatedData, message: "Status barang berhasil diubah" }, { status: 200 })
  } catch (error: any) {
    console.error("[Barang API] Error updating status barang:", error.message)
    return NextResponse.json({ error: "Failed to update status barang" }, { status: 500 })
  }
}
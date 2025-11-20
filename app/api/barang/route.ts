import { query } from "@/lib/db"
import { NextResponse } from "next/server"  // Import ini jika belum (untuk response)

export async function GET() {
  try {
    // Query ke VIEW 2 (lengkap, dengan subquery)
    const rows = await query(`
      SELECT * FROM view_barang_lengkap
      ORDER BY idbarang ASC
    `)
    return NextResponse.json(rows)  // Atau Response.json(rows) jika pakai global Response
  } catch (error: any) {
    console.error("[Barang API] Error fetching barang:", error.message)
    return NextResponse.json({ error: "Failed to fetch barang" }, { status: 500 })
  }
}

// POST untuk tambah barang baru (fix type errors)
export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { nama, harga, stok, idsatuan, jenis } = body
    const result = await query(
      `INSERT INTO barang (jenis, nama, idsatuan, status, harga, stok) 
       VALUES (?, ?, ?, 1, ?, ?)`,  // Status default 1 (aktif)
      [jenis || 'B', nama, idsatuan, harga, stok]
    )
    // Fix: Akses insertId dari result[0] (asumsi mysql2 return array)
    const newId = (result as any[])[0]?.insertId || null
    
    // Refresh VIEW dengan re-fetch
    const newRows = await query(`SELECT * FROM view_barang_lengkap WHERE idbarang = ?`, [newId])
    const newData = newRows[0] || null  // Fix: Safe indexing, handle empty

    return NextResponse.json({ id: newId, data: newData, message: "Barang berhasil ditambahkan" }, { status: 201 })
  } catch (error: any) {
    console.error("[Barang API] Error creating barang:", error.message)
    return NextResponse.json({ error: "Failed to create barang" }, { status: 500 })
  }
}
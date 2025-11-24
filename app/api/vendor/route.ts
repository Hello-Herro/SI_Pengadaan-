import { query } from "@/lib/db"
import { NextResponse } from "next/server"

export async function GET() {
  try {
    const rows = await query(`
      SELECT * FROM view_vendor_lengkap
      ORDER BY idvendor ASC
    `)
    return NextResponse.json(rows)
  } catch (error: any) {
    console.error("[Vendor API] Error fetching vendor:", error.message)
    return NextResponse.json({ error: "Failed to fetch vendor" }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { nama_vendor, badan_hukum } = body
    const result = await query(
      `INSERT INTO vendor (nama_vendor, badan_hukum, status) VALUES (?, ?, 'A')`,  // Status default 'A'
      [nama_vendor, badan_hukum]
    )
    const newId = (result as any[])[0]?.insertId || null
    const newRows = await query(`SELECT * FROM view_vendor_lengkap WHERE idvendor = ?`, [newId])
    const newData = newRows[0] || null
    return NextResponse.json({ id: newId, data: newData, message: "Vendor berhasil ditambahkan" }, { status: 201 })
  } catch (error: any) {
    console.error("[Vendor API] Error creating vendor:", error.message)
    return NextResponse.json({ error: "Failed to create vendor" }, { status: 500 })
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json()
    const { idvendor, nama_vendor, badan_hukum } = body
    if (!idvendor) {
      return NextResponse.json({ error: "ID wajib" }, { status: 400 })
    }
    const result = await query(
      `UPDATE vendor SET nama_vendor = ?, badan_hukum = ? WHERE idvendor = ?`,
      [nama_vendor, badan_hukum, idvendor]
    )
    if (result.affectedRows === 0) {
      return NextResponse.json({ error: "Vendor tidak ditemukan" }, { status: 404 })
    }
    const updatedRows = await query(`SELECT * FROM view_vendor_lengkap WHERE idvendor = ?`, [idvendor])
    const updatedData = updatedRows[0] || null
    return NextResponse.json({ data: updatedData, message: "Vendor berhasil diupdate" }, { status: 200 })
  } catch (error: any) {
    console.error("[Vendor API] Error updating vendor:", error.message)
    return NextResponse.json({ error: "Failed to update vendor" }, { status: 500 })
  }
}
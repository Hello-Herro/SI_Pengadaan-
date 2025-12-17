import { query } from '@/lib/db'
import { NextResponse } from 'next/server'

export async function GET() {
  try {
    const rows = await query(`
      SELECT * FROM view_vendor_lengkap
      ORDER BY idvendor ASC
    `)
    return NextResponse.json(rows)
  } catch (error: any) {
    console.error('[Vendor API] Error fetching vendor:', error.message)
    return NextResponse.json(
      { error: 'Failed to fetch vendor' },
      { status: 500 }
    )
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { nama_vendor, badan_hukum, status } = body

    const result = await query(
      `INSERT INTO vendor (nama_vendor, badan_hukum, status) VALUES (?, ?, ?)`,
      [nama_vendor, badan_hukum, status]
    )

    const newId = (result as any).insertId
    const newRows = await query(
      `SELECT * FROM view_vendor_lengkap WHERE idvendor = ?`,
      [newId]
    )

    return NextResponse.json(
      { id: newId, data: newRows[0] || null, message: 'Vendor berhasil ditambahkan' },
      { status: 201 }
    )
  } catch (error: any) {
    console.error('[Vendor API] Error creating vendor:', error.message)
    return NextResponse.json(
      { error: 'Failed to create vendor' },
      { status: 500 }
    )
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json()
    const { idvendor, nama_vendor, badan_hukum, status } = body

    if (nama_vendor !== undefined && badan_hukum !== undefined) {
      await query(
        `UPDATE vendor SET nama_vendor = ?, badan_hukum = ?, status = ? WHERE idvendor = ?`,
        [nama_vendor, badan_hukum, status, idvendor]
      )
    } else {
      await query(`CALL sp_toggle_status_vendor(?)`, [idvendor])
    }

    const updatedRows = await query(
      `SELECT * FROM view_vendor_lengkap WHERE idvendor = ?`,
      [idvendor]
    )

    return NextResponse.json(
      { data: updatedRows[0] || null, message: 'Vendor updated successfully' },
      { status: 200 }
    )
  } catch (error: any) {
    console.error('[Vendor API] Error updating vendor:', error.message)
    return NextResponse.json(
      { error: 'Failed to update vendor' },
      { status: 500 }
    )
  }
}

export async function DELETE(request: Request) {
  try {
    const body = await request.json()
    const { idvendor } = body

    if (!idvendor) {
      return NextResponse.json({ error: 'ID vendor wajib' }, { status: 400 })
    }

    const result = await query(`DELETE FROM vendor WHERE idvendor = ?`, [idvendor])

    if ((result as any).affectedRows === 0) {
      return NextResponse.json(
        { error: 'Vendor tidak ditemukan' },
        { status: 404 }
      )
    }

    return NextResponse.json(
      { message: 'Vendor berhasil dihapus' },
      { status: 200 }
    )
  } catch (error: any) {
    console.error('[Vendor API] Error deleting vendor:', error.message)
    return NextResponse.json(
      { error: 'Failed to delete vendor' },
      { status: 500 }
    )
  }
}

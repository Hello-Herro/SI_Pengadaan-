import { db, query } from "@/lib/db"
import { NextResponse } from "next/server"

export async function GET() {
  try {
    const rows = await query(`
      SELECT *
      FROM view_pengadaan_header
      ORDER BY timestamp DESC
    `)

    return NextResponse.json(rows)
  } catch (error: any) {
    console.error("[GET PENGADAAN]", error)
    return NextResponse.json(
      { error: "Gagal mengambil data pengadaan" },
      { status: 500 }
    )
  }
}

export async function POST(request: Request) {
  const conn = await db.getConnection()

  try {
    const { user_iduser, vendor_idvendor, items } = await request.json()

    if (!items || items.length === 0) {
      return NextResponse.json(
        { error: "Item pengadaan wajib diisi" },
        { status: 400 }
      )
    }

    await conn.beginTransaction()

    let subtotal = 0
    const detailItems: any[] = []

    // 1️⃣ Hitung subtotal berdasarkan harga barang
    for (const item of items) {
      const [barang]: any = await conn.query(
        `SELECT harga FROM barang WHERE idbarang = ? AND status = 1`,
        [item.idbarang]
      )

      if (barang.length === 0) {
        throw new Error("Barang tidak valid")
      }

      const harga = barang[0].harga
      const subTotal = harga * item.jumlah
      subtotal += subTotal

      detailItems.push({
        idbarang: item.idbarang,
        jumlah: item.jumlah,
        harga_satuan: harga,
        sub_total: subTotal
      })
    }

    const ppn = Math.round(subtotal * 0.11)
    const total = subtotal + ppn

    // 2️⃣ Insert HEADER pengadaan
    const [pengadaanResult]: any = await conn.query(
      `INSERT INTO pengadaan
       (user_iduser, vendor_idvendor, status, subtotal_nilai, ppn, total_nilai)
       VALUES (?, ?, 'P', ?, ?, ?)`,
      [user_iduser, vendor_idvendor, subtotal, ppn, total]
    )

    const idpengadaan = pengadaanResult.insertId

    // 3️⃣ Insert DETAIL pengadaan
    for (const d of detailItems) {
      await conn.query(
        `INSERT INTO detail_pengadaan
         (idpengadaan, idbarang, jumlah, harga_satuan, sub_total)
         VALUES (?, ?, ?, ?, ?)`,
        [idpengadaan, d.idbarang, d.jumlah, d.harga_satuan, d.sub_total]
      )
    }

    await conn.commit()

    // 4️⃣ Return data terbaru dari VIEW
    const [newData]: any = await conn.query(
      `SELECT * FROM view_pengadaan_header WHERE idpengadaan = ?`,
      [idpengadaan]
    )

    return NextResponse.json(
      { message: "Pengadaan berhasil dibuat", data: newData[0] },
      { status: 201 }
    )

  } catch (error: any) {
    await conn.rollback()
    console.error("[POST PENGADAAN]", error.message)
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    )
  } finally {
    conn.release()
  }
}

export async function PUT(request: Request) {
  try {
    const { idpengadaan, status } = await request.json()

    if (!idpengadaan || !['A', 'R'].includes(status)) {
      return NextResponse.json(
        { error: "Status tidak valid" },
        { status: 400 }
      )
    }

    // hanya boleh update jika masih Pending
    const [check]: any = await query(
      `SELECT status FROM pengadaan WHERE idpengadaan = ?`,
      [idpengadaan]
    )

    if (!check.length || check[0].status !== 'P') {
      return NextResponse.json(
        { error: "Pengadaan tidak bisa diubah" },
        { status: 400 }
      )
    }

    await query(
      `UPDATE pengadaan SET status = ? WHERE idpengadaan = ?`,
      [status, idpengadaan]
    )

    return NextResponse.json({
      message: status === 'A'
        ? "Pengadaan disetujui"
        : "Pengadaan ditolak"
    })
  } catch (error) {
    console.error("[APPROVE PENGADAAN]", error)
    return NextResponse.json(
      { error: "Gagal update status" },
      { status: 500 }
    )
  }
}

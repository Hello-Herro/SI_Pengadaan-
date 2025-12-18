import { db, query } from '@/lib/db'
import { NextResponse } from 'next/server'

// GET /api/penerimaan
export async function GET () {
  try {
    const rows = await query(`
      SELECT
        p.idpenerimaan,
        p.created_at,
        p.status,
        pg.idpengadaan,
        v.nama_vendor,
        u.username
      FROM penerimaan p
      JOIN pengadaan pg ON pg.idpengadaan = p.idpengadaan
      JOIN vendor v ON v.idvendor = pg.vendor_idvendor
      JOIN user u ON u.iduser = p.iduser
      ORDER BY p.created_at DESC
    `)

    return NextResponse.json(rows)
  } catch (error) {
    console.error('[GET PENERIMAAN]', error)
    return NextResponse.json(
      { error: 'Gagal mengambil data penerimaan' },
      { status: 500 }
    )
  }
}

// POST /api/penerimaan
export async function POST(request: Request) {
  const conn = await db.getConnection()

  try {
    const { idpengadaan, iduser } = await request.json()

    if (!idpengadaan || !iduser) {
      return NextResponse.json(
        { error: "Data tidak lengkap" },
        { status: 400 }
      )
    }

    // Cek pengadaan approved
    const [pengadaan]: any = await conn.query(
      `SELECT status FROM pengadaan WHERE idpengadaan = ?`,
      [idpengadaan]
    )

    if (!pengadaan.length || pengadaan[0].status !== 'A') {
      return NextResponse.json(
        { error: "Pengadaan belum disetujui" },
        { status: 400 }
      )
    }

    await conn.beginTransaction()

    // Insert header penerimaan
    const [res]: any = await conn.query(
      `INSERT INTO penerimaan (idpengadaan, iduser, status)
       VALUES (?, ?, 'D')`,
      [idpengadaan, iduser]
    )

    const idpenerimaan = res.insertId

    // Copy detail pengadaan → detail penerimaan
    await conn.query(
      `INSERT INTO detail_penerimaan
       (barang_idbarang, jumlah_terima, harga_satuan_terima, sub_total_terima, idpenerimaan)
       SELECT
         idbarang,
         jumlah,
         harga_satuan,
         sub_total,
         ?
       FROM detail_pengadaan
       WHERE idpengadaan = ?`,
      [idpenerimaan, idpengadaan]
    )

    await conn.commit()

    return NextResponse.json(
      { message: "Penerimaan berhasil dibuat", idpenerimaan },
      { status: 201 }
    )

  } catch (error) {
    await conn.rollback()
    console.error("[POST PENERIMAAN]", error)
    return NextResponse.json(
      { error: "Gagal membuat penerimaan" },
      { status: 500 }
    )
  } finally {
    conn.release()
  }
}


// PUT /api/penerimaan
export async function PUT(request: Request) {
  const conn = await db.getConnection()

  try {
    const { idpenerimaan } = await request.json()

    if (!idpenerimaan) {
      return NextResponse.json(
        { error: "ID penerimaan wajib" },
        { status: 400 }
      )
    }

    // Cek status penerimaan (PAKAI conn)
    const [check]: any = await conn.query(
      `SELECT status FROM penerimaan WHERE idpenerimaan = ?`,
      [idpenerimaan]
    )

    if (!check.length) {
      return NextResponse.json(
        { error: "Penerimaan tidak ditemukan" },
        { status: 404 }
      )
    }

    if (check[0].status === 'C') {
      return NextResponse.json(
        { error: "Penerimaan sudah selesai" },
        { status: 400 }
      )
    }

    // Jalankan SP (PAKAI conn)
    await conn.query(`CALL sp_complete_penerimaan(?)`, [idpenerimaan])

    return NextResponse.json({
      message: "Penerimaan selesai & stok diperbarui"
    })

  } catch (error) {
    console.error("[PUT PENERIMAAN]", error)
    return NextResponse.json(
      { error: "Gagal menyelesaikan penerimaan" },
      { status: 500 }
    )
  } finally {
    conn.release()
  }
}

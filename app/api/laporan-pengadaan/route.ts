import { query } from "@/lib/db"
import { NextResponse } from "next/server"

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const tahun = searchParams.get('tahun') || new Date().getFullYear().toString()
  const bulan = searchParams.get('bulan') || (new Date().getMonth() + 1).toString().padStart(2, '0')
  
  try {
    // Call SP untuk generate laporan
    const rows = await query(`CALL sp_generate_laporan_pengadaan_bulanan(?, ?)`, [tahun, bulan])
    return NextResponse.json(rows[0] || [])  // Ambil result set pertama dari SP
  } catch (error: any) {
    console.error("[Laporan API] Error generating laporan:", error.message)
    return NextResponse.json({ error: "Failed to generate laporan" }, { status: 500 })
  }
}
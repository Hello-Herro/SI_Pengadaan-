"use client"

import { useState, useEffect } from "react"
import { DashboardSidebar } from "@/components/dashboard-sidebar"
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ArrowLeft, Download, Printer } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"

export default function LaporanVendorPage() {
  const router = useRouter()
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [userRole, setUserRole] = useState<"Admin" | "Super Admin" | null>(null)
  const [userName, setUserName] = useState("")
  const [loading, setLoading] = useState(true)
  const [data, setData] = useState<any[]>([])

  useEffect(() => {
    const userStr = localStorage.getItem("user")

    if (!userStr) {
      router.push("/login")
      return
    }

    try {
      const user = JSON.parse(userStr)
      if (user.role !== "Super Admin") {
        router.push("/login")
        return
      }

      setIsLoggedIn(true)
      setUserRole(user.role as "Admin" | "Super Admin")
      setUserName(user.username)

      // Fetch data - untuk sekarang placeholder
      setData([
        { id: 1, vendor: "PT Supplier A", transaksi: 15, totalNilai: 25000000, rating: 4.5 },
        { id: 2, vendor: "PT Supplier B", transaksi: 8, totalNilai: 12000000, rating: 4.2 },
        { id: 3, vendor: "PT Supplier C", transaksi: 5, totalNilai: 8000000, rating: 3.8 },
      ])

      setLoading(false)
    } catch (err) {
      console.error("[v0] Auth error:", err)
      router.push("/login")
    }
  }, [router])

  const handleLogout = () => {
    localStorage.removeItem("user")
    router.push("/login")
  }

  const totalTransaksi = data.reduce((sum, item) => sum + item.transaksi, 0)
  const totalNilai = data.reduce((sum, item) => sum + item.totalNilai, 0)

  if (loading) {
    return null
  }

  return (
    <SidebarProvider>
      <DashboardSidebar role={userRole || "Admin"} userName={userName} onLogout={handleLogout} />
      <SidebarInset>
        <div className="flex flex-1 flex-col">
          {/* Header */}
          <div className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
            <div className="flex h-16 items-center justify-between px-6">
              <div className="flex items-center gap-4">
                <Link href="/laporan">
                  <Button variant="ghost" size="sm">
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Kembali
                  </Button>
                </Link>
                <div>
                  <h1 className="text-2xl font-bold tracking-tight">Laporan Vendor</h1>
                  <p className="text-sm text-muted-foreground">
                    Analisis vendor berdasarkan volume dan nilai transaksi
                  </p>
                </div>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="sm">
                  <Printer className="w-4 h-4 mr-2" />
                  Cetak
                </Button>
                <Button variant="outline" size="sm">
                  <Download className="w-4 h-4 mr-2" />
                  Export PDF
                </Button>
              </div>
            </div>
          </div>

          {/* Content */}
          <main className="flex-1 space-y-6 p-6">
            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium">Total Vendor</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{data.length}</div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium">Total Transaksi</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{totalTransaksi}</div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium">Total Nilai</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">Rp {(totalNilai / 1000000).toFixed(2)}M</div>
                </CardContent>
              </Card>
            </div>

            {/* Table */}
            <Card>
              <CardHeader>
                <CardTitle>Detail Vendor</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="border-b">
                      <tr>
                        <th className="text-left py-3 px-4 font-semibold">Nama Vendor</th>
                        <th className="text-center py-3 px-4 font-semibold">Jumlah Transaksi</th>
                        <th className="text-right py-3 px-4 font-semibold">Total Nilai</th>
                        <th className="text-center py-3 px-4 font-semibold">Rating</th>
                        <th className="text-left py-3 px-4 font-semibold">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.map((item) => (
                        <tr key={item.id} className="border-b hover:bg-muted/50">
                          <td className="py-3 px-4 font-medium">{item.vendor}</td>
                          <td className="py-3 px-4 text-center">{item.transaksi}</td>
                          <td className="py-3 px-4 text-right">Rp {(item.totalNilai / 1000000).toFixed(2)}M</td>
                          <td className="py-3 px-4 text-center">
                            <span className="font-medium">{item.rating}</span>
                            <span className="text-yellow-500 ml-1">★</span>
                          </td>
                          <td className="py-3 px-4">
                            <span className="px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                              Active
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </main>
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}

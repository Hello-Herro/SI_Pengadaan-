"use client"

import { useState, useEffect } from "react"
import { DashboardSidebar } from "@/components/dashboard-sidebar"
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ArrowLeft, Download, Printer, AlertCircle } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"

export default function LaporanPenerimaanPage() {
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
        {
          id: 1,
          noPenerimaan: "PN-001",
          noRequest: "PGD-001",
          tanggal: "2024-01-20",
          barang: "Laptop",
          ordered: 10,
          received: 10,
          discrepancy: 0,
          status: "Complete",
        },
        {
          id: 2,
          noPenerimaan: "PN-002",
          noRequest: "PGD-002",
          tanggal: "2024-01-21",
          barang: "Mouse Wireless",
          ordered: 50,
          received: 48,
          discrepancy: -2,
          status: "Discrepancy",
        },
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

  const totalReceived = data.reduce((sum, item) => sum + item.received, 0)
  const totalOrdered = data.reduce((sum, item) => sum + item.ordered, 0)
  const discrepancyCount = data.filter((item) => item.discrepancy !== 0).length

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
                  <h1 className="text-2xl font-bold tracking-tight">Laporan Penerimaan</h1>
                  <p className="text-sm text-muted-foreground">
                    Laporan barang yang diterima dengan detail discrepancy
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
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium">Total Diterima</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{totalReceived}</div>
                  <p className="text-xs text-muted-foreground">dari {totalOrdered} order</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium">Discrepancy</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-red-600">{discrepancyCount}</div>
                  <p className="text-xs text-muted-foreground">item dengan perbedaan</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium">Completion Rate</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-green-600">
                    {((totalReceived / totalOrdered) * 100).toFixed(1)}%
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium">Total Penerimaan</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{data.length}</div>
                </CardContent>
              </Card>
            </div>

            {/* Alert for Discrepancies */}
            {discrepancyCount > 0 && (
              <Card className="border-orange-200 bg-orange-50">
                <CardHeader className="pb-3">
                  <div className="flex items-center gap-2">
                    <AlertCircle className="w-5 h-5 text-orange-600" />
                    <CardTitle className="text-orange-900">
                      Perhatian: Ada {discrepancyCount} item dengan discrepancy
                    </CardTitle>
                  </div>
                </CardHeader>
              </Card>
            )}

            {/* Table */}
            <Card>
              <CardHeader>
                <CardTitle>Detail Penerimaan</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="border-b">
                      <tr>
                        <th className="text-left py-3 px-4 font-semibold">No Penerimaan</th>
                        <th className="text-left py-3 px-4 font-semibold">Barang</th>
                        <th className="text-center py-3 px-4 font-semibold">Order</th>
                        <th className="text-center py-3 px-4 font-semibold">Diterima</th>
                        <th className="text-center py-3 px-4 font-semibold">Selisih</th>
                        <th className="text-left py-3 px-4 font-semibold">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.map((item) => (
                        <tr key={item.id} className="border-b hover:bg-muted/50">
                          <td className="py-3 px-4 font-medium">{item.noPenerimaan}</td>
                          <td className="py-3 px-4">{item.barang}</td>
                          <td className="py-3 px-4 text-center">{item.ordered}</td>
                          <td className="py-3 px-4 text-center">{item.received}</td>
                          <td
                            className={`py-3 px-4 text-center font-medium ${item.discrepancy !== 0 ? "text-red-600" : "text-green-600"}`}
                          >
                            {item.discrepancy > 0 ? "+" : ""}
                            {item.discrepancy}
                          </td>
                          <td className="py-3 px-4">
                            <span
                              className={`px-2 py-1 rounded-full text-xs font-medium ${
                                item.status === "Complete" ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
                              }`}
                            >
                              {item.status}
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

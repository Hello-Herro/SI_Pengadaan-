"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { DashboardSidebar } from "@/components/dashboard-sidebar"
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { FileText, Download, Calendar } from "lucide-react"
import { useRouter } from "next/navigation"

interface ReportOption {
  id: string
  title: string
  description: string
  icon: React.ReactNode
}

export default function LaporanPage() {
  const router = useRouter()
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [userRole, setUserRole] = useState<"Admin" | "Super Admin" | null>(null)
  const [userName, setUserName] = useState("")
  const [loading, setLoading] = useState(true)
  const [selectedDateRange, setSelectedDateRange] = useState({ start: "", end: "" })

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
      setLoading(false)
    } catch (err) {
      console.error("[v0] Auth error:", err)
      router.push("/login")
    }
  }, [router])

  const handleLogout = () => {
    localStorage.removeItem("user")
    localStorage.removeItem("userRole")
    router.push("/login")
  }

  const reports: ReportOption[] = [
    {
      id: "pengadaan",
      title: "Laporan Pengadaan",
      description: "Laporan lengkap semua permintaan pengadaan dengan status dan nilai",
      icon: <FileText className="w-6 h-6" />,
    },
    {
      id: "penerimaan",
      title: "Laporan Penerimaan",
      description: "Laporan barang yang diterima dengan detail discrepancy",
      icon: <FileText className="w-6 h-6" />,
    },
    {
      id: "vendor",
      title: "Laporan Vendor",
      description: "Analisis vendor berdasarkan volume dan nilai transaksi",
      icon: <FileText className="w-6 h-6" />,
    },
    {
      id: "kartu-stok",
      title: "Laporan Kartu Stok",
      description: "Laporan pergerakan stok barang (in/out) lengkap",
      icon: <FileText className="w-6 h-6" />,
    },
    {
      id: "penjualan",
      title: "Laporan Penjualan",
      description: "Laporan transaksi penjualan dan revenue",
      icon: <FileText className="w-6 h-6" />,
    },
    {
      id: "inventori",
      title: "Laporan Inventori",
      description: "Laporan posisi stok current dengan valuasi",
      icon: <FileText className="w-6 h-6" />,
    },
  ]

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
            <div className="flex h-16 items-center gap-4 px-6">
              <div>
                <h1 className="text-2xl font-bold tracking-tight">Laporan</h1>
                <p className="text-sm text-muted-foreground">Akses berbagai laporan sistem pengadaan</p>
              </div>
            </div>
          </div>

          {/* Content */}
          <main className="flex-1 space-y-6 p-6">
            {/* Date Range Filter */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="w-5 h-5" />
                  Filter Tanggal
                </CardTitle>
                <CardDescription>Pilih rentang tanggal untuk laporan</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Tanggal Mulai</label>
                    <input
                      type="date"
                      value={selectedDateRange.start}
                      onChange={(e) => setSelectedDateRange({ ...selectedDateRange, start: e.target.value })}
                      className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Tanggal Akhir</label>
                    <input
                      type="date"
                      value={selectedDateRange.end}
                      onChange={(e) => setSelectedDateRange({ ...selectedDateRange, end: e.target.value })}
                      className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Reports Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {reports.map((report) => (
                <Card key={report.id} className="hover:shadow-lg transition-shadow cursor-pointer group">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="text-primary/80 group-hover:text-primary transition-colors">{report.icon}</div>
                    </div>
                    <CardTitle className="text-lg">{report.title}</CardTitle>
                    <CardDescription>{report.description}</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <Button variant="outline" size="sm" className="w-full justify-start bg-transparent" asChild>
                      <a href={`/laporan/${report.id}`}>
                        <FileText className="w-4 h-4 mr-2" />
                        Lihat Laporan
                      </a>
                    </Button>
                    <Button variant="ghost" size="sm" className="w-full justify-start text-xs">
                      <Download className="w-4 h-4 mr-2" />
                      Export PDF
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </main>
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}

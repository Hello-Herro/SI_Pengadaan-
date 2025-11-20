"use client"

import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { SidebarProvider, SidebarInset, SidebarTrigger } from "@/components/ui/sidebar"
import { Card } from "@/components/ui/card"
import { DashboardSidebar } from "@/components/dashboard-sidebar"
import { BarChart3, Package, Truck, Box } from "lucide-react"

export default function AdminDashboard() {
  const router = useRouter()
  const [user, setUser] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const userData = localStorage.getItem("user")
    if (!userData) {
      router.push("/login")
      return
    }

    const parsedUser = JSON.parse(userData)
    if (parsedUser.role !== "Admin") {
      router.push("/dashboard/super-admin")
      return
    }

    setUser(parsedUser)
    setLoading(false)
  }, [router])

  const handleLogout = () => {
    localStorage.removeItem("user")
    router.push("/login")
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-muted-foreground">Loading...</div>
      </div>
    )
  }

  return (
    <SidebarProvider>
      <DashboardSidebar role={user?.role} userName={user?.name} onLogout={handleLogout} />

      <SidebarInset>
        {/* Header */}
        <header className="bg-card border-b border-border/50 sticky top-0 z-40">
          <div className="flex items-center justify-between px-4 py-4">
            <div className="flex items-center gap-4">
              <SidebarTrigger />
              <div>
                <h1 className="text-2xl font-bold text-foreground">Dashboard Admin</h1>
                <p className="text-muted-foreground text-sm">Selamat datang, {user?.name}</p>
              </div>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 p-4 md:p-8">
          {/* Stat Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {[
              { label: "Total Pengadaan", value: "0", icon: BarChart3, color: "text-blue-500" },
              { label: "Penerimaan", value: "0", icon: Package, color: "text-green-500" },
              { label: "Vendor", value: "0", icon: Truck, color: "text-purple-500" },
              { label: "Barang", value: "0", icon: Box, color: "text-orange-500" },
            ].map((stat) => {
              const Icon = stat.icon
              return (
                <Card key={stat.label} className="p-6 border-border/50 hover:border-border/80 transition-colors">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-muted-foreground text-sm">{stat.label}</p>
                      <p className="text-3xl font-bold text-foreground mt-2">{stat.value}</p>
                    </div>
                    <Icon className={`size-8 opacity-20 ${stat.color}`} />
                  </div>
                </Card>
              )
            })}
          </div>

          {/* Quick Stats */}
          <Card className="p-6 border-border/50">
            <h2 className="text-lg font-semibold text-foreground mb-4">Status Transaksi</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[
                { label: "Menunggu Persetujuan", value: "5", color: "bg-yellow-100" },
                { label: "Disetujui", value: "12", color: "bg-green-100" },
                { label: "Ditolak", value: "2", color: "bg-red-100" },
              ].map((stat) => (
                <div key={stat.label} className={`${stat.color} rounded-lg p-4`}>
                  <p className="text-sm font-medium text-gray-700">{stat.label}</p>
                  <p className="text-3xl font-bold text-gray-900 mt-2">{stat.value}</p>
                </div>
              ))}
            </div>
          </Card>
        </main>
      </SidebarInset>
    </SidebarProvider>
  )
}

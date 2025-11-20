"use client"

import { useState, useEffect } from "react"
import { SidebarProvider, SidebarInset, SidebarTrigger } from "@/components/ui/sidebar"
import { DashboardSidebar } from "@/components/dashboard-sidebar"
import { Card } from "@/components/ui/card"
import { useRouter } from "next/navigation"
import { BarChart3 } from "lucide-react"

export default function MarginPage() {
  const router = useRouter()
  const [user, setUser] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [data, setData] = useState<any[]>([])

  useEffect(() => {
    const userData = localStorage.getItem("user")
    if (!userData) {
      router.push("/login")
      return
    }

    const parsedUser = JSON.parse(userData)
    if (parsedUser.role !== "Super Admin") {
      router.push("/dashboard/admin")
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
        <header className="bg-card border-b border-border/50 sticky top-0 z-40">
          <div className="flex items-center justify-between px-4 py-4">
            <div className="flex items-center gap-4">
              <SidebarTrigger />
              <div>
                <h1 className="text-2xl font-bold text-foreground">Margin Penjualan</h1>
                <p className="text-muted-foreground text-sm">Kelola margin penjualan</p>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 md:p-8">
          <Card className="p-6 border-border/50">
            <div className="text-center py-12">
              <BarChart3 className="size-12 mx-auto text-muted-foreground/50 mb-4" />
              <p className="text-muted-foreground">Margin Penjualan - Data kosong</p>
            </div>
          </Card>
        </main>
      </SidebarInset>
    </SidebarProvider>
  )
}

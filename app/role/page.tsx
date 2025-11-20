"use client"

import { useState, useEffect } from "react"
import { SidebarProvider, SidebarInset, SidebarTrigger } from "@/components/ui/sidebar"
import { DashboardSidebar } from "@/components/dashboard-sidebar"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { useRouter } from "next/navigation"
import { Shield, Trash2 } from "lucide-react"

interface Role {
  idrole: number
  nama_role: string
}

export default function RolePage() {
  const router = useRouter()
  const [user, setUser] = useState<any>(null)
  const [roles, setRoles] = useState<Role[]>([])
  const [loading, setLoading] = useState(true)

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
    fetchRoles()
  }, [router])

  const fetchRoles = async () => {
    try {
      const res = await fetch("/api/roles")
      if (!res.ok) throw new Error("Failed to fetch roles")
      const data = await res.json()
      console.log("[v0] Roles fetched:", data)
      setRoles(data)
    } catch (error) {
      console.error("[v0] Error fetching roles:", error)
    } finally {
      setLoading(false)
    }
  }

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
                <h1 className="text-2xl font-bold text-foreground">Role Management</h1>
                <p className="text-muted-foreground text-sm">Kelola role sistem</p>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 md:p-8">
          {roles.length === 0 ? (
            <Card className="p-6 border-border/50">
              <div className="text-center py-12">
                <Shield className="size-12 mx-auto text-muted-foreground/50 mb-4" />
                <p className="text-muted-foreground">Tidak ada data role</p>
              </div>
            </Card>
          ) : (
            <Card className="border-border/50 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-muted/50 border-b border-border/50">
                    <tr>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">ID</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">Nama Role</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {roles.map((r) => (
                      <tr key={r.idrole} className="border-b border-border/50 hover:bg-muted/30 transition-colors">
                        <td className="px-6 py-4 text-sm text-foreground">{r.idrole}</td>
                        <td className="px-6 py-4 text-sm text-foreground">{r.nama_role}</td>
                        <td className="px-6 py-4 text-sm">
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-destructive hover:text-destructive hover:bg-destructive/10"
                          >
                            <Trash2 className="size-4" />
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          )}
        </main>
      </SidebarInset>
    </SidebarProvider>
  )
}

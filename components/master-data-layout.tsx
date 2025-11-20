"use client"

import type { ReactNode } from "react"
import { SidebarProvider, SidebarInset, SidebarTrigger } from "@/components/ui/sidebar"
import { DashboardSidebar } from "@/components/dashboard-sidebar"
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"

interface MasterDataLayoutProps {
  title: string
  description: string
  role: "Admin" | "Super Admin"
  userName?: string
  onLogout: () => void
  onAddNew?: () => void
  children: ReactNode
}

export function MasterDataLayout({
  title,
  description,
  role,
  userName,
  onLogout,
  onAddNew,
  children,
}: MasterDataLayoutProps) {
  return (
    <SidebarProvider>
      <DashboardSidebar role={role} userName={userName} onLogout={onLogout} />

      <SidebarInset>
        {/* Header */}
        <header className="bg-card border-b border-border/50 sticky top-0 z-40">
          <div className="flex items-center justify-between px-4 py-4">
            <div className="flex items-center gap-4">
              <SidebarTrigger />
              <div>
                <h1 className="text-2xl font-bold text-foreground">{title}</h1>
                <p className="text-muted-foreground text-sm">{description}</p>
              </div>
            </div>
            {onAddNew && (
              <Button onClick={onAddNew} className="gap-2">
                <Plus className="size-4" />
                Add New
              </Button>
            )}
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 p-4 md:p-8">{children}</main>
      </SidebarInset>
    </SidebarProvider>
  )
}

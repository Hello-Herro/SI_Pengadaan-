"use client"

import Link from "next/link"
import { LayoutDashboard, Box, Users, Package, Truck, BarChart3, Settings, LogOut } from "lucide-react"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarGroup,
  SidebarGroupLabel,
} from "@/components/ui/sidebar"
import { Button } from "@/components/ui/button"

interface DashboardSidebarProps {
  role: "Admin" | "Super Admin"
  userName?: string
  onLogout: () => void
}

export function DashboardSidebar({ role, userName, onLogout }: DashboardSidebarProps) {
  const menuItems = {
    main: [
      {
        label: "Dashboard",
        icon: LayoutDashboard,
        href: role === "Admin" ? "/dashboard/admin" : "/dashboard/super-admin",
      },
    ],
    master: [
      { label: "Barang", icon: Box, href: "/barang" },
      { label: "Satuan", icon: Package, href: "/satuan" },
      { label: "Vendor", icon: Truck, href: "/vendor" },
      ...(role === "Super Admin" ? [{ label: "Margin", icon: BarChart3, href: "/margin" }] : []),
      ...(role === "Super Admin" ? [{ label: "User", icon: Users, href: "/user" }] : []),
      ...(role === "Super Admin" ? [{ label: "Role", icon: Users, href: "/role" }] : []),
    ],
    transaction: [
      ...(role === "Super Admin" ? [{ label: "Kartu Stok", icon: Package, href: "/kartu-stok" }] : []),
      { label: "Pengadaan", icon: BarChart3, href: "/pengadaan" },
      { label: "Penerimaan", icon: Package, href: "/penerimaan" },
      ...(role === "Super Admin" ? [{ label: "Penjualan", icon: BarChart3, href: "/penjualan" }] : []),
    ],
    ...(role === "Super Admin" && {
      admin: [
        { label: "Laporan", icon: BarChart3, href: "/laporan" },
        { label: "Settings", icon: Settings, href: "/settings" },
      ],
    }),
  }

  return (
    <Sidebar>
      {/* Header */}
      <SidebarHeader className="border-b border-border/50">
        <div className="flex items-center gap-2 px-2">
          <div className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-primary/20">
            <svg className="w-5 h-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M20 7l-8-4m0 0L4 7m16 0l-8 4m0 0l8 4m-8-4v10l8-4m0 0l-8-4m0 0L4 15m16 0l-8 4"
              />
            </svg>
          </div>
          <div>
            <p className="text-sm font-bold text-foreground">SI Pengadaan</p>
            <p className="text-xs text-muted-foreground">{role}</p>
          </div>
        </div>
      </SidebarHeader>

      {/* Content */}
      <SidebarContent>
        {/* Main Menu */}
        <SidebarGroup>
          <SidebarMenu>
            {menuItems.main.map((item) => {
              const Icon = item.icon
              return (
                <SidebarMenuItem key={item.label}>
                  <SidebarMenuButton asChild>
                    <Link href={item.href}>
                      <Icon className="size-4" />
                      <span>{item.label}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              )
            })}
          </SidebarMenu>
        </SidebarGroup>

        {/* Data Master */}
        <SidebarGroup>
          <SidebarGroupLabel>Data Master</SidebarGroupLabel>
          <SidebarMenu>
            {menuItems.master.map((item) => {
              const Icon = item.icon
              return (
                <SidebarMenuItem key={item.label}>
                  <SidebarMenuButton asChild>
                    <Link href={item.href}>
                      <Icon className="size-4" />
                      <span>{item.label}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              )
            })}
          </SidebarMenu>
        </SidebarGroup>

        {/* Transaksi */}
        <SidebarGroup>
          <SidebarGroupLabel>Transaksi</SidebarGroupLabel>
          <SidebarMenu>
            {menuItems.transaction.map((item) => {
              const Icon = item.icon
              return (
                <SidebarMenuItem key={item.label}>
                  <SidebarMenuButton asChild>
                    <Link href={item.href}>
                      <Icon className="size-4" />
                      <span>{item.label}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              )
            })}
          </SidebarMenu>
        </SidebarGroup>

        {/* Admin Menu - Super Admin Only */}
        {role === "Super Admin" && menuItems.admin && (
          <SidebarGroup>
            <SidebarGroupLabel>Admin</SidebarGroupLabel>
            <SidebarMenu>
              {menuItems.admin.map((item) => {
                const Icon = item.icon
                return (
                  <SidebarMenuItem key={item.label}>
                    <SidebarMenuButton asChild>
                      <Link href={item.href}>
                        <Icon className="size-4" />
                        <span>{item.label}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                )
              })}
            </SidebarMenu>
          </SidebarGroup>
        )}
      </SidebarContent>

      {/* Footer */}
      <SidebarFooter className="border-t border-border/50">
        <div className="space-y-3">
          <div className="px-2 py-2 bg-secondary/30 rounded-lg text-sm">
            <p className="text-foreground font-medium truncate">{userName}</p>
            <p className="text-muted-foreground text-xs">{role}</p>
          </div>
          <Button onClick={onLogout} variant="outline" size="sm" className="w-full justify-start bg-transparent">
            <LogOut className="size-4" />
            <span>Logout</span>
          </Button>
        </div>
      </SidebarFooter>
    </Sidebar>
  )
}

"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { MasterDataLayout } from "@/components/master-data-layout"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { StatusBadge } from "@/components/status-badge"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Trash2, Eye, Search } from "lucide-react"

interface PengadaanItem {
  id: number
  nomor: string
  vendor: string
  barang: string
  quantity: number
  unit: string
  harga: number
  total: number
  tanggal: string
  status: "pending" | "approved" | "rejected" | "completed"
}

const mockPengadaan: PengadaanItem[] = [
  {
    id: 1,
    nomor: "PD-2025-001",
    vendor: "PT. Maju Jaya",
    barang: "Laptop ASUS",
    quantity: 5,
    unit: "Pcs",
    harga: 8000000,
    total: 40000000,
    tanggal: "2025-01-15",
    status: "approved",
  },
  {
    id: 2,
    nomor: "PD-2025-002",
    vendor: "CV. Berkah Abadi",
    barang: "Kertas A4",
    quantity: 100,
    unit: "Rim",
    harga: 50000,
    total: 5000000,
    tanggal: "2025-01-16",
    status: "pending",
  },
  {
    id: 3,
    nomor: "PD-2025-003",
    vendor: "UD. Sentosa Group",
    barang: "Meja Kantor",
    quantity: 10,
    unit: "Pcs",
    harga: 1500000,
    total: 15000000,
    tanggal: "2025-01-17",
    status: "completed",
  },
]

export default function PengadaanPage() {
  const router = useRouter()
  const [user, setUser] = useState<any>(null)
  const [pengadaan, setPengadaan] = useState<PengadaanItem[]>(mockPengadaan)
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [selectedItem, setSelectedItem] = useState<PengadaanItem | null>(null)
  const [formData, setFormData] = useState({
    nomor: "",
    vendor: "",
    barang: "",
    quantity: "",
    unit: "",
    harga: "",
    tanggal: "",
  })

  useEffect(() => {
    const userData = localStorage.getItem("user")
    if (!userData) {
      router.push("/login")
      return
    }
    setUser(JSON.parse(userData))
    setLoading(false)
  }, [router])

  const handleLogout = () => {
    localStorage.removeItem("user")
    router.push("/login")
  }

  const handleAddNew = () => {
    setSelectedItem(null)
    setFormData({
      nomor: "",
      vendor: "",
      barang: "",
      quantity: "",
      unit: "",
      harga: "",
      tanggal: "",
    })
    setIsDialogOpen(true)
  }

  const handleView = (item: PengadaanItem) => {
    setSelectedItem(item)
    setFormData({
      nomor: item.nomor,
      vendor: item.vendor,
      barang: item.barang,
      quantity: item.quantity.toString(),
      unit: item.unit,
      harga: item.harga.toString(),
      tanggal: item.tanggal,
    })
    setIsDialogOpen(true)
  }

  const handleSave = () => {
    if (formData.nomor && formData.vendor && formData.barang) {
      const newItem = {
        id: selectedItem?.id || pengadaan.length + 1,
        ...formData,
        quantity: Number.parseInt(formData.quantity) || 0,
        harga: Number.parseInt(formData.harga) || 0,
        total: (Number.parseInt(formData.quantity) || 0) * (Number.parseInt(formData.harga) || 0),
        status: selectedItem?.status || ("pending" as const),
      }

      if (selectedItem) {
        setPengadaan(pengadaan.map((p) => (p.id === selectedItem.id ? newItem : p)))
      } else {
        setPengadaan([...pengadaan, newItem])
      }
      setIsDialogOpen(false)
    }
  }

  const handleDelete = (item: PengadaanItem) => {
    setPengadaan(pengadaan.filter((p) => p.id !== item.id))
  }

  const filteredData = pengadaan.filter((item) =>
    Object.values(item).some((value) => value && value.toString().toLowerCase().includes(search.toLowerCase())),
  )

  const totalValue = filteredData.reduce((sum, item) => sum + item.total, 0)

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-muted-foreground">Loading...</div>
      </div>
    )
  }

  return (
    <MasterDataLayout
      title="Pengadaan (Procurement)"
      description="Manage procurement requests and approvals"
      role={user?.role}
      userName={user?.name}
      onLogout={handleLogout}
      onAddNew={handleAddNew}
    >
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <Card className="p-4 border-border/50">
          <p className="text-muted-foreground text-sm">Total Requests</p>
          <p className="text-3xl font-bold text-foreground mt-2">{filteredData.length}</p>
        </Card>
        <Card className="p-4 border-border/50">
          <p className="text-muted-foreground text-sm">Total Value</p>
          <p className="text-3xl font-bold text-foreground mt-2">Rp {(totalValue / 1000000).toFixed(1)}M</p>
        </Card>
        <Card className="p-4 border-border/50">
          <p className="text-muted-foreground text-sm">Pending Approval</p>
          <p className="text-3xl font-bold text-yellow-600 mt-2">
            {filteredData.filter((p) => p.status === "pending").length}
          </p>
        </Card>
      </div>

      {/* Search and Table */}
      <Card className="border-border/50">
        <div className="p-4 border-b border-border/50 flex items-center gap-2">
          <Search className="size-4 text-muted-foreground" />
          <Input
            placeholder="Search..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="max-w-sm bg-background border-border"
          />
        </div>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="border-border/50">
                <TableHead className="text-foreground font-semibold">No. Pengadaan</TableHead>
                <TableHead className="text-foreground font-semibold">Vendor</TableHead>
                <TableHead className="text-foreground font-semibold">Barang</TableHead>
                <TableHead className="text-foreground font-semibold text-right">Qty</TableHead>
                <TableHead className="text-foreground font-semibold text-right">Total</TableHead>
                <TableHead className="text-foreground font-semibold">Status</TableHead>
                <TableHead className="text-foreground font-semibold">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredData.length > 0 ? (
                filteredData.map((item) => (
                  <TableRow key={item.id} className="border-border/50 hover:bg-secondary/30">
                    <TableCell className="text-foreground font-medium">{item.nomor}</TableCell>
                    <TableCell className="text-foreground">{item.vendor}</TableCell>
                    <TableCell className="text-foreground">{item.barang}</TableCell>
                    <TableCell className="text-foreground text-right">
                      {item.quantity} {item.unit}
                    </TableCell>
                    <TableCell className="text-foreground text-right">
                      Rp {(item.total / 1000000).toFixed(1)}M
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={item.status} />
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Button variant="ghost" size="sm" onClick={() => handleView(item)} title="View/Edit">
                          <Eye className="size-4" />
                        </Button>
                        {item.status === "pending" && (
                          <Button variant="ghost" size="sm" onClick={() => handleDelete(item)} title="Delete">
                            <Trash2 className="size-4 text-destructive" />
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                    No data found
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </Card>

      {/* Add/Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="bg-card border-border/50">
          <DialogHeader>
            <DialogTitle className="text-foreground">
              {selectedItem ? "View/Edit Pengadaan" : "Create New Pengadaan"}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4 max-h-[60vh] overflow-y-auto">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-foreground">No. Pengadaan</label>
                <Input
                  placeholder="e.g., PD-2025-001"
                  value={formData.nomor}
                  onChange={(e) => setFormData({ ...formData, nomor: e.target.value })}
                  className="mt-1 bg-input border-border"
                />
              </div>
              <div>
                <label className="text-sm font-medium text-foreground">Tanggal</label>
                <Input
                  type="date"
                  value={formData.tanggal}
                  onChange={(e) => setFormData({ ...formData, tanggal: e.target.value })}
                  className="mt-1 bg-input border-border"
                />
              </div>
            </div>
            <div>
              <label className="text-sm font-medium text-foreground">Vendor</label>
              <Input
                placeholder="Vendor name"
                value={formData.vendor}
                onChange={(e) => setFormData({ ...formData, vendor: e.target.value })}
                className="mt-1 bg-input border-border"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-foreground">Barang</label>
              <Input
                placeholder="Item name"
                value={formData.barang}
                onChange={(e) => setFormData({ ...formData, barang: e.target.value })}
                className="mt-1 bg-input border-border"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-foreground">Quantity</label>
                <Input
                  type="number"
                  placeholder="Qty"
                  value={formData.quantity}
                  onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                  className="mt-1 bg-input border-border"
                />
              </div>
              <div>
                <label className="text-sm font-medium text-foreground">Unit</label>
                <Input
                  placeholder="Unit"
                  value={formData.unit}
                  onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                  className="mt-1 bg-input border-border"
                />
              </div>
            </div>
            <div>
              <label className="text-sm font-medium text-foreground">Harga Satuan (Rp)</label>
              <Input
                type="number"
                placeholder="Price per unit"
                value={formData.harga}
                onChange={(e) => setFormData({ ...formData, harga: e.target.value })}
                className="mt-1 bg-input border-border"
              />
            </div>
            {formData.quantity && formData.harga && (
              <Card className="p-4 bg-primary/5 border-primary/20">
                <div className="flex justify-between items-center">
                  <span className="text-foreground font-medium">Total:</span>
                  <span className="text-lg font-bold text-primary">
                    Rp{" "}
                    {(
                      (Number.parseInt(formData.quantity) || 0) * (Number.parseInt(formData.harga) || 0)
                    ).toLocaleString("id-ID")}
                  </span>
                </div>
              </Card>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSave}>{selectedItem ? "Update" : "Create"} Pengadaan</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </MasterDataLayout>
  )
}

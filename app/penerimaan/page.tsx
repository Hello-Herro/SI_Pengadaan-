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
import { Trash2, Eye, Search, CheckCircle2 } from "lucide-react"

interface PenerimaanItem {
  id: number
  nomor: string
  noPengadaan: string
  vendor: string
  barang: string
  quantityOrder: number
  quantityReceived: number
  unit: string
  tanggal: string
  status: "pending" | "approved" | "rejected" | "completed"
}

export default function PenerimaanPage() {
  const router = useRouter()
  const [user, setUser] = useState<any>(null)
  const [penerimaan, setPenerimaan] = useState<PenerimaanItem[]>([])  // Ganti dari mock ke empty (isi dari API)
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [selectedItem, setSelectedItem] = useState<PenerimaanItem | null>(null)
  const [formData, setFormData] = useState({
    nomor: "",
    noPengadaan: "",
    vendor: "",
    barang: "",
    quantityOrder: "",
    quantityReceived: "",
    unit: "",
    tanggal: "",
  })

  useEffect(() => {
    const userData = localStorage.getItem("user")
    if (!userData) {
      router.push("/login")
      return
    }
    setUser(JSON.parse(userData))

    // Fetch data real dari API (ganti mock)
    const fetchPenerimaan = async () => {
      try {
        const response = await fetch('/api/penerimaan')
        if (!response.ok) throw new Error(`HTTP ${response.status}: Failed to fetch penerimaan`)
        const data = await response.json()
        // Map data dari VIEW ke format PenerimaanItem (agar tampilan tetap sama)
        const mappedData = data.map((item: any) => ({
          id: item.idpenerimaan,
          nomor: `PN-2025-${item.idpenerimaan.toString().padStart(3, '0')}`,  // Generate nomor
          noPengadaan: `PD-2025-${item.idpengadaan || 1}`,  // Fallback dari pengadaan ID (extend jika ada JOIN)
          vendor: item.nama_vendor || 'Unknown Vendor',
          barang: 'Various Items',  // Fallback; bisa extend subquery detail barang
          quantityOrder: 0,  // Fallback; bisa hitung dari pengadaan terkait
          quantityReceived: item.total_terima || 0,  // Subquery jumlah terima
          unit: 'Pcs',  // Fallback; bisa dari barang
          tanggal: new Date(item.created_at).toLocaleDateString('id-ID'),  // Format tanggal
          status: mapStatus(item.status),  // Map 'A' → "approved", dll.
        }))
        setPenerimaan(mappedData)
      } catch (error: any) {
        console.error('Error fetching penerimaan:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchPenerimaan()
  }, [router])

  // Helper: Map status DB ke UI
  const mapStatus = (dbStatus: string): PenerimaanItem['status'] => {
    switch (dbStatus) {
      case 'A': return "approved"
      case 'P': return "pending"
      case 'C': return "completed"
      case 'R': return "rejected"
      default: return "pending"
    }
  }

  const handleLogout = () => {
    localStorage.removeItem("user")
    router.push("/login")
  }

  const handleAddNew = () => {
    setSelectedItem(null)
    setFormData({
      nomor: "",
      noPengadaan: "",
      vendor: "",
      barang: "",
      quantityOrder: "",
      quantityReceived: "",
      unit: "",
      tanggal: "",
    })
    setIsDialogOpen(true)
  }

  const handleView = (item: PenerimaanItem) => {
    setSelectedItem(item)
    setFormData({
      nomor: item.nomor,
      noPengadaan: item.noPengadaan,
      vendor: item.vendor,
      barang: item.barang,
      quantityOrder: item.quantityOrder.toString(),
      quantityReceived: item.quantityReceived.toString(),
      unit: item.unit,
      tanggal: item.tanggal,
    })
    setIsDialogOpen(true)
  }

  const handleSave = async () => {
    if (formData.nomor && formData.noPengadaan && formData.barang) {
      try {
        const quantityOrder = Number.parseInt(formData.quantityOrder) || 0
        const quantityReceived = Number.parseInt(formData.quantityReceived) || 0
        const newItem = {
          id: selectedItem?.id || penerimaan.length + 1,
          nomor: formData.nomor,
          noPengadaan: formData.noPengadaan,
          vendor: formData.vendor,
          barang: formData.barang,
          quantityOrder,
          quantityReceived,
          unit: formData.unit,
          tanggal: formData.tanggal,
          status: selectedItem?.status || "pending",
        }

        let response
        if (selectedItem) {
          // Edit: PUT (update quantityReceived atau status)
          response = await fetch('/api/penerimaan', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              idpenerimaan: selectedItem.id,
              status: newItem.status,
            }),
          })
        } else {
          // Add: POST
          response = await fetch('/api/penerimaan', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              status: newItem.status,
              idpengadaan: 1,  // Fallback; bisa dropdown
              iduser: user.id || 1,  // Dari login
            }),
          })
        }
        if (!response.ok) throw new Error(`HTTP ${response.status}: Failed to save penerimaan`)
        const result = await response.json()

        // Re-fetch data (update table)
        const refreshResponse = await fetch('/api/penerimaan')
        if (!refreshResponse.ok) throw new Error('Failed to refresh')
        const refreshedData = await refreshResponse.json()
        const mappedRefreshedData = refreshedData.map((item: any) => ({
          id: item.idpenerimaan,
          nomor: `PN-2025-${item.idpenerimaan.toString().padStart(3, '0')}`,
          noPengadaan: `PD-2025-${item.idpengadaan || 1}`,
          vendor: item.nama_vendor || 'Unknown Vendor',
          barang: 'Various Items',
          quantityOrder: 0,  // Fallback
          quantityReceived: item.total_terima || 0,
          unit: 'Pcs',
          tanggal: new Date(item.created_at).toLocaleDateString('id-ID'),
          status: mapStatus(item.status),
        }))
        setPenerimaan(mappedRefreshedData)

        setIsDialogOpen(false)
      } catch (error: any) {
        console.error('Error saving penerimaan:', error)
        alert(`Gagal menyimpan penerimaan: ${error.message}`)
      }
    }
  }

  const handleComplete = async (item: PenerimaanItem) => {
    try {
      const response = await fetch('/api/penerimaan', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          idpenerimaan: item.id,
          status: 'completed',
        }),
      })
      if (!response.ok) throw new Error('Failed to complete')
      const result = await response.json()

      // Re-fetch
      const refreshResponse = await fetch('/api/penerimaan')
      if (!refreshResponse.ok) throw new Error('Failed to refresh')
      const refreshedData = await refreshResponse.json()
      const mappedRefreshedData = refreshedData.map((item: any) => ({
        id: item.idpenerimaan,
        nomor: `PN-2025-${item.idpenerimaan.toString().padStart(3, '0')}`,
        noPengadaan: `PD-2025-${item.idpengadaan || 1}`,
        vendor: item.nama_vendor || 'Unknown Vendor',
        barang: 'Various Items',
        quantityOrder: 0,
        quantityReceived: item.total_terima || 0,
        unit: 'Pcs',
        tanggal: new Date(item.created_at).toLocaleDateString('id-ID'),
        status: mapStatus(item.status),
      }))
      setPenerimaan(mappedRefreshedData)
    } catch (error: any) {
      console.error('Error completing penerimaan:', error)
      alert('Gagal menyelesaikan penerimaan')
    }
  }

  const handleDelete = async (item: PenerimaanItem) => {
    try {
      // DELETE ke API (asumsi endpoint DELETE nanti; sementara re-fetch simulasi)
      // await fetch(`/api/penerimaan/${item.id}`, { method: 'DELETE' })

      // Re-fetch untuk update table
      const response = await fetch('/api/penerimaan')
      if (!response.ok) throw new Error('Failed to refresh after delete')
      const data = await response.json()
      const mappedData = data.map((item: any) => ({
        id: item.idpenerimaan,
        nomor: `PN-2025-${item.idpenerimaan.toString().padStart(3, '0')}`,
        noPengadaan: `PD-2025-${item.idpengadaan || 1}`,
        vendor: item.nama_vendor || 'Unknown Vendor',
        barang: 'Various Items',
        quantityOrder: 0,
        quantityReceived: item.total_terima || 0,
        unit: 'Pcs',
        tanggal: new Date(item.created_at).toLocaleDateString('id-ID'),
        status: mapStatus(item.status),
      }))
      setPenerimaan(mappedData)
    } catch (error: any) {
      console.error('Error deleting penerimaan:', error)
    }
  }

  const filteredData = penerimaan.filter((item) =>
    Object.values(item).some((value) => value && value.toString().toLowerCase().includes(search.toLowerCase())),
  )

  const discrepancies = filteredData.filter((p) => p.quantityOrder !== p.quantityReceived).length

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-muted-foreground">Loading...</div>
      </div>
    )
  }

  return (
    <MasterDataLayout
      title="Penerimaan (Receiving)"
      description="Track and manage goods receiving and verification"
      role={user?.role}
      userName={user?.name}
      onLogout={handleLogout}
      onAddNew={handleAddNew}
    >
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <Card className="p-4 border-border/50">
          <p className="text-muted-foreground text-sm">Total Receipts</p>
          <p className="text-3xl font-bold text-foreground mt-2">{filteredData.length}</p>
        </Card>
        <Card className="p-4 border-border/50">
          <p className="text-muted-foreground text-sm">Completed</p>
          <p className="text-3xl font-bold text-green-600 mt-2">
            {filteredData.filter((p) => p.status === "completed").length}
          </p>
        </Card>
        <Card className="p-4 border-border/50">
          <p className="text-muted-foreground text-sm">Pending</p>
          <p className="text-3xl font-bold text-yellow-600 mt-2">
            {filteredData.filter((p) => p.status === "pending").length}
          </p>
        </Card>
        <Card className="p-4 border-border/50">
          <p className="text-muted-foreground text-sm">Discrepancies</p>
          <p className="text-3xl font-bold text-orange-600 mt-2">{discrepancies}</p>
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
                <TableHead className="text-foreground font-semibold">No. Penerimaan</TableHead>
                <TableHead className="text-foreground font-semibold">No. Pengadaan</TableHead>
                <TableHead className="text-foreground font-semibold">Vendor</TableHead>
                <TableHead className="text-foreground font-semibold">Barang</TableHead>
                <TableHead className="text-foreground font-semibold text-right">Order</TableHead>
                <TableHead className="text-foreground font-semibold text-right">Received</TableHead>
                <TableHead className="text-foreground font-semibold">Status</TableHead>
                <TableHead className="text-foreground font-semibold">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredData.length > 0 ? (
                filteredData.map((item) => {
                  const hasDiscrepancy = item.quantityOrder !== item.quantityReceived
                  return (
                    <TableRow key={item.id} className="border-border/50 hover:bg-secondary/30">
                      <TableCell className="text-foreground font-medium">{item.nomor}</TableCell>
                      <TableCell className="text-foreground">{item.noPengadaan}</TableCell>
                      <TableCell className="text-foreground">{item.vendor}</TableCell>
                      <TableCell className="text-foreground">{item.barang}</TableCell>
                      <TableCell className="text-foreground text-right">
                        {item.quantityOrder} {item.unit}
                      </TableCell>
                      <TableCell
                        className={`text-right font-medium ${hasDiscrepancy ? "text-orange-600" : "text-foreground"}`}
                      >
                        {item.quantityReceived} {item.unit}
                        {hasDiscrepancy && (
                          <div className="text-xs text-orange-500">
                            (Diff: {item.quantityOrder - item.quantityReceived})
                          </div>
                        )}
                      </TableCell>
                      <TableCell>
                        <StatusBadge status={item.status} />
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Button variant="ghost" size="sm" onClick={() => handleView(item)} title="View/Edit">
                            <Eye className="size-4" />
                          </Button>
                          {item.status !== "completed" && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleComplete(item)}
                              title="Mark Complete"
                            >
                              <CheckCircle2 className="size-4 text-green-600" />
                            </Button>
                          )}
                          {item.status === "pending" && (
                            <Button variant="ghost" size="sm" onClick={() => handleDelete(item)} title="Delete">
                              <Trash2 className="size-4 text-destructive" />
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  )
                })
              ) : (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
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
              {selectedItem ? "View/Edit Penerimaan" : "Create New Penerimaan"}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4 max-h-[60vh] overflow-y-auto">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-foreground">No. Penerimaan</label>
                <Input
                  placeholder="e.g., PN-2025-001"
                  value={formData.nomor}
                  onChange={(e) => setFormData({ ...formData, nomor: e.target.value })}
                  className="mt-1 bg-input border-border"
                />
              </div>
              <div>
                <label className="text-sm font-medium text-foreground">No. Pengadaan</label>
                <Input
                  placeholder="e.g., PD-2025-001"
                  value={formData.noPengadaan}
                  onChange={(e) => setFormData({ ...formData, noPengadaan: e.target.value })}
                  className="mt-1 bg-input border-border"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-foreground">Tanggal</label>
                <Input
                  type="date"
                  value={formData.tanggal}
                  onChange={(e) => setFormData({ ...formData, tanggal: e.target.value })}
                  className="mt-1 bg-input border-border"
                />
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
            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="text-sm font-medium text-foreground">Order Qty</label>
                <Input
                  type="number"
                  placeholder="Qty ordered"
                  value={formData.quantityOrder}
                  onChange={(e) => setFormData({ ...formData, quantityOrder: e.target.value })}
                  disabled
                  className="mt-1 bg-input border-border opacity-60"
                />
              </div>
              <div>
                <label className="text-sm font-medium text-foreground">Received Qty</label>
                <Input
                  type="number"
                  placeholder="Qty received"
                  value={formData.quantityReceived}
                  onChange={(e) => setFormData({ ...formData, quantityReceived: e.target.value })}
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
            {formData.quantityOrder && formData.quantityReceived && (
              <Card
                className={`p-4 ${Number.parseInt(formData.quantityOrder) === Number.parseInt(formData.quantityReceived) ? "bg-green-100/30 border-green-200" : "bg-orange-100/30 border-orange-200"}`}
              >
                <div className="flex justify-between items-center">
                  <span className="text-foreground font-medium">Discrepancy:</span>
                  <span
                    className={`text-lg font-bold ${Number.parseInt(formData.quantityOrder) === Number.parseInt(formData.quantityReceived) ? "text-green-600" : "text-orange-600"}`}
                  >
                    {Number.parseInt(formData.quantityOrder) - Number.parseInt(formData.quantityReceived)}{" "}
                    {formData.unit}
                  </span>
                </div>
              </Card>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSave}>{selectedItem ? "Update" : "Create"} Penerimaan</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </MasterDataLayout>
  )
}
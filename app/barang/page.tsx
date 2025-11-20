"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { MasterDataLayout } from "@/components/master-data-layout"
import { DataTable } from "@/components/data-table"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"

export default function BarangPage() {
  const router = useRouter()
  const [user, setUser] = useState<any>(null)
  const [barang, setBarang] = useState<any[]>([])  // Ganti dari mock ke empty array (akan diisi dari API)
  const [loading, setLoading] = useState(true)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [formData, setFormData] = useState({
    name: "",
    category: "",
    stock: "",
    unit: "",
  })

  useEffect(() => {
    const userData = localStorage.getItem("user")
    if (!userData) {
      router.push("/login")
      return
    }
    setUser(JSON.parse(userData))

    // Fetch data real dari API (ganti mock)
    const fetchBarang = async () => {
      try {
        const response = await fetch('/api/barang')
        if (!response.ok) throw new Error('Failed to fetch barang')
        const data = await response.json()
        // Map data dari VIEW ke format mock (agar tampilan tetap sama)
        const mappedData = data.map((item: any) => ({
          id: item.idbarang,
          name: item.nama,
          category: item.jenis || 'General',  // Map 'jenis' ke category; fallback 'General'
          stock: item.stok_sisa || item.stok || 0,  // Prioritaskan subquery stok_sisa
          unit: item.nama_satuan || 'Pcs',
        }))
        setBarang(mappedData)
      } catch (error: any) {
        console.error('Error fetching barang:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchBarang()
  }, [router])

  const handleLogout = () => {
    localStorage.removeItem("user")
    router.push("/login")
  }

  const handleAddNew = () => {
    setFormData({ name: "", category: "", stock: "", unit: "" })
    setIsDialogOpen(true)
  }

  const handleSave = async () => {
    if (formData.name && formData.category) {
      try {
        // POST ke API untuk tambah barang
        const response = await fetch('/api/barang', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            nama: formData.name,
            jenis: formData.category,  // Map category ke jenis
            harga: 0,  // Default; bisa tambah field di form jika perlu
            stok: Number.parseInt(formData.stock) || 0,
            idsatuan: 1,  // Default idsatuan=1 (Pcs); bisa tambah dropdown
          }),
        })
        if (!response.ok) throw new Error('Failed to save')
        const result = await response.json()

        // Re-fetch data setelah sukses (update table otomatis)
        const refreshResponse = await fetch('/api/barang')
        const refreshedData = await refreshResponse.json()
        const mappedRefreshedData = refreshedData.map((item: any) => ({
          id: item.idbarang,
          name: item.nama,
          category: item.jenis || 'General',
          stock: item.stok_sisa || item.stok || 0,
          unit: item.nama_satuan || 'Pcs',
        }))
        setBarang(mappedRefreshedData)

        setIsDialogOpen(false)
        setFormData({ name: "", category: "", stock: "", unit: "" })
      } catch (error: any) {
        console.error('Error saving barang:', error)
        alert('Gagal menambahkan barang')  // Sederhana error handling
      }
    }
  }

  const handleDelete = async (item: any) => {
    try {
      // Asumsi tambah DELETE endpoint di route.ts nanti; sementara skip atau implement
      // Contoh: await fetch(`/api/barang/${item.id}`, { method: 'DELETE' })
      // Re-fetch setelah delete
      const response = await fetch('/api/barang')
      const data = await response.json()
      const mappedData = data.map((item: any) => ({
        id: item.idbarang,
        name: item.nama,
        category: item.jenis || 'General',
        stock: item.stok_sisa || item.stok || 0,
        unit: item.nama_satuan || 'Pcs',
      }))
      setBarang(mappedData)
    } catch (error: any) {
      console.error('Error deleting barang:', error)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-muted-foreground">Loading...</div>
      </div>
    )
  }

  return (
    <MasterDataLayout
      title="Barang"
      description="Manage all items/goods in the system"
      role={user?.role}
      userName={user?.name}
      onLogout={handleLogout}
      onAddNew={handleAddNew}
    >
      <DataTable
        columns={[
          { header: "Name", accessor: "name" },
          { header: "Category", accessor: "category" },
          { header: "Stock", accessor: "stock" },
          { header: "Unit", accessor: "unit" },
        ]}
        data={barang}
        onDelete={handleDelete}
      />

      {/* Add/Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="bg-card border-border/50">
          <DialogHeader>
            <DialogTitle className="text-foreground">Add New Item</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <label className="text-sm font-medium text-foreground">Name</label>
              <Input
                placeholder="Item name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="mt-1 bg-input border-border"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-foreground">Category</label>
              <Input
                placeholder="Category"
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="mt-1 bg-input border-border"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-foreground">Stock</label>
              <Input
                placeholder="Stock quantity"
                type="number"
                value={formData.stock}
                onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                className="mt-1 bg-input border-border"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-foreground">Unit</label>
              <Input
                placeholder="Unit (e.g., Pcs, Rim, Box)"
                value={formData.unit}
                onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                className="mt-1 bg-input border-border"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSave}>Save Item</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </MasterDataLayout>
  )
}
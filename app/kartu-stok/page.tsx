"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { MasterDataLayout } from "@/components/master-data-layout"
import { DataTable } from "@/components/data-table"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"

export default function KartuStokPage() {
  const router = useRouter()
  const [user, setUser] = useState<any>(null)
  const [kartuStok, setKartuStok] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editId, setEditId] = useState<number | null>(null)
  const [formData, setFormData] = useState({
    jenis_transaksi: "",
    masuk: "",
    keluar: "",
    idtransaksi: "",
    idbarang: "",
  })

  useEffect(() => {
    const userData = localStorage.getItem("user")
    if (!userData) {
      router.push("/login")
      return
    }
    setUser(JSON.parse(userData))

    const fetchKartuStok = async () => {
      try {
        const response = await fetch('/api/kartu-stok')
        if (!response.ok) throw new Error(`HTTP ${response.status}: ${response.statusText}`)
        const data = await response.json()
        const mappedData = data.map((item: any) => ({
          id: item.idbarang,
          name: item.nama_barang,
          category: item.total_masuk || 0,  // Subquery masuk
          stock: item.total_keluar || 0,  // Subquery keluar
          unit: item.total_stock || 0,  // Subquery stock kumulatif
          transaksi: item.jumlah_transaksi || 0,
        }))
        setKartuStok(mappedData)
      } catch (error: any) {
        console.error('Error fetching kartu stok:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchKartuStok()
  }, [router])

  const handleLogout = () => {
    localStorage.removeItem("user")
    router.push("/login")
  }

  const handleAddNew = () => {
    setFormData({ jenis_transaksi: "", masuk: "", keluar: "", idtransaksi: "", idbarang: "" })
    setEditId(null)
    setIsDialogOpen(true)
  }

  const handleEdit = (item: any) => {
    setFormData({
      jenis_transaksi: "",  // Edit full record nanti
      masuk: item.category.toString(),
      keluar: item.stock.toString(),
      idtransaksi: "",
      idbarang: item.id.toString(),
    })
    setEditId(item.id)  // Asumsi ID transaksi
    setIsDialogOpen(true)
  }

  const handleSave = async () => {
    if (formData.jenis_transaksi && formData.idbarang) {
      try {
        let response
        if (editId) {
          response = await fetch('/api/kartu-stok', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              idkartu_stok: editId,
              masuk: Number(formData.masuk) || 0,
              keluar: Number(formData.keluar) || 0,
            }),
          })
        } else {
          response = await fetch('/api/kartu-stok', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              jenis_transaksi: formData.jenis_transaksi,
              masuk: Number(formData.masuk) || 0,
              keluar: Number(formData.keluar) || 0,
              idtransaksi: Number(formData.idtransaksi) || 0,
              idbarang: Number(formData.idbarang),
            }),
          })
        }
        if (!response.ok) throw new Error(`HTTP ${response.status}: Failed to save`)
        const result = await response.json()

        // Re-fetch
        const refreshResponse = await fetch('/api/kartu-stok')
        if (!refreshResponse.ok) throw new Error('Failed to refresh')
        const refreshedData = await refreshResponse.json()
        const mappedRefreshedData = refreshedData.map((item: any) => ({
          id: item.idbarang,
          name: item.nama_barang,
          category: item.total_masuk || 0,
          stock: item.total_keluar || 0,
          unit: item.total_stock || 0,
          transaksi: item.jumlah_transaksi || 0,
        }))
        setKartuStok(mappedRefreshedData)

        setIsDialogOpen(false)
        setFormData({ jenis_transaksi: "", masuk: "", keluar: "", idtransaksi: "", idbarang: "" })
        setEditId(null)
      } catch (error: any) {
        console.error('Error saving kartu stok:', error)
        alert(`Gagal menyimpan kartu stok: ${error.message}`)
      }
    }
  }

  const handleDelete = async (item: any) => {
    try {
      // Asumsi DELETE nanti; re-fetch simulasi
      const response = await fetch('/api/kartu-stok')
      if (!response.ok) throw new Error('Failed to refresh')
      const data = await response.json()
      const mappedData = data.map((item: any) => ({
        id: item.idbarang,
        name: item.nama_barang,
        category: item.total_masuk || 0,
        stock: item.total_keluar || 0,
        unit: item.total_stock || 0,
        transaksi: item.jumlah_transaksi || 0,
      }))
      setKartuStok(mappedData)
    } catch (error: any) {
      console.error('Error deleting kartu stok:', error)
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
      title="Kartu Stok"
      description="Manage stock transaction records"
      role={user?.role}
      userName={user?.name}
      onLogout={handleLogout}
      onAddNew={handleAddNew}
    >
      <DataTable
        columns={[
          { header: "Barang", accessor: "name" },
          { header: "Total Masuk", accessor: "category" },
          { header: "Total Keluar", accessor: "stock" },
          { header: "Total Stock", accessor: "unit" },
          { header: "Jumlah Transaksi", accessor: "transaksi" },
        ]}
        data={kartuStok}
        onDelete={handleDelete}
        onEdit={handleEdit}
      />

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="bg-card border-border/50">
          <DialogHeader>
            <DialogTitle className="text-foreground">
              {editId ? "Edit Kartu Stok" : "Add New Kartu Stok"}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <label className="text-sm font-medium text-foreground">Jenis Transaksi</label>
              <Input
                placeholder="M/J"
                value={formData.jenis_transaksi}
                onChange={(e) => setFormData({ ...formData, jenis_transaksi: e.target.value })}
                className="mt-1 bg-input border-border"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-foreground">Masuk</label>
              <Input
                placeholder="0"
                type="number"
                value={formData.masuk}
                onChange={(e) => setFormData({ ...formData, masuk: e.target.value })}
                className="mt-1 bg-input border-border"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-foreground">Keluar</label>
              <Input
                placeholder="0"
                type="number"
                value={formData.keluar}
                onChange={(e) => setFormData({ ...formData, keluar: e.target.value })}
                className="mt-1 bg-input border-border"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-foreground">ID Transaksi</label>
              <Input
                placeholder="0"
                type="number"
                value={formData.idtransaksi}
                onChange={(e) => setFormData({ ...formData, idtransaksi: e.target.value })}
                className="mt-1 bg-input border-border"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-foreground">ID Barang</label>
              <Input
                placeholder="1"
                type="number"
                value={formData.idbarang}
                onChange={(e) => setFormData({ ...formData, idbarang: e.target.value })}
                className="mt-1 bg-input border-border"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSave}>Save Kartu Stok</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </MasterDataLayout>
  )
}
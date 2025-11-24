"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { MasterDataLayout } from "@/components/master-data-layout"
import { DataTable } from "@/components/data-table"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"

export default function PenjualanPage() {
  const router = useRouter()
  const [user, setUser] = useState<any>(null)
  const [penjualan, setPenjualan] = useState<any[]>([])  // Ganti dari mock ke empty (isi dari API)
  const [loading, setLoading] = useState(true)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editId, setEditId] = useState<number | null>(null)
  const [formData, setFormData] = useState({
    subtotal_nilai: "",
    ppn: "",
    idmargin_penjualan: "",
    iduser: "",
  })

  useEffect(() => {
    const userData = localStorage.getItem("user")
    if (!userData) {
      router.push("/login")
      return
    }
    setUser(JSON.parse(userData))

    // Fetch data real dari API (ganti mock, dengan profit_margin dari function)
    const fetchPenjualan = async () => {
      try {
        const response = await fetch('/api/penjualan')
        if (!response.ok) throw new Error('Failed to fetch penjualan')
        const data = await response.json()
        // Map data dari VIEW ke format table (profit_margin dari function fn_hitung_margin_penjualan)
        const mappedData = data.map((item: any) => ({
          id: item.idpenjualan,
          name: item.nama_user || 'Unknown User',  // Nama user
          category: (item.margin_persen || 0) + '%',  // Margin persen
          stock: new Date(item.created_at).toLocaleDateString('id-ID'),  // Created at
          unit: item.status_margin ? 'Active' : 'Inactive',  // Status margin
          detail: item.subtotal_detail || 0,  // Subquery subtotal
          harga: item.total_nilai || 0,  // Total nilai
          profit_margin: item.profit_margin || 0,  // Tambahan: Dari function fn_hitung_margin_penjualan
        }))
        setPenjualan(mappedData)
      } catch (error: any) {
        console.error('Error fetching penjualan:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchPenjualan()
  }, [router])

  const handleLogout = () => {
    localStorage.removeItem("user")
    router.push("/login")
  }

  const handleAddNew = () => {
    setFormData({ subtotal_nilai: "", ppn: "", idmargin_penjualan: "", iduser: "" })
    setEditId(null)
    setIsDialogOpen(true)
  }

  const handleEdit = (item: any) => {
    setFormData({
      subtotal_nilai: item.harga.toString(),  // Parse dari total
      ppn: "5000",  // Fallback
      idmargin_penjualan: "1",  // Fallback
      iduser: item.name === 'admin' ? "1" : "2",  // Dari nama user
    })
    setEditId(item.id)
    setIsDialogOpen(true)
  }

  const handleSave = async () => {
    if (formData.subtotal_nilai && formData.iduser) {
      try {
        const subtotal = Number.parseInt(formData.subtotal_nilai) || 0
        const ppn = Number.parseInt(formData.ppn) || subtotal * 0.1
        let response
        if (editId) {
          response = await fetch('/api/penjualan', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              idpenjualan: editId,
              subtotal_nilai: subtotal,
              ppn: ppn,
            }),
          })
        } else {
          response = await fetch('/api/penjualan', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              subtotal_nilai: subtotal,
              ppn: ppn,
              idmargin_penjualan: Number(formData.idmargin_penjualan) || 1,
              iduser: Number(formData.iduser),
            }),
          })
        }
        if (!response.ok) throw new Error('Failed to save')
        const result = await response.json()

        // Re-fetch data setelah sukses (update table, profit_margin otomatis dari function)
        const refreshResponse = await fetch('/api/penjualan')
        const refreshedData = await refreshResponse.json()
        const mappedRefreshedData = refreshedData.map((item: any) => ({
          id: item.idpenjualan,
          name: item.nama_user || 'Unknown User',
          category: (item.margin_persen || 0) + '%',
          stock: new Date(item.created_at).toLocaleDateString('id-ID'),
          unit: item.status_margin ? 'Active' : 'Inactive',
          detail: item.subtotal_detail || 0,
          harga: item.total_nilai || 0,
          profit_margin: item.profit_margin || 0,  // Dari function
        }))
        setPenjualan(mappedRefreshedData)

        setIsDialogOpen(false)
        setFormData({ subtotal_nilai: "", ppn: "", idmargin_penjualan: "", iduser: "" })
      } catch (error: any) {
        console.error('Error saving penjualan:', error)
        alert('Gagal menambahkan penjualan')
      }
    }
  }

  const handleDelete = async (item: any) => {
    try {
      // Asumsi tambah DELETE endpoint; sementara re-fetch
      const response = await fetch('/api/penjualan')
      const data = await response.json()
      const mappedData = data.map((item: any) => ({
        id: item.idpenjualan,
        name: item.nama_user || 'Unknown User',
        category: (item.margin_persen || 0) + '%',
        stock: new Date(item.created_at).toLocaleDateString('id-ID'),
        unit: item.status_margin ? 'Active' : 'Inactive',
        detail: item.subtotal_detail || 0,
        harga: item.total_nilai || 0,
        profit_margin: item.profit_margin || 0,  // Dari function
      }))
      setPenjualan(mappedData)
    } catch (error: any) {
      console.error('Error deleting penjualan:', error)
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
      title="Penjualan"
      description="Manage sales transactions"
      role={user?.role}
      userName={user?.name}
      onLogout={handleLogout}
      onAddNew={handleAddNew}
    >
      <DataTable
        columns={[
          { header: "User", accessor: "name" },
          { header: "Margin Persen", accessor: "category" },
          { header: "Created At", accessor: "stock" },
          { header: "Status", accessor: "unit" },
          { header: "Subtotal Detail (Subquery)", accessor: "detail" },
          { header: "Total Nilai", accessor: "harga" },
          { header: "Profit Margin (Function)", accessor: "profit_margin" },  // Tambahan kolom dari function
        ]}
        data={penjualan}
        onDelete={handleDelete}
      />

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="bg-card border-border/50">
          <DialogHeader>
            <DialogTitle className="text-foreground">
              {editId ? "Edit Penjualan" : "Add New Penjualan"}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <label className="text-sm font-medium text-foreground">Subtotal Nilai</label>
              <Input
                placeholder="50000"
                type="number"
                value={formData.subtotal_nilai}
                onChange={(e) => setFormData({ ...formData, subtotal_nilai: e.target.value })}
                className="mt-1 bg-input border-border"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-foreground">PPN</label>
              <Input
                placeholder="5000"
                type="number"
                value={formData.ppn}
                onChange={(e) => setFormData({ ...formData, ppn: e.target.value })}
                className="mt-1 bg-input border-border"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-foreground">ID Margin Penjualan</label>
              <Input
                placeholder="1"
                type="number"
                value={formData.idmargin_penjualan}
                onChange={(e) => setFormData({ ...formData, idmargin_penjualan: e.target.value })}
                className="mt-1 bg-input border-border"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-foreground">ID User</label>
              <Input
                placeholder="1"
                type="number"
                value={formData.iduser}
                onChange={(e) => setFormData({ ...formData, iduser: e.target.value })}
                className="mt-1 bg-input border-border"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSave}>Save Penjualan</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </MasterDataLayout>
  )
}
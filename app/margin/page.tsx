"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { MasterDataLayout } from "@/components/master-data-layout"
import { DataTable } from "@/components/data-table"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"

export default function MarginPage() {
  const router = useRouter()
  const [user, setUser] = useState<any>(null)
  const [margin, setMargin] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editId, setEditId] = useState<number | null>(null)
  const [formData, setFormData] = useState({
    persen: "",
    iduser: "",
  })

  useEffect(() => {
    const userData = localStorage.getItem("user")
    if (!userData) {
      router.push("/login")
      return
    }
    setUser(JSON.parse(userData))

    const fetchMargin = async () => {
      try {
        const response = await fetch('/api/margin')
        if (!response.ok) throw new Error(`HTTP ${response.status}: ${response.statusText}`)
        const data = await response.json()
        const mappedData = data.map((item: any) => ({
          id: item.idmargin_penjualan,
          name: item.nama_user || 'Unknown',  // Subquery hasil
          category: item.persen.toString() + '%',  // Persen dengan %
          stock: item.status ? 'Active' : 'Inactive',
          unit: new Date(item.created_at).toLocaleDateString(),  // Format tanggal
        }))
        setMargin(mappedData)
      } catch (error: any) {
        console.error('Error fetching margin:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchMargin()
  }, [router])

  const handleLogout = () => {
    localStorage.removeItem("user")
    router.push("/login")
  }

  const handleAddNew = () => {
    setFormData({ persen: "", iduser: "" })
    setEditId(null)
    setIsDialogOpen(true)
  }

  const handleEdit = (item: any) => {
    setFormData({
      persen: item.category.replace('%', ''),  // Parse %
      iduser: item.iduser || '',  // Asumsi ada di data
    })
    setEditId(item.id)
    setIsDialogOpen(true)
  }

  const handleSave = async () => {
    if (formData.persen && formData.iduser) {
      try {
        let response
        if (editId) {
          response = await fetch('/api/margin', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              idmargin_penjualan: editId,
              persen: Number(formData.persen),
            }),
          })
        } else {
          response = await fetch('/api/margin', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              persen: Number(formData.persen),
              iduser: Number(formData.iduser),
            }),
          })
        }
        if (!response.ok) throw new Error(`HTTP ${response.status}: Failed to save`)
        const result = await response.json()

        // Re-fetch
        const refreshResponse = await fetch('/api/margin')
        if (!refreshResponse.ok) throw new Error('Failed to refresh')
        const refreshedData = await refreshResponse.json()
        const mappedRefreshedData = refreshedData.map((item: any) => ({
          id: item.idmargin_penjualan,
          name: item.nama_user || 'Unknown',
          category: item.persen.toString() + '%',
          stock: item.status ? 'Active' : 'Inactive',
          unit: new Date(item.created_at).toLocaleDateString(),
        }))
        setMargin(mappedRefreshedData)

        setIsDialogOpen(false)
        setFormData({ persen: "", iduser: "" })
        setEditId(null)
      } catch (error: any) {
        console.error('Error saving margin:', error)
        alert(`Gagal menyimpan margin: ${error.message}`)
      }
    }
  }

  const handleDelete = async (item: any) => {
    try {
      // Asumsi DELETE nanti; re-fetch simulasi
      const response = await fetch('/api/margin')
      if (!response.ok) throw new Error('Failed to refresh')
      const data = await response.json()
      const mappedData = data.map((item: any) => ({
        id: item.idmargin_penjualan,
        name: item.nama_user || 'Unknown',
        category: item.persen.toString() + '%',
        stock: item.status ? 'Active' : 'Inactive',
        unit: new Date(item.created_at).toLocaleDateString(),
      }))
      setMargin(mappedData)
    } catch (error: any) {
      console.error('Error deleting margin:', error)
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
      title="Margin Penjualan"
      description="Manage sales margin configurations"
      role={user?.role}
      userName={user?.name}
      onLogout={handleLogout}
      onAddNew={handleAddNew}
    >
      <DataTable
        columns={[
          { header: "User", accessor: "name" },
          { header: "Persen (%)", accessor: "category" },
          { header: "Status", accessor: "stock" },
          { header: "Created At", accessor: "unit" },
        ]}
        data={margin}
        onDelete={handleDelete}
        onEdit={handleEdit}
      />

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="bg-card border-border/50">
          <DialogHeader>
            <DialogTitle className="text-foreground">
              {editId ? "Edit Margin" : "Add New Margin"}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <label className="text-sm font-medium text-foreground">Persen (%)</label>
              <Input
                placeholder="e.g., 10.5"
                type="number"
                step="0.1"
                value={formData.persen}
                onChange={(e) => setFormData({ ...formData, persen: e.target.value })}
                className="mt-1 bg-input border-border"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-foreground">User ID</label>
              <Input
                placeholder="e.g., 1"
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
            <Button onClick={handleSave}>Save Margin</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </MasterDataLayout>
  )
}
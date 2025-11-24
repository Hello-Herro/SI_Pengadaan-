"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { MasterDataLayout } from "@/components/master-data-layout"
import { DataTable } from "@/components/data-table"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"

export default function VendorPage() {
  const router = useRouter()
  const [user, setUser] = useState<any>(null)
  const [vendor, setVendor] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editId, setEditId] = useState<number | null>(null)
  const [formData, setFormData] = useState({
    name: "",
    badan_hukum: "",
  })

  useEffect(() => {
    const userData = localStorage.getItem("user")
    if (!userData) {
      router.push("/login")
      return
    }
    setUser(JSON.parse(userData))

    const fetchVendor = async () => {
      try {
        const response = await fetch('/api/vendor')
        if (!response.ok) throw new Error(`HTTP ${response.status}: ${response.statusText}`)
        const data = await response.json()
        const mappedData = data.map((item: any) => ({
          id: item.idvendor,
          name: item.nama_vendor,
          category: item.badan_hukum,  // Map ke category (P/C)
          stock: item.total_pengadaan || 0,  // Subquery hasil
          unit: item.status,  // Tampil status (A/I)
        }))
        setVendor(mappedData)
      } catch (error: any) {
        console.error('Error fetching vendor:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchVendor()
  }, [router])

  const handleLogout = () => {
    localStorage.removeItem("user")
    router.push("/login")
  }

  const handleAddNew = () => {
    setFormData({ name: "", badan_hukum: "" })
    setEditId(null)
    setIsDialogOpen(true)
  }

  const handleEdit = (item: any) => {
    setFormData({
      name: item.name,
      badan_hukum: item.category,
    })
    setEditId(item.id)
    setIsDialogOpen(true)
  }

  const handleSave = async () => {
    if (formData.name && formData.badan_hukum) {
      try {
        let response
        if (editId) {
          // Edit: PUT
          response = await fetch('/api/vendor', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              idvendor: editId,
              nama_vendor: formData.name,
              badan_hukum: formData.badan_hukum,
            }),
          })
        } else {
          // Add: POST
          response = await fetch('/api/vendor', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              nama_vendor: formData.name,
              badan_hukum: formData.badan_hukum,
            }),
          })
        }
        if (!response.ok) throw new Error(`HTTP ${response.status}: Failed to save`)
        const result = await response.json()

        // Re-fetch
        const refreshResponse = await fetch('/api/vendor')
        if (!refreshResponse.ok) throw new Error('Failed to refresh')
        const refreshedData = await refreshResponse.json()
        const mappedRefreshedData = refreshedData.map((item: any) => ({
          id: item.idvendor,
          name: item.nama_vendor,
          category: item.badan_hukum,
          stock: item.total_pengadaan || 0,
          unit: item.status,
        }))
        setVendor(mappedRefreshedData)

        setIsDialogOpen(false)
        setFormData({ name: "", badan_hukum: "" })
        setEditId(null)
      } catch (error: any) {
        console.error('Error saving vendor:', error)
        alert(`Gagal menyimpan vendor: ${error.message}`)
      }
    }
  }

  const handleDelete = async (item: any) => {
    try {
      // Asumsi DELETE nanti; sementara re-fetch
      const response = await fetch('/api/vendor')
      if (!response.ok) throw new Error('Failed to refresh')
      const data = await response.json()
      const mappedData = data.map((item: any) => ({
        id: item.idvendor,
        name: item.nama_vendor,
        category: item.badan_hukum,
        stock: item.total_pengadaan || 0,
        unit: item.status,
      }))
      setVendor(mappedData)
    } catch (error: any) {
      console.error('Error deleting vendor:', error)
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
      title="Vendor"
      description="Manage all vendors/suppliers"
      role={user?.role}
      userName={user?.name}
      onLogout={handleLogout}
      onAddNew={handleAddNew}
    >
      <DataTable
        columns={[
          { header: "Name", accessor: "name" },
          { header: "Badan Hukum", accessor: "category" },
          { header: "Total Pengadaan", accessor: "stock" },
          { header: "Status", accessor: "unit" },
        ]}
        data={vendor}
        onDelete={handleDelete}
        onEdit={handleEdit}
      />

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="bg-card border-border/50">
          <DialogHeader>
            <DialogTitle className="text-foreground">
              {editId ? "Edit Vendor" : "Add New Vendor"}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <label className="text-sm font-medium text-foreground">Name</label>
              <Input
                placeholder="Vendor name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="mt-1 bg-input border-border"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-foreground">Badan Hukum</label>
              <Input
                placeholder="P/C"
                value={formData.badan_hukum}
                onChange={(e) => setFormData({ ...formData, badan_hukum: e.target.value })}
                className="mt-1 bg-input border-border"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSave}>Save Vendor</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </MasterDataLayout>
  )
}
"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { MasterDataLayout } from "@/components/master-data-layout"
import { DataTable } from "@/components/data-table"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"

export default function SatuanPage() {
  const router = useRouter()
  const [user, setUser] = useState<any>(null)
  const [satuan, setSatuan] = useState<any[]>([])  // Ganti dari mock ke empty (isi dari API)
  const [loading, setLoading] = useState(true)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [formData, setFormData] = useState({
    name: "",
    abbreviation: "",
    description: "",
  })

  useEffect(() => {
    const userData = localStorage.getItem("user")
    if (!userData) {
      router.push("/login")
      return
    }
    setUser(JSON.parse(userData))

    // Fetch data real dari API (ganti mock)
    const fetchSatuan = async () => {
      try {
        const response = await fetch('/api/satuan')
        if (!response.ok) throw new Error(`HTTP ${response.status}: ${response.statusText}`)  // Lebih detail error
        const data = await response.json()
        // Map data dari VIEW ke format mock (agar DataTable tetap cocok)
        const mappedData = data.map((item: any) => ({
          id: item.idsatuan,
          name: item.nama_satuan,
          abbreviation: item.nama_satuan.substring(0, 3).toUpperCase() || 'N/A',  // Fallback dari name (misal Pcs → PCS)
          description: `Used by ${item.jumlah_barang || 0} items`,  // Integrasikan subquery hasil
        }))
        setSatuan(mappedData)
      } catch (error: any) {
        console.error('Error fetching satuan:', error)  // Log detail untuk debug
      } finally {
        setLoading(false)
      }
    }

    fetchSatuan()
  }, [router])

  const handleLogout = () => {
    localStorage.removeItem("user")
    router.push("/login")
  }

  const handleAddNew = () => {
    setFormData({ name: "", abbreviation: "", description: "" })
    setIsDialogOpen(true)
  }

  const handleSave = async () => {
    if (formData.name && formData.abbreviation) {
      try {
        // POST ke API (map field ke DB: nama_satuan = name + abbreviation)
        const namaSatuanFull = `${formData.name} (${formData.abbreviation})`  // Gabung untuk simpan
        const response = await fetch('/api/satuan', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            nama_satuan: namaSatuanFull,  // DB hanya punya nama_satuan; description bisa ignore atau extend DB
          }),
        })
        if (!response.ok) throw new Error(`HTTP ${response.status}: Failed to save`)
        const result = await response.json()

        // Re-fetch data (update table, subquery jumlah_barang=0 awal)
        const refreshResponse = await fetch('/api/satuan')
        if (!refreshResponse.ok) throw new Error('Failed to refresh')
        const refreshedData = await refreshResponse.json()
        const mappedRefreshedData = refreshedData.map((item: any) => ({
          id: item.idsatuan,
          name: item.nama_satuan,
          abbreviation: item.nama_satuan.substring(0, 3).toUpperCase() || 'N/A',
          description: `Used by ${item.jumlah_barang || 0} items`,
        }))
        setSatuan(mappedRefreshedData)

        setIsDialogOpen(false)
        setFormData({ name: "", abbreviation: "", description: "" })
      } catch (error: any) {
        console.error('Error saving satuan:', error)
        alert(`Gagal menambahkan satuan: ${error.message}`)  // Tampil error di UI
      }
    }
  }

  const handleDelete = async (item: any) => {
    try {
      // Asumsi tambah DELETE di route.ts nanti; sementara re-fetch simulasi
      // await fetch(`/api/satuan/${item.id}`, { method: 'DELETE' })
      const response = await fetch('/api/satuan')
      if (!response.ok) throw new Error('Failed to refresh after delete')
      const data = await response.json()
      const mappedData = data.map((item: any) => ({
        id: item.idsatuan,
        name: item.nama_satuan,
        abbreviation: item.nama_satuan.substring(0, 3).toUpperCase() || 'N/A',
        description: `Used by ${item.jumlah_barang || 0} items`,
      }))
      setSatuan(mappedData)
    } catch (error: any) {
      console.error('Error deleting satuan:', error)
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
      title="Satuan (Units)"
      description="Manage measurement units"
      role={user?.role}
      userName={user?.name}
      onLogout={handleLogout}
      onAddNew={handleAddNew}
    >
      <DataTable
        columns={[
          { header: "Name", accessor: "name" },
          { header: "Abbreviation", accessor: "abbreviation" },
          { header: "Description", accessor: "description" },  // Tampil subquery via description
        ]}
        data={satuan}
        onDelete={handleDelete}
      />

      {/* Add/Edit Dialog - Tetap sama */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="bg-card border-border/50">
          <DialogHeader>
            <DialogTitle className="text-foreground">Add New Unit</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <label className="text-sm font-medium text-foreground">Name</label>
              <Input
                placeholder="Unit name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="mt-1 bg-input border-border"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-foreground">Abbreviation</label>
              <Input
                placeholder="Abbreviation"
                value={formData.abbreviation}
                onChange={(e) => setFormData({ ...formData, abbreviation: e.target.value })}
                className="mt-1 bg-input border-border"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-foreground">Description</label>
              <Input
                placeholder="Description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="mt-1 bg-input border-border"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSave}>Save Unit</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </MasterDataLayout>
  )
}
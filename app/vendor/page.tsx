"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { MasterDataLayout } from "@/components/master-data-layout"
import { DataTable } from "@/components/data-table"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"

const mockVendors = [
  { id: 1, name: "PT. Maju Jaya", phone: "021-123456", email: "info@majujaya.com", city: "Jakarta" },
  { id: 2, name: "CV. Berkah Abadi", phone: "022-789012", email: "cs@berkah.com", city: "Bandung" },
  { id: 3, name: "UD. Sentosa Group", phone: "031-345678", email: "sales@sentosa.com", city: "Surabaya" },
]

export default function VendorPage() {
  const router = useRouter()
  const [user, setUser] = useState<any>(null)
  const [vendors, setVendors] = useState(mockVendors)
  const [loading, setLoading] = useState(true)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    email: "",
    city: "",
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
    setFormData({ name: "", phone: "", email: "", city: "" })
    setIsDialogOpen(true)
  }

  const handleSave = () => {
    if (formData.name && formData.email) {
      setVendors([
        ...vendors,
        {
          id: vendors.length + 1,
          ...formData,
        },
      ])
      setIsDialogOpen(false)
      setFormData({ name: "", phone: "", email: "", city: "" })
    }
  }

  const handleDelete = (vendor: any) => {
    setVendors(vendors.filter((v) => v.id !== vendor.id))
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
      description="Manage all vendors in the system"
      role={user?.role}
      userName={user?.name}
      onLogout={handleLogout}
      onAddNew={handleAddNew}
    >
      <DataTable
        columns={[
          { header: "Name", accessor: "name" },
          { header: "Phone", accessor: "phone" },
          { header: "Email", accessor: "email" },
          { header: "City", accessor: "city" },
        ]}
        data={vendors}
        onDelete={handleDelete}
      />

      {/* Add/Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="bg-card border-border/50">
          <DialogHeader>
            <DialogTitle className="text-foreground">Add New Vendor</DialogTitle>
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
              <label className="text-sm font-medium text-foreground">Phone</label>
              <Input
                placeholder="Phone number"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className="mt-1 bg-input border-border"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-foreground">Email</label>
              <Input
                placeholder="Email address"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="mt-1 bg-input border-border"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-foreground">City</label>
              <Input
                placeholder="City"
                value={formData.city}
                onChange={(e) => setFormData({ ...formData, city: e.target.value })}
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

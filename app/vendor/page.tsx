'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { MasterDataLayout } from '@/components/master-data-layout'
import { DataTable } from '@/components/data-table'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select'

export default function VendorPage () {
  const router = useRouter()
  const [user, setUser] = useState<any>(null)
  const [vendor, setVendor] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editId, setEditId] = useState<number | null>(null)
  const [formData, setFormData] = useState({
    nama_vendor: '',
    badan_hukum: '',
    status: 'A' // Default aktif 'A'
  })

  useEffect(() => {
    const userData = localStorage.getItem('user')
    if (!userData) {
      router.push('/login')
      return
    }
    setUser(JSON.parse(userData))

    const fetchVendor = async () => {
      try {
        const response = await fetch('/api/vendor')
        if (!response.ok)
          throw new Error(`HTTP ${response.status}: ${response.statusText}`)
        const data = await response.json()
        const mappedData = data.map((item: any) => ({
          id: item.idvendor,
          name: item.nama_vendor,
          badan_hukum: item.badan_hukum,
          status: item.status === 'A' ? 'Aktif' : 'Non-Aktif',
          total_pengadaan: item.total_pengadaan || 0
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
    localStorage.removeItem('user')
    router.push('/login')
  }

  const handleAddNew = () => {
    setFormData({ nama_vendor: '', badan_hukum: '', status: 'A' })
    setEditId(null)
    setIsDialogOpen(true)
  }

  const handleEdit = (item: any) => {
    setFormData({
      nama_vendor: item.name,
      badan_hukum: item.badan_hukum,
      status: item.status === 'Aktif' ? 'A' : 'I'
    })
    setEditId(item.id)
    setIsDialogOpen(true)
  }

  const handleSave = async () => {
    if (
      formData.nama_vendor &&
      formData.badan_hukum &&
      formData.status !== ''
    ) {
      try {
        let response
        if (editId) {
          response = await fetch('/api/vendor', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              idvendor: editId,
              nama_vendor: formData.nama_vendor,
              badan_hukum: formData.badan_hukum,
              status: formData.status
            })
          })
        } else {
          response = await fetch('/api/vendor', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              nama_vendor: formData.nama_vendor,
              badan_hukum: formData.badan_hukum,
              status: formData.status
            })
          })
        }
        if (!response.ok) throw new Error('Failed to save')
        const result = await response.json()

        // Re-fetch
        const refreshResponse = await fetch('/api/vendor')
        const refreshedData = await refreshResponse.json()
        const mappedRefreshedData = refreshedData.map((item: any) => ({
          id: item.idvendor,
          name: item.nama_vendor,
          badan_hukum: item.badan_hukum,
          status: item.status === 'A' ? 'Aktif' : 'Non-Aktif',
          total_pengadaan: item.total_pengadaan || 0
        }))
        setVendor(mappedRefreshedData)

        setIsDialogOpen(false)
        setFormData({ nama_vendor: '', badan_hukum: '', status: 'A' })
        setEditId(null)
      } catch (error: any) {
        console.error('Error saving vendor:', error)
        alert('Gagal menyimpan vendor')
      }
    }
  }

  const handleToggleStatus = async (item: any) => {
    try {
      const response = await fetch('/api/vendor', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          idvendor: item.id
        })
      })
      if (!response.ok) throw new Error('Failed to toggle status')
      const result = await response.json()

      // Re-fetch
      const refreshResponse = await fetch('/api/vendor')
      const refreshedData = await refreshResponse.json()
      const mappedRefreshedData = refreshedData.map((item: any) => ({
        id: item.idvendor,
        name: item.nama_vendor,
        badan_hukum: item.badan_hukum,
        status: item.status === 'A' ? 'Aktif' : 'Non-Aktif',
        total_pengadaan: item.total_pengadaan || 0
      }))
      setVendor(mappedRefreshedData)
    } catch (error: any) {
      console.error('Error toggling status:', error)
      alert('Gagal mengubah status')
    }
  }

  const handleDelete = async (item: any) => {
    try {
      const response = await fetch('/api/vendor', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          idvendor: item.id
        })
      })
      if (!response.ok) throw new Error('Failed to delete')
      const result = await response.json()

      // Re-fetch
      const refreshResponse = await fetch('/api/vendor')
      const refreshedData = await refreshResponse.json()
      const mappedRefreshedData = refreshedData.map((item: any) => ({
        id: item.idvendor,
        name: item.nama_vendor,
        badan_hukum: item.badan_hukum,
        status: item.status === 'A' ? 'Aktif' : 'Non-Aktif',
        total_pengadaan: item.total_pengadaan || 0
      }))
      setVendor(mappedRefreshedData)
    } catch (error: any) {
      console.error('Error deleting vendor:', error)
      alert('Gagal menghapus vendor')
    }
  }

  if (loading) {
    return (
      <div className='min-h-screen bg-background flex items-center justify-center'>
        <div className='text-muted-foreground'>Loading...</div>
      </div>
    )
  }

  return (
    <MasterDataLayout
      title='Vendor'
      description='Manage all vendors/suppliers'
      role={user?.role}
      userName={user?.name}
      onLogout={handleLogout}
      onAddNew={handleAddNew}
    >
      <DataTable
        columns={[
          { header: 'Name', accessor: 'name' },
          { header: 'Badan Hukum', accessor: 'badan_hukum' },
          { header: 'Status', accessor: 'status' },
          { header: 'Total Pengadaan', accessor: 'total_pengadaan' },
          {
            header: 'Actions',
            accessor: 'actions',
            cell: ({ row }) => (
              <div className='flex gap-2'>
                <Button
                  variant='outline'
                  size='sm'
                  onClick={() => handleToggleStatus(row.original)}
                >
                  {row.original.status === 'Aktif'
                    ? 'Non-Aktifkan'
                    : 'Aktifkan'}
                </Button>

                <Button
                  variant='outline'
                  size='sm'
                  onClick={() => handleEdit(row.original)}
                >
                  Edit
                </Button>

                <Button
                  variant='destructive'
                  size='sm'
                  onClick={() => handleDelete(row.original)}
                >
                  Delete
                </Button>
              </div>
            )
          }
        ]}
        data={vendor}
        onDelete={handleDelete}
      />

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className='bg-card border-border/50'>
          <DialogHeader>
            <DialogTitle className='text-foreground'>
              {editId ? 'Edit Vendor' : 'Add New Vendor'}
            </DialogTitle>
          </DialogHeader>
          <div className='space-y-4 py-4'>
            <div>
              <label className='text-sm font-medium text-foreground'>
                Name
              </label>
              <Input
                placeholder='Vendor name'
                value={formData.nama_vendor}
                onChange={e =>
                  setFormData({ ...formData, nama_vendor: e.target.value })
                }
                className='mt-1 bg-input border-border'
              />
            </div>
            <div>
              <label className='text-sm font-medium text-foreground'>
                Badan Hukum
              </label>
              <Input
                placeholder='P/C'
                value={formData.badan_hukum}
                onChange={e =>
                  setFormData({ ...formData, badan_hukum: e.target.value })
                }
                className='mt-1 bg-input border-border'
              />
            </div>
            <div>
              <label className='text-sm font-medium text-foreground'>
                Status
              </label>
              <Select
                value={formData.status}
                onValueChange={value =>
                  setFormData({ ...formData, status: value })
                }
              >
                <SelectTrigger className='mt-1 bg-input border-border'>
                  <SelectValue placeholder='Pilih status' />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value='A'>Aktif</SelectItem>
                  <SelectItem value='I'>Non-Aktif</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant='outline' onClick={() => setIsDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSave}>Save Vendor</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </MasterDataLayout>
  )
}

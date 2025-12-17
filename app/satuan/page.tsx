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

export default function SatuanPage () {
  const router = useRouter()
  const [user, setUser] = useState<any>(null)
  const [satuan, setSatuan] = useState<any[]>([]) // Ganti dari mock ke empty (isi dari API)
  const [loading, setLoading] = useState(true)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    abbreviation: '',
    // description: '',
    status: '1' // Default aktif (1)
  })

  useEffect(() => {
    const userData = localStorage.getItem('user')
    if (!userData) {
      router.push('/login')
      return
    }
    setUser(JSON.parse(userData))

    // Fetch data real dari API (ganti mock)
    const fetchSatuan = async () => {
      try {
        const response = await fetch('/api/satuan')
        if (!response.ok)
          throw new Error(`HTTP ${response.status}: ${response.statusText}`)
        const data = await response.json()
        // Map data dari VIEW ke format mock (hilangkan description, tambah status)
        const mappedData = data.map((item: any) => ({
          id: item.idsatuan,
          name: item.nama_satuan,
          abbreviation: item.nama_satuan.substring(0, 3).toUpperCase() || 'N/A',
          status: item.status === 1 ? 'Aktif' : 'Non-Aktif'
        }))
        setSatuan(mappedData)
      } catch (error: any) {
        console.error('Error fetching satuan:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchSatuan()
  }, [router])

  const handleLogout = () => {
    localStorage.removeItem('user')
    router.push('/login')
  }

  const handleAddNew = () => {
    setFormData({ name: '', abbreviation: '', status: '1' })
    setIsDialogOpen(true)
  }

  const handleSave = async () => {
    if (formData.name && formData.abbreviation && formData.status !== '') {
      try {
        const namaSatuanFull = `${formData.name} (${formData.abbreviation})`
        const response = await fetch('/api/satuan', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            nama_satuan: namaSatuanFull,
            status: Number(formData.status) // Kirim status ke POST
          })
        })
        if (!response.ok)
          throw new Error(`HTTP ${response.status}: Failed to save`)
        const result = await response.json()

        // Re-fetch data (update table)
        const refreshResponse = await fetch('/api/satuan')
        if (!refreshResponse.ok) throw new Error('Failed to refresh')
        const refreshedData = await refreshResponse.json()
        const mappedRefreshedData = refreshedData.map((item: any) => ({
          id: item.idsatuan,
          name: item.nama_satuan,
          abbreviation: item.nama_satuan.substring(0, 3).toUpperCase() || 'N/A',
          status: item.status === 1 ? 'Aktif' : 'Non-Aktif'
        }))
        setSatuan(mappedRefreshedData)

        setIsDialogOpen(false)
        setFormData({
          name: '',
          abbreviation: '',
          status: '1'
        })
      } catch (error: any) {
        console.error('Error saving satuan:', error)
        alert(`Gagal menambahkan satuan: ${error.message}`)
      }
    }
  }

  // Baru: Handle toggle status (call PUT API dengan SP)
  const handleToggleStatus = async (item: any) => {
    try {
      const response = await fetch('/api/satuan', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          idsatuan: item.id
        })
      })
      if (!response.ok) throw new Error('Failed to toggle status')
      const result = await response.json()

      // Re-fetch untuk update table
      const refreshResponse = await fetch('/api/satuan')
      const refreshedData = await refreshResponse.json()
      const mappedRefreshedData = refreshedData.map((item: any) => ({
        id: item.idsatuan,
        name: item.nama_satuan,
        abbreviation: item.nama_satuan.substring(0, 3).toUpperCase() || 'N/A',
        status: item.status === 1 ? 'Aktif' : 'Non-Aktif'
      }))
      setSatuan(mappedRefreshedData)
    } catch (error: any) {
      console.error('Error toggling status:', error)
      alert('Gagal mengubah status')
    }
  }

  const handleDelete = async (item: any) => {
    try {
      // Asumsi tambah DELETE endpoint; sementara re-fetch simulasi
      // await fetch('/api/satuan', { method: 'DELETE', body: JSON.stringify({ idsatuan: item.id }) })
      const response = await fetch('/api/satuan')
      const data = await response.json()
      const mappedData = data.map((item: any) => ({
        id: item.idsatuan,
        name: item.nama_satuan,
        abbreviation: item.nama_satuan.substring(0, 3).toUpperCase() || 'N/A',
        status: item.status === 1 ? 'Aktif' : 'Non-Aktif'
      }))
      setSatuan(mappedData)
    } catch (error: any) {
      console.error('Error deleting satuan:', error)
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
      title='Satuan (Units)'
      description='Manage measurement units'
      role={user?.role}
      userName={user?.name}
      onLogout={handleLogout}
      onAddNew={handleAddNew}
    >
      <DataTable
        columns={[
          { header: 'Name', accessor: 'name' },
          { header: 'Abbreviation', accessor: 'abbreviation' },
          { header: 'Status', accessor: 'status' },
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
        data={satuan}
        onDelete={handleDelete}
      />

      {/* Add/Edit Dialog - Tetap sama */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className='bg-card border-border/50'>
          <DialogHeader>
            <DialogTitle className='text-foreground'>Add New Unit</DialogTitle>
          </DialogHeader>
          <div className='space-y-4 py-4'>
            <div>
              <label className='text-sm font-medium text-foreground'>
                Name
              </label>
              <Input
                placeholder='Unit name'
                value={formData.name}
                onChange={e =>
                  setFormData({ ...formData, name: e.target.value })
                }
                className='mt-1 bg-input border-border'
              />
            </div>

            <div>
              <label className='text-sm font-medium text-foreground'>
                Abbreviation
              </label>
              <Input
                placeholder='Abbreviation'
                value={formData.abbreviation}
                onChange={e =>
                  setFormData({ ...formData, abbreviation: e.target.value })
                }
                className='mt-1 bg-input border-border'
              />
            </div>

            <div>
              <label className='text-sm font-medium text-foreground'>
                Status
              </label>
              <Select
                defaultValue={formData.status}
                onValueChange={value =>
                  setFormData({ ...formData, status: value })
                }
              >
                <SelectTrigger className='mt-1 bg-input border-border'>
                  <SelectValue placeholder='Select Status' />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value='1'>Aktif</SelectItem>
                  <SelectItem value='0'>Non-Aktif</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <DialogFooter>
            <Button variant='outline' onClick={() => setIsDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSave}>Save Unit</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </MasterDataLayout>
  )
}

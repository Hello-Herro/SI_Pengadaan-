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

export default function BarangPage () {
  const router = useRouter()
  const [user, setUser] = useState<any>(null)
  const [barang, setBarang] = useState<any[]>([])
  const [satuanList, setSatuanList] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [loadingSatuan, setLoadingSatuan] = useState(false)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    category: '',
    harga: '',
    unit: '',
    idsatuan: '',
    status: '1' // Default aktif (1)
  })

  // Logic saat halaman pertama kali dibuka, dimana Logikanya:
  // ✔️ Cek user login
  // ❌ Jika tidak, redirect ke /login
  useEffect(() => {
    const userData = localStorage.getItem('user')
    if (!userData) {
      router.push('/login')
      return
    }
    setUser(JSON.parse(userData))

    // Fungsi Ambil data barang dari API, Mapping supaya nama field sesuai kebutuhan tabel
    const fetchBarang = async () => {
      try {
        const response = await fetch('/api/barang')
        if (!response.ok) throw new Error('Failed to fetch barang')
        const data = await response.json()
        const mappedData = data.map((item: any) => ({
          id: item.idbarang,
          name: item.nama,
          category: item.jenis || 'General',
          stock: item.stok_aktual || 0,
          unit: item.nama_satuan || 'Pcs',
          status: item.status === 1 ? 'Aktif' : 'Non-Aktif',
          harga: item.harga || 0
        }))
        setBarang(mappedData)
      } catch (error: any) {
        console.error('Error fetching barang:', error)
      } finally {
        setLoading(false)
      }
    }

    // Fungsi Ambil data Satuan dari API, Mapping supaya nama field sesuai kebutuhan tabel
    const fetchSatuan = async () => {
      setLoadingSatuan(true)
      try {
        const response = await fetch('/api/satuan')
        if (!response.ok) throw new Error('Failed to fetch satuan')
        const data = await response.json()
        setSatuanList(data)
      } catch (error: any) {
        console.error('Error fetching satuan:', error)
      } finally {
        setLoadingSatuan(false)
      }
    }

    fetchBarang()
    fetchSatuan()
  }, [router])

  // Fungsi untuk logout
  const handleLogout = () => {
    localStorage.removeItem('user')
    router.push('/login')
  }

  // Fungsi saat tombol Add New ditekan
  const handleAddNew = () => {
    setFormData({
      name: '',
      category: '',
      harga: '',
      unit: '',
      idsatuan: '',
      status: '1'
    })
    setIsDialogOpen(true)
  }

  // Fungsi untuk Save Data ke Database (POST)
  const handleSave = async () => {
    if (
      formData.name &&
      formData.category &&
      formData.idsatuan &&
      formData.status !== ''
    ) {
      try {
        const response = await fetch('/api/barang', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            nama: formData.name,
            jenis: formData.category,
            harga: Number(formData.harga) || 0,
            idsatuan: Number(formData.idsatuan),
            status: Number(formData.status) // Kirim status (1 atau 0)
          })
        })
        if (!response.ok) throw new Error('Failed to save')
        const result = await response.json()

        // Re-fetch
        const refreshResponse = await fetch('/api/barang')
        const refreshedData = await refreshResponse.json()
        const mappedRefreshedData = refreshedData.map((item: any) => ({
          id: item.idbarang,
          name: item.nama,
          category: item.jenis || 'General',
          stock: item.stok_aktual || 0,
          unit: item.nama_satuan || 'Pcs',
          status: item.status === 1 ? 'Aktif' : 'Non-Aktif',
          harga: item.harga || 0
        }))
        setBarang(mappedRefreshedData)

        setIsDialogOpen(false)
        setFormData({
          name: '',
          category: '',
          harga: '',
          unit: '',
          idsatuan: '',
          status: '1'
        })
      } catch (error: any) {
        console.error('Error saving barang:', error)
        alert('Gagal menambahkan barang')
      }
    }
  }

  // Fungsi untuk mengubah status Aktif/Non-Aktif pada Barang (PUT) dan refresh data
  const handleToggleStatus = async (item: any) => {
    try {
      const response = await fetch('/api/barang', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          idbarang: item.id
        })
      })
      if (!response.ok) throw new Error('Failed to toggle status')
      const result = await response.json()

      // Re-fetch
      const refreshResponse = await fetch('/api/barang')
      const refreshedData = await refreshResponse.json()
      const mappedRefreshedData = refreshedData.map((item: any) => ({
        id: item.idbarang,
        name: item.nama,
        category: item.jenis || 'General',
        stock: item.stok_aktual || 0,
        unit: item.nama_satuan || 'Pcs',
        status: item.status === 1 ? 'Aktif' : 'Non-Aktif',
        harga: item.harga || 0
      }))
      setBarang(mappedRefreshedData)
    } catch (error: any) {
      console.error('Error toggling status:', error)
      alert('Gagal mengubah status')
    }
  }

  // Fungsi untuk Delete Data, tetapi masih belum berfungsi
  const handleDelete = async (item: any) => {
    try {
      // Asumsi tambah DELETE endpoint; sementara re-fetch
      const response = await fetch('/api/barang')
      const data = await response.json()
      const mappedData = data.map((item: any) => ({
        id: item.idbarang,
        name: item.nama,
        category: item.jenis || 'General',
        stock: item.stok_aktual || 0,
        unit: item.nama_satuan || 'Pcs',
        status: item.status === 1 ? 'Aktif' : 'Non-Aktif',
        harga: item.harga || 0
      }))
      setBarang(mappedData)
    } catch (error: any) {
      console.error('Error deleting barang:', error)
    }
  }

  if (loading || loadingSatuan) {
    return (
      <div className='min-h-screen bg-background flex items-center justify-center'>
        <div className='text-muted-foreground'>Loading...</div>
      </div>
    )
  }

  return (
    // MasterDataLayout digunakan sebagai template halaman atau UI nya
    <MasterDataLayout
      title='Barang'
      description='Manage all items/goods in the system'
      role={user?.role}
      userName={user?.name}
      onLogout={handleLogout}
      onAddNew={handleAddNew}
    >
      <DataTable
        columns={[
          { header: 'ID Barang', accessor: 'id' },
          { header: 'Name', accessor: 'name' },
          { header: 'Category', accessor: 'category' },
          { header: 'Stock', accessor: 'stock' },
          { header: 'Unit', accessor: 'unit' },
          { header: 'Status', accessor: 'status' },
          { header: 'Harga', accessor: 'harga' },
          {
            header: 'Actions',
            accessor: 'actions',
            cell: ({ row }) => (
              <div className='flex gap-2'>
                <Button
                  variant='outline'
                  size='sm'
                  onClick={() => handleToggleStatus(row.original)} // Call toggle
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
        data={barang}
        onDelete={handleDelete}
      />

      {/* Add/Edit Dialog */}
      {/* Fungsinya : Unit dropdown diambil dari API /api/satuan. Jika memilih satuan, otomatis menyimpan unit & idsatuan */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className='bg-card border-border/50'>
          <DialogHeader>
            <DialogTitle className='text-foreground'>Add New Item</DialogTitle>
          </DialogHeader>
          <div className='space-y-4 py-4'>
            <div>
              <label className='text-sm font-medium text-foreground'>
                Name
              </label>
              <Input
                placeholder='Item name'
                value={formData.name}
                onChange={e =>
                  setFormData({ ...formData, name: e.target.value })
                }
                className='mt-1 bg-input border-border'
              />
            </div>
            
            <div>
              <label className='text-sm font-medium text-foreground'>
                Category
              </label>
              <Select
                value={formData.category}
                onValueChange={value =>
                  setFormData({ ...formData, category: value })
                }
              >
                <SelectTrigger className='mt-1 bg-input border-border'>
                  <SelectValue placeholder='Pilih Category' />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value='B'>Barang</SelectItem>
                  <SelectItem value='J'>Jasa</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className='text-sm font-medium text-foreground'>
                Harga
              </label>
              <Input
                placeholder='Price'
                type='number'
                value={formData.harga}
                onChange={e =>
                  setFormData({ ...formData, harga: e.target.value })
                }
                className='mt-1 bg-input border-border'
              />
            </div>
            <div>
              <label className='text-sm font-medium text-foreground'>
                Unit
              </label>
              <Select
                value={formData.idsatuan}
                onValueChange={value => {
                  const selectedSatuan = satuanList.find(
                    s => s.idsatuan.toString() === value
                  )
                  setFormData({
                    ...formData,
                    idsatuan: value,
                    unit: selectedSatuan ? selectedSatuan.nama_satuan : ''
                  })
                }}
              >
                <SelectTrigger className='mt-1 bg-input border-border'>
                  <SelectValue placeholder='Pilih unit (satuan)' />
                </SelectTrigger>
                <SelectContent>
                  {satuanList.map((satuan: any) => (
                    <SelectItem
                      key={satuan.idsatuan}
                      value={satuan.idsatuan.toString()}
                    >
                      {satuan.nama_satuan}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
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
            <Button
              onClick={handleSave}
              disabled={!formData.idsatuan || !formData.status}
            >
              Save Item
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </MasterDataLayout>
  )
}

'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { MasterDataLayout } from '@/components/master-data-layout'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { StatusBadge } from '@/components/status-badge'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter
} from '@/components/ui/dialog'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table'
import { Trash2, Eye, Search, CheckCircle2 } from 'lucide-react'

interface PenerimaanItem {
  id: number
  nomor: string
  noPengadaan: string
  vendor: string
  barang: string
  quantityOrder: number
  quantityReceived: number
  unit: string
  tanggal: string
  status: 'pending' | 'approved' | 'rejected' | 'completed'
}

export default function PenerimaanPage () {
  const router = useRouter()
  const [user, setUser] = useState<any>(null)
  const [penerimaan, setPenerimaan] = useState<PenerimaanItem[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [selectedItem, setSelectedItem] = useState<PenerimaanItem | null>(null)

  const [formData, setFormData] = useState({
    nomor: '',
    noPengadaan: '',
    vendor: '',
    barang: '',
    quantityOrder: '',
    quantityReceived: '',
    unit: '',
    tanggal: ''
  })

  /* =========================
     STATUS MAPPER
  ========================= */
  const mapStatus = (dbStatus: string): PenerimaanItem['status'] => {
    switch (dbStatus) {
      case 'A':
        return 'approved'
      case 'C':
        return 'completed'
      case 'R':
        return 'rejected'
      default:
        return 'pending'
    }
  }

  /* =========================
     FETCH DATA
  ========================= */
  const refreshData = async () => {
    const res = await fetch('/api/penerimaan')
    if (!res.ok) throw new Error('Gagal mengambil data penerimaan')
    const data = await res.json()

    const mapped: PenerimaanItem[] = data.map((item: any) => ({
      id: item.idpenerimaan,
      nomor: `PN-2025-${item.idpenerimaan.toString().padStart(3, '0')}`,
      noPengadaan: `PGD-${item.idpengadaan}`,
      vendor: item.nama_vendor,
      barang: 'Various Items',
      quantityOrder: 0,
      quantityReceived: item.total_terima || 0,
      unit: 'Pcs',
      tanggal: new Date(item.created_at).toLocaleDateString('id-ID'),
      status: mapStatus(item.status)
    }))

    setPenerimaan(mapped)
  }

  /* =========================
     INIT
  ========================= */
  useEffect(() => {
    const userStr = localStorage.getItem('user')
    if (!userStr) {
      router.push('/login')
      return
    }

    setUser(JSON.parse(userStr))

    refreshData()
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [router])

  const handleLogout = () => {
    localStorage.removeItem('user')
    router.push('/login')
  }

  /* =========================
     VIEW
  ========================= */
  const handleView = (item: PenerimaanItem) => {
    setSelectedItem(item)
    setFormData({
      nomor: item.nomor,
      noPengadaan: item.noPengadaan,
      vendor: item.vendor,
      barang: item.barang,
      quantityOrder: item.quantityOrder.toString(),
      quantityReceived: item.quantityReceived.toString(),
      unit: item.unit,
      tanggal: item.tanggal
    })
    setIsDialogOpen(true)
  }

  /* =========================
     COMPLETE PENERIMAAN
  ========================= */
  const handleComplete = async (item: PenerimaanItem) => {
    const res = await fetch('/api/penerimaan', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        idpenerimaan: item.id
      })
    })

    if (!res.ok) {
      alert('Gagal menyelesaikan penerimaan')
      return
    }

    await refreshData()
  }

  const filteredData = penerimaan.filter(item =>
    Object.values(item).some(v =>
      v?.toString().toLowerCase().includes(search.toLowerCase())
    )
  )

  const discrepancies = filteredData.filter(
    p => p.quantityOrder !== p.quantityReceived
  ).length

  if (loading) {
    return (
      <div className='min-h-screen flex items-center justify-center'>
        Loading...
      </div>
    )
  }

  return (
    <MasterDataLayout
      title='Penerimaan (Receiving)'
      description='Track and manage goods receiving'
      role={user?.role}
      userName={user?.username}
      onLogout={handleLogout}
    >
      {/* SUMMARY */}
      <div className='grid grid-cols-1 md:grid-cols-4 gap-4 mb-6'>
        <Card className='p-4'>
          <p className='text-sm text-muted-foreground'>Total Penerimaan</p>
          <p className='text-3xl font-bold'>{filteredData.length}</p>
        </Card>
        <Card className='p-4'>
          <p className='text-sm text-muted-foreground'>Completed</p>
          <p className='text-3xl font-bold text-green-600'>
            {filteredData.filter(p => p.status === 'completed').length}
          </p>
        </Card>
        <Card className='p-4'>
          <p className='text-sm text-muted-foreground'>Pending</p>
          <p className='text-3xl font-bold text-yellow-600'>
            {filteredData.filter(p => p.status === 'pending').length}
          </p>
        </Card>
        <Card className='p-4'>
          <p className='text-sm text-muted-foreground'>Discrepancies</p>
          <p className='text-3xl font-bold text-orange-600'>{discrepancies}</p>
        </Card>
      </div>

      {/* TABLE */}
      <Card>
        <div className='p-4 flex items-center gap-2 border-b'>
          <Search className='size-4 text-muted-foreground' />
          <Input
            placeholder='Search...'
            value={search}
            onChange={e => setSearch(e.target.value)}
            className='max-w-sm'
          />
        </div>

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>No. Penerimaan</TableHead>
              <TableHead>No. Pengadaan</TableHead>
              <TableHead>Vendor</TableHead>
              <TableHead>Barang</TableHead>
              <TableHead className='text-right'>Received</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredData.map(item => (
              <TableRow key={item.id}>
                <TableCell>{item.nomor}</TableCell>
                <TableCell>{item.noPengadaan}</TableCell>
                <TableCell>{item.vendor}</TableCell>
                <TableCell>{item.barang}</TableCell>
                <TableCell className='text-right'>
                  {item.quantityReceived} {item.unit}
                </TableCell>
                <TableCell>
                  <StatusBadge status={item.status} />
                </TableCell>
                <TableCell>
                  <div className='flex gap-2'>
                    <Button
                      variant='ghost'
                      size='sm'
                      onClick={() => handleView(item)}
                    >
                      <Eye className='size-4' />
                    </Button>

                    {item.status !== 'completed' && (
                      <Button
                        variant='ghost'
                        size='sm'
                        onClick={() => handleComplete(item)}
                      >
                        <CheckCircle2 className='size-4 text-green-600' />
                      </Button>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            ))}

            {filteredData.length === 0 && (
              <TableRow>
                <TableCell colSpan={7} className='text-center py-8'>
                  Tidak ada data
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </Card>

      {/* VIEW DIALOG */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Detail Penerimaan</DialogTitle>
          </DialogHeader>

          <div className='space-y-2 text-sm'>
            <p>
              <b>No Penerimaan:</b> {formData.nomor}
            </p>
            <p>
              <b>No Pengadaan:</b> {formData.noPengadaan}
            </p>
            <p>
              <b>Vendor:</b> {formData.vendor}
            </p>
            <p>
              <b>Barang:</b> {formData.barang}
            </p>
            <p>
              <b>Diterima:</b> {formData.quantityReceived} {formData.unit}
            </p>
          </div>

          <DialogFooter>
            <Button variant='outline' onClick={() => setIsDialogOpen(false)}>
              Tutup
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </MasterDataLayout>
  )
}

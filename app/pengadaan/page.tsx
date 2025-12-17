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
import { Trash2, Eye, Search, Check, X } from 'lucide-react'

interface PengadaanRow {
  id: number
  nomor: string
  vendor: string
  barang: string
  quantity: number
  unit: string
  total: number
  tanggal: string
  status: 'pending' | 'approved' | 'rejected' | 'completed'
}

export default function PengadaanPage () {
  const router = useRouter()

  const [user, setUser] = useState<any>(null)
  const [rows, setRows] = useState<PengadaanRow[]>([])
  const [vendors, setVendors] = useState<any[]>([])
  const [barangs, setBarangs] = useState<any[]>([])

  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [isDialogOpen, setIsDialogOpen] = useState(false)

  const [vendorId, setVendorId] = useState('')
  const [items, setItems] = useState<{ idbarang: string; jumlah: number }[]>([])

  /* ================= INIT ================= */
  useEffect(() => {
    const userData = localStorage.getItem('user')
    if (!userData) {
      router.push('/login')
      return
    }

    const parsedUser = JSON.parse(userData)
    setUser(parsedUser)

    Promise.all([
      fetch('/api/pengadaan').then(r => r.json()),
      fetch('/api/vendor').then(r => r.json()),
      fetch('/api/barang').then(r => r.json())
    ])
      .then(([pengadaan, vendor, barang]) => {
        setRows(mapViewToTable(pengadaan))
        setVendors(vendor)
        setBarangs(barang)
      })
      .finally(() => setLoading(false))
  }, [router])

  /* ================= HELPERS ================= */
  const mapStatus = (s: string) => {
    switch (s) {
      case 'A': return 'approved'
      case 'P': return 'pending'
      case 'R': return 'rejected'
      case 'C': return 'completed'
      default: return 'pending'
    }
  }

  const mapViewToTable = (data: any[]): PengadaanRow[] =>
    data.map(item => ({
      id: item.idpengadaan,
      nomor: `PD-${item.idpengadaan.toString().padStart(4, '0')}`,
      vendor: item.nama_vendor,
      barang: 'Multiple Items',
      quantity: Number(item.total_qty ?? 0),
      unit: 'Item',
      total: Number(item.total_nilai ?? 0),
      tanggal: new Date(item.timestamp).toLocaleDateString('id-ID'),
      status: mapStatus(item.status)
    }))

  const refreshTable = async () => {
    const res = await fetch('/api/pengadaan')
    const data = await res.json()
    setRows(mapViewToTable(data))
  }

  /* ================= ACTIONS ================= */
  const handleAddNew = () => {
    setVendorId('')
    setItems([])
    setIsDialogOpen(true)
  }

  const handleSave = async () => {
    if (!vendorId) return alert('Vendor wajib dipilih')
    if (items.length === 0) return alert('Minimal 1 barang')

    const payload = {
      user_iduser: user.id,
      vendor_idvendor: Number(vendorId),
      items: items.map(i => ({
        idbarang: Number(i.idbarang),
        jumlah: Number(i.jumlah)
      }))
    }

    const res = await fetch('/api/pengadaan', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    })

    if (!res.ok) {
      const err = await res.json()
      return alert(err.error)
    }

    setIsDialogOpen(false)
    refreshTable()
  }

  const handleApproveReject = async (
    id: number,
    status: 'A' | 'R'
  ) => {
    const confirmMsg =
      status === 'A'
        ? 'Approve pengadaan ini?'
        : 'Reject pengadaan ini?'

    if (!confirm(confirmMsg)) return

    const res = await fetch('/api/pengadaan', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ idpengadaan: id, status })
    })

    if (!res.ok) {
      const err = await res.json()
      return alert(err.error || 'Gagal update status')
    }

    refreshTable()
  }

  const filtered = rows.filter(r =>
    Object.values(r).some(v =>
      v?.toString().toLowerCase().includes(search.toLowerCase())
    )
  )

  const totalValue = filtered.reduce((s, r) => s + r.total, 0)

  if (loading) {
    return <div className='min-h-screen flex items-center justify-center'>Loading…</div>
  }

  return (
    <MasterDataLayout
      title='Pengadaan (Procurement)'
      description='Manage procurement requests and approvals'
      role={user?.role}
      userName={user?.name}
      onLogout={() => {
        localStorage.removeItem('user')
        router.push('/login')
      }}
      onAddNew={handleAddNew}
    >
      {/* SUMMARY */}
      <div className='grid grid-cols-1 md:grid-cols-3 gap-4 mb-6'>
        <Card className='p-4'>
          <p className='text-sm text-muted-foreground'>Total Pengadaan</p>
          <p className='text-3xl font-bold'>{filtered.length}</p>
        </Card>
        <Card className='p-4'>
          <p className='text-sm text-muted-foreground'>Total Nilai</p>
          <p className='text-3xl font-bold'>
            Rp {totalValue.toLocaleString('id-ID')}
          </p>
        </Card>
        <Card className='p-4'>
          <p className='text-sm text-muted-foreground'>Pending</p>
          <p className='text-3xl font-bold text-yellow-600'>
            {filtered.filter(f => f.status === 'pending').length}
          </p>
        </Card>
      </div>

      {/* TABLE */}
      <Card>
        <div className='p-4 flex gap-2'>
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
              <TableHead>No</TableHead>
              <TableHead>Vendor</TableHead>
              <TableHead>Barang</TableHead>
              <TableHead className='text-right'>Qty</TableHead>
              <TableHead className='text-right'>Total</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map(r => (
              <TableRow key={r.id}>
                <TableCell>{r.nomor}</TableCell>
                <TableCell>{r.vendor}</TableCell>
                <TableCell>{r.barang}</TableCell>
                <TableCell className='text-right'>
                  {r.quantity} {r.unit}
                </TableCell>
                <TableCell className='text-right'>
                  Rp {r.total.toLocaleString('id-ID')}
                </TableCell>
                <TableCell>
                  <StatusBadge status={r.status} />
                </TableCell>
                <TableCell>
                  <div className='flex gap-2'>
                    {r.status === 'pending' && (
                      <>
                        <Button
                          size='sm'
                          className='bg-green-600 text-white hover:bg-green-700'
                          onClick={() => handleApproveReject(r.id, 'A')}
                        >
                          <Check className='size-4' />
                        </Button>
                        <Button
                          size='sm'
                          variant='destructive'
                          onClick={() => handleApproveReject(r.id, 'R')}
                        >
                          <X className='size-4' />
                        </Button>
                      </>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>

      {/* DIALOG CREATE */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create Pengadaan</DialogTitle>
          </DialogHeader>

          <div className='space-y-4'>
            <select
              className='w-full input'
              value={vendorId}
              onChange={e => setVendorId(e.target.value)}
            >
              <option value=''>Pilih Vendor</option>
              {vendors.map(v => (
                <option key={v.idvendor} value={v.idvendor}>
                  {v.nama_vendor}
                </option>
              ))}
            </select>

            {items.map((item, i) => (
              <div key={i} className='grid grid-cols-3 gap-2'>
                <select
                  className='input'
                  value={item.idbarang}
                  onChange={e => {
                    const copy = [...items]
                    copy[i].idbarang = e.target.value
                    setItems(copy)
                  }}
                >
                  <option value=''>Pilih Barang</option>
                  {barangs.map(b => (
                    <option key={b.idbarang} value={b.idbarang}>
                      {b.nama}
                    </option>
                  ))}
                </select>

                <Input
                  type='number'
                  min={1}
                  value={item.jumlah}
                  onChange={e => {
                    const copy = [...items]
                    copy[i].jumlah = Number(e.target.value)
                    setItems(copy)
                  }}
                />

                <Button
                  variant='ghost'
                  onClick={() =>
                    setItems(items.filter((_, idx) => idx !== i))
                  }
                >
                  <Trash2 className='size-4 text-destructive' />
                </Button>
              </div>
            ))}

            <Button
              variant='outline'
              onClick={() =>
                setItems([...items, { idbarang: '', jumlah: 1 }])
              }
            >
              + Tambah Barang
            </Button>
          </div>

          <DialogFooter>
            <Button variant='outline' onClick={() => setIsDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSave}>Simpan</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </MasterDataLayout>
  )
}

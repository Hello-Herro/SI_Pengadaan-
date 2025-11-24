'use client'

import { useState, useEffect } from 'react'
import { DashboardSidebar } from '@/components/dashboard-sidebar'
import { SidebarProvider, SidebarInset } from '@/components/ui/sidebar'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { ArrowLeft, Download, Printer } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

export default function LaporanPengadaanPage () {
  const router = useRouter()
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [userRole, setUserRole] = useState<'Admin' | 'Super Admin' | null>(null)
  const [userName, setUserName] = useState('')
  const [loading, setLoading] = useState(true)
  const [data, setData] = useState<any[]>([])
  const [laporan, setLaporan] = useState<any[]>([])
  const [loadingLaporan, setLoadingLaporan] = useState(false)

  useEffect(() => {
    const userStr = localStorage.getItem('user')

    if (!userStr) {
      router.push('/login')
      return
    }

    try {
      const user = JSON.parse(userStr)
      if (user.role !== 'Super Admin') {
        router.push('/login')
        return
      }

      setIsLoggedIn(true)
      setUserRole(user.role as 'Admin' | 'Super Admin')
      setUserName(user.username)

      // Fetch data - untuk sekarang placeholder
      setData([
        {
          id: 1,
          noRequest: 'PGD-001',
          tanggal: '2024-01-15',
          vendor: 'PT Supplier A',
          status: 'Approved',
          nilai: 5000000
        },
        {
          id: 2,
          noRequest: 'PGD-002',
          tanggal: '2024-01-16',
          vendor: 'PT Supplier B',
          status: 'Pending',
          nilai: 3000000
        }
      ])

      setLoading(false)
    } catch (err) {
      console.error('[v0] Auth error:', err)
      router.push('/login')
    }
  }, [router])

  const handleLogout = () => {
    localStorage.removeItem('user')
    router.push('/login')
  }

  const totalNilai = data.reduce((sum, item) => sum + item.nilai, 0)
  const approved = data.filter(item => item.status === 'Approved').length
  const pending = data.filter(item => item.status === 'Pending').length

  if (loading) {
    return null
  }

  return (
    <SidebarProvider>
      <DashboardSidebar
        role={userRole || 'Admin'}
        userName={userName}
        onLogout={handleLogout}
      />
      <SidebarInset>
        <div className='flex flex-1 flex-col'>
          {/* Header */}
          <div className='border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60'>
            <div className='flex h-16 items-center justify-between px-6'>
              <div className='flex items-center gap-4'>
                <Link href='/laporan'>
                  <Button variant='ghost' size='sm'>
                    <ArrowLeft className='w-4 h-4 mr-2' />
                    Kembali
                  </Button>
                </Link>
                <div>
                  <h1 className='text-2xl font-bold tracking-tight'>
                    Laporan Pengadaan
                  </h1>
                  <p className='text-sm text-muted-foreground'>
                    Laporan lengkap semua permintaan pengadaan
                  </p>
                </div>
              </div>
              <div className='flex gap-2'>
                <Button variant='outline' size='sm'>
                  <Printer className='w-4 h-4 mr-2' />
                  Cetak
                </Button>
                <Button variant='outline' size='sm'>
                  <Download className='w-4 h-4 mr-2' />
                  Export PDF
                </Button>
              </div>
            </div>
          </div>

          {/* Content */}
          <main className='flex-1 space-y-6 p-6'>
            {/* Summary Cards */}
            <div className='grid grid-cols-1 md:grid-cols-4 gap-4'>
              <Card>
                <CardHeader className='pb-3'>
                  <CardTitle className='text-sm font-medium'>
                    Total Pengadaan
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className='text-2xl font-bold'>{data.length}</div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className='pb-3'>
                  <CardTitle className='text-sm font-medium'>
                    Total Nilai
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className='text-2xl font-bold'>
                    Rp {(totalNilai / 1000000).toFixed(2)}M
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className='pb-3'>
                  <CardTitle className='text-sm font-medium'>
                    Approved
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className='text-2xl font-bold text-green-600'>
                    {approved}
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className='pb-3'>
                  <CardTitle className='text-sm font-medium'>Pending</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className='text-2xl font-bold text-yellow-600'>
                    {pending}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Table */}
            <Card>
              <CardHeader>
                <CardTitle>Detail Pengadaan</CardTitle>
              </CardHeader>
              <CardContent>
                <div className='overflow-x-auto'>
                  <table className='w-full text-sm'>
                    <thead className='border-b'>
                      <tr>
                        <th className='text-left py-3 px-4 font-semibold'>
                          No Request
                        </th>
                        <th className='text-left py-3 px-4 font-semibold'>
                          Tanggal
                        </th>
                        <th className='text-left py-3 px-4 font-semibold'>
                          Vendor
                        </th>
                        <th className='text-left py-3 px-4 font-semibold'>
                          Status
                        </th>
                        <th className='text-right py-3 px-4 font-semibold'>
                          Nilai
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.map(item => (
                        <tr
                          key={item.id}
                          className='border-b hover:bg-muted/50'
                        >
                          <td className='py-3 px-4'>{item.noRequest}</td>
                          <td className='py-3 px-4'>{item.tanggal}</td>
                          <td className='py-3 px-4'>{item.vendor}</td>
                          <td className='py-3 px-4'>
                            <span
                              className={`px-2 py-1 rounded-full text-xs font-medium ${
                                item.status === 'Approved'
                                  ? 'bg-green-100 text-green-800'
                                  : 'bg-yellow-100 text-yellow-800'
                              }`}
                            >
                              {item.status}
                            </span>
                          </td>
                          <td className='py-3 px-4 text-right font-medium'>
                            Rp {(item.nilai / 1000000).toFixed(2)}M
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </main>
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}

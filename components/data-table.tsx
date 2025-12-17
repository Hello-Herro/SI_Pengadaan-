'use client'

import { useState } from 'react'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Edit2, Trash2, Search } from 'lucide-react'
import { Input } from '@/components/ui/input'

interface DataTableProps {
  columns: Array<{
    header: string
    accessor: string
  }>
  data: any[]
  onEdit?: (item: any) => void
  onDelete?: (item: any) => void
}

export function DataTable ({ columns, data, onEdit, onDelete }: DataTableProps) {
  const [search, setSearch] = useState('')

  const filteredData = data.filter(item =>
    Object.values(item).some(
      value =>
        value && value.toString().toLowerCase().includes(search.toLowerCase())
    )
  )

  return (
    <Card className='border-border/50'>
      <div className='p-4 border-b border-border/50 flex items-center gap-2'>
        <Search className='size-4 text-muted-foreground' />
        <Input
          placeholder='Search...'
          value={search}
          onChange={e => setSearch(e.target.value)}
          className='max-w-sm bg-background border-border'
        />
      </div>
      <div className='overflow-x-auto'>
        <Table>
          <TableHeader>
            <TableRow className='border-border/50'>
              {columns.map(column => (
                <TableHead
                  key={column.accessor}
                  className='text-foreground font-semibold'
                >
                  {column.header}
                </TableHead>
              ))}
              {/* <TableHead
                key='actions'
                className='text-foreground font-semibold'
              >
                Actions
              </TableHead> */}
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredData.length > 0 ? (
              filteredData.map(item => (
                <TableRow
                  key={item.id}
                  className='border-border/50 hover:bg-secondary/30'
                >
                  {columns.map(column => (
                    <TableCell
                      key={column.accessor}
                      className='text-foreground'
                    >
                      {column.cell
                        ? column.cell({ row: { original: item } })
                        : item[column.accessor]}
                    </TableCell>
                  ))}
                  {/* <TableCell>
                    <div className='flex items-center gap-2'>
                      {onEdit && (
                        <Button
                          variant='ghost'
                          size='sm'
                          onClick={() => onEdit(item)}
                          title='Edit'
                        >
                          <Edit2 className='size-4' />
                        </Button>
                      )}
                      {onDelete && (
                        <Button
                          variant='ghost'
                          size='sm'
                          onClick={() => onDelete(item)}
                          title='Delete'
                        >
                          <Trash2 className='size-4 text-destructive' />
                        </Button>
                      )}
                    </div>
                  </TableCell> */}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={columns.length + 1}
                  className='text-center py-8 text-muted-foreground'
                >
                  No data found
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </Card>
  )
}

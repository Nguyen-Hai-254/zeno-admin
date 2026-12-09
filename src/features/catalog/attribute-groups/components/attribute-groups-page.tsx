'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import PageContainer from '@/components/layout/page-container';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table';
import { ATTRIBUTE_STATUS_OPTIONS, type AttributeStatusFilter } from '@/lib/enumData';
import { categoryLabel } from '../../labels';
import { categoriesQuery, groupsQuery } from '../api/queries';
import { AttributeGroupForm } from './group-forms';
import { QueryError } from './query-error';

export function AttributeGroupsPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [status, setStatus] = useState<AttributeStatusFilter>('all');
  const [creating, setCreating] = useState(false);
  const categories = useQuery(categoriesQuery);
  const groups = useQuery(groupsQuery(page, search, category, status));
  const totalPages = groups.data?.pagination.totalPages ?? 0;

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = new FormData(event.currentTarget).get('search');
    setSearch(typeof value === 'string' ? value.trim() : '');
    setPage(1);
  }

  return (
    <PageContainer
      pageTitle='Nhóm thuộc tính'
      pageHeaderAction={
        <Button onClick={() => setCreating(true)} disabled={!categories.data?.length}>
          Thêm nhóm
        </Button>
      }
    >
      <Card>
        <CardHeader className='gap-3'>
          <div className='flex flex-wrap items-end gap-3'>
            <form onSubmit={submitSearch} className='flex flex-wrap items-end gap-2'>
              <label htmlFor='group-search' className='grid gap-1 text-sm font-medium'>
                Tìm nhóm
                <Input
                  id='group-search'
                  name='search'
                  placeholder='Tên hoặc mã nhóm'
                  maxLength={100}
                />
              </label>
              <Button type='submit' variant='outline'>
                Tìm
              </Button>
            </form>
            <label className='grid gap-1 text-sm font-medium'>
              Danh mục sản phẩm
              <select
                className='h-8 min-w-40 rounded-md border bg-background px-2'
                value={category}
                disabled={!categories.data?.length}
                onChange={(event) => {
                  setCategory(event.target.value);
                  setPage(1);
                }}
              >
                <option value=''>Tất cả danh mục</option>
                {categories.data?.map((value) => (
                  <option key={value} value={value}>
                    {categoryLabel(value)}
                  </option>
                ))}
              </select>
            </label>
            <label className='grid gap-1 text-sm font-medium'>
              Trạng thái
              <select
                className='h-8 min-w-40 rounded-md border bg-background px-2'
                value={status}
                onChange={(event) => {
                  setStatus(event.target.value as AttributeStatusFilter);
                  setPage(1);
                }}
              >
                {ATTRIBUTE_STATUS_OPTIONS.map(({ value, label }) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
          </div>
          {categories.isPending && <p role='status'>Đang tải danh mục sản phẩm…</p>}
          {categories.isError && (
            <QueryError error={categories.error} retry={() => void categories.refetch()} />
          )}
        </CardHeader>
        <CardContent>
          {groups.isPending ? (
            <p role='status'>Đang tải nhóm thuộc tính…</p>
          ) : groups.isError ? (
            <QueryError error={groups.error} retry={() => void groups.refetch()} />
          ) : (
            <>
              {groups.data.items.length === 0 ? (
                <p className='text-muted-foreground'>Không tìm thấy nhóm thuộc tính.</p>
              ) : (
                <Table aria-label='Danh sách nhóm thuộc tính'>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Tên nhóm</TableHead>
                      <TableHead>Mã nhóm</TableHead>
                      <TableHead>Danh mục sản phẩm</TableHead>
                      <TableHead>Thứ tự</TableHead>
                      <TableHead>Trạng thái</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {groups.data.items.map((group) => (
                      <TableRow key={group.id}>
                        <TableCell>
                          <Link
                            className='font-medium text-primary underline underline-offset-4'
                            href={`/dashboard/catalog/attribute-groups/${encodeURIComponent(group.id)}`}
                          >
                            {group.name}
                          </Link>
                        </TableCell>
                        <TableCell className='font-mono'>{group.code}</TableCell>
                        <TableCell>{categoryLabel(group.category)}</TableCell>
                        <TableCell>{group.sortOrder}</TableCell>
                        <TableCell>
                          <Badge variant={group.isActive ? 'secondary' : 'outline'}>
                            {group.isActive ? 'Đang sử dụng' : 'Ngừng sử dụng'}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
              {(totalPages > 1 || page > 1) && (
                <div className='mt-4 flex flex-wrap items-center justify-between gap-3 text-sm'>
                  <span>
                    Trang {page}/{Math.max(page, totalPages)} · {groups.data.pagination.total} nhóm
                  </span>
                  <div className='flex gap-2'>
                    <Button
                      variant='outline'
                      disabled={page <= 1 || groups.isFetching}
                      onClick={() => setPage(Math.max(1, Math.min(page - 1, totalPages)))}
                    >
                      Trước
                    </Button>
                    <Button
                      variant='outline'
                      disabled={page >= totalPages || groups.isFetching}
                      onClick={() => setPage(page + 1)}
                    >
                      Sau
                    </Button>
                  </div>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>
      {creating && categories.data && (
        <AttributeGroupForm
          categories={categories.data}
          initialCategory={category}
          onClose={() => setCreating(false)}
        />
      )}
    </PageContainer>
  );
}

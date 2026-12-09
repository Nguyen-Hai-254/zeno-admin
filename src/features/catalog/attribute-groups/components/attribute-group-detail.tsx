'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import PageContainer from '@/components/layout/page-container';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle
} from '@/components/ui/alert-dialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table';
import { errorMessage } from '../../errors';
import { categoryLabel, scopeLabels } from '../../labels';
import { assignmentsQuery, groupKeys, groupQuery } from '../api/queries';
import { deleteAssignment, deleteGroup } from '../api/service';
import type { AttributeAssignment } from '../api/types';
import { AssignmentForm, AttributeGroupForm } from './group-forms';
import { QueryError } from './query-error';

const groupListPath = '/dashboard/catalog/attribute-groups';

type Deletion = { kind: 'group' } | { kind: 'assignment'; assignment: AttributeAssignment };

export function AttributeGroupDetail({ groupId }: { groupId: string }) {
  const [editingGroup, setEditingGroup] = useState(false);
  const [editingAssignment, setEditingAssignment] = useState<
    AttributeAssignment | null | undefined
  >();
  const [deletion, setDeletion] = useState<Deletion | null>(null);
  const router = useRouter();
  const queryClient = useQueryClient();
  const group = useQuery(groupQuery(groupId));
  const assignments = useQuery({ ...assignmentsQuery(groupId), enabled: group.isSuccess });
  const remove = useMutation({
    mutationFn: (target: Deletion) =>
      target.kind === 'group'
        ? deleteGroup(groupId)
        : deleteAssignment(groupId, target.assignment.id),
    onSuccess: async (_, target) => {
      if (target.kind === 'group') {
        await queryClient.invalidateQueries({ queryKey: groupKeys.lists });
        // Chuyển trang trước khi tải lại chi tiết của nhóm vừa xóa.
        void queryClient.invalidateQueries({
          queryKey: groupKeys.detail(groupId),
          refetchType: 'none'
        });
        void queryClient.invalidateQueries({
          queryKey: groupKeys.assignments(groupId),
          refetchType: 'none'
        });
        toast.success('Đã xóa nhóm thuộc tính.');
        router.replace(groupListPath);
      } else {
        await queryClient.invalidateQueries({ queryKey: groupKeys.assignments(groupId) });
        toast.success('Đã gỡ thuộc tính khỏi nhóm.');
      }
      setDeletion(null);
    }
  });
  const assignedIds = new Set(assignments.data?.map(({ attributeId }) => attributeId));

  return (
    <PageContainer
      pageTitle={group.data?.name ?? 'Chi tiết nhóm thuộc tính'}
      pageDescription={group.data ? categoryLabel(group.data.category) : undefined}
      pageHeaderAction={
        <Button
          nativeButton={false}
          variant='outline'
          render={<Link href={groupListPath} aria-label='Về danh sách nhóm thuộc tính' />}
        >
          Về danh sách
        </Button>
      }
    >
      {group.isPending ? (
        <p role='status'>Đang tải nhóm thuộc tính…</p>
      ) : group.isError ? (
        <QueryError error={group.error} retry={() => void group.refetch()} />
      ) : (
        <div className='space-y-5'>
          <Card>
            <CardContent className='flex flex-wrap items-center justify-between gap-4'>
              <dl className='flex flex-wrap items-center gap-x-8 gap-y-2 text-sm'>
                <div>
                  <dt className='text-muted-foreground'>Mã nhóm</dt>
                  <dd className='font-mono'>{group.data.code}</dd>
                </div>
                <div>
                  <dt className='text-muted-foreground'>Thứ tự</dt>
                  <dd>{group.data.sortOrder}</dd>
                </div>
                <div>
                  <dt className='text-muted-foreground'>Trạng thái</dt>
                  <dd>{group.data.isActive ? 'Đang sử dụng' : 'Ngừng sử dụng'}</dd>
                </div>
              </dl>
              <div className='flex flex-wrap gap-2'>
                <Button variant='outline' onClick={() => setEditingGroup(true)}>
                  Sửa nhóm
                </Button>
                <Button variant='destructive' onClick={() => setDeletion({ kind: 'group' })}>
                  Xóa nhóm
                </Button>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className='flex flex-row flex-wrap items-center justify-between gap-3'>
              <CardTitle>Thuộc tính trong nhóm</CardTitle>
              <Button disabled={!assignments.isSuccess} onClick={() => setEditingAssignment(null)}>
                Gắn thuộc tính
              </Button>
            </CardHeader>
            <CardContent>
              {assignments.isPending ? (
                <p role='status'>Đang tải thuộc tính trong nhóm…</p>
              ) : assignments.isError ? (
                <QueryError error={assignments.error} retry={() => void assignments.refetch()} />
              ) : assignments.data.length === 0 ? (
                <p className='text-muted-foreground'>Nhóm chưa có thuộc tính.</p>
              ) : (
                <Table aria-label='Thuộc tính trong nhóm'>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Thuộc tính</TableHead>
                      <TableHead>Cấp áp dụng</TableHead>
                      <TableHead>Cấu hình</TableHead>
                      <TableHead>Thứ tự</TableHead>
                      <TableHead>Trạng thái gắn</TableHead>
                      <TableHead>Thao tác</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {assignments.data.map((assignment) => (
                      <TableRow key={assignment.id}>
                        <TableCell>
                          <div className='font-medium'>{assignment.attribute.name}</div>
                          <div className='font-mono text-xs text-muted-foreground'>
                            {assignment.attribute.code}
                          </div>
                          {!assignment.attribute.isActive && (
                            <span className='text-xs text-muted-foreground'>
                              {assignment.attribute.isDeleted
                                ? 'Thuộc tính đã xóa'
                                : 'Thuộc tính ngừng sử dụng'}
                            </span>
                          )}
                        </TableCell>
                        <TableCell>{scopeLabels[assignment.scope]}</TableCell>
                        <TableCell>
                          <div className='flex flex-wrap gap-1'>
                            {assignment.isRequired && <Badge variant='outline'>Bắt buộc</Badge>}
                            {assignment.isFilterable && <Badge variant='outline'>Lọc</Badge>}
                            {assignment.isComparable && <Badge variant='outline'>So sánh</Badge>}
                            {!assignment.isRequired &&
                              !assignment.isFilterable &&
                              !assignment.isComparable &&
                              '—'}
                          </div>
                        </TableCell>
                        <TableCell>{assignment.sortOrder}</TableCell>
                        <TableCell>
                          {assignment.isActive ? 'Đang sử dụng' : 'Ngừng sử dụng'}
                        </TableCell>
                        <TableCell>
                          <div className='flex gap-2'>
                            <Button
                              size='sm'
                              variant='outline'
                              onClick={() => setEditingAssignment(assignment)}
                              aria-label={`Sửa cấu hình ${assignment.attribute.name}`}
                            >
                              Sửa
                            </Button>
                            <Button
                              size='sm'
                              variant='destructive'
                              onClick={() => setDeletion({ kind: 'assignment', assignment })}
                              aria-label={`Gỡ ${assignment.attribute.name} khỏi nhóm`}
                            >
                              Gỡ
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
          {editingGroup && (
            <AttributeGroupForm group={group.data} onClose={() => setEditingGroup(false)} />
          )}
          {editingAssignment !== undefined && (
            <AssignmentForm
              groupId={groupId}
              assignment={editingAssignment}
              assignedIds={assignedIds}
              onClose={() => setEditingAssignment(undefined)}
            />
          )}
          {deletion && (
            <AlertDialog
              open
              onOpenChange={(open) => {
                if (!open && !remove.isPending) {
                  remove.reset();
                  setDeletion(null);
                }
              }}
            >
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>
                    {deletion.kind === 'group'
                      ? 'Xóa nhóm thuộc tính?'
                      : 'Gỡ thuộc tính khỏi nhóm?'}
                  </AlertDialogTitle>
                  <AlertDialogDescription>
                    {deletion.kind === 'group'
                      ? `Hãy gỡ hết thuộc tính khỏi nhóm “${group.data.name}” trước khi xóa.`
                      : `Gỡ “${deletion.assignment.attribute.name}” khỏi nhóm “${group.data.name}”.`}
                  </AlertDialogDescription>
                </AlertDialogHeader>
                {remove.isError && (
                  <p role='alert' className='text-sm text-destructive'>
                    {errorMessage(remove.error)}
                  </p>
                )}
                <AlertDialogFooter>
                  <AlertDialogCancel disabled={remove.isPending}>Hủy</AlertDialogCancel>
                  <AlertDialogAction
                    variant='destructive'
                    disabled={remove.isPending}
                    onClick={() => remove.mutate(deletion)}
                  >
                    {deletion.kind === 'group' ? 'Xóa nhóm' : 'Gỡ thuộc tính'}
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          )}
        </div>
      )}
    </PageContainer>
  );
}

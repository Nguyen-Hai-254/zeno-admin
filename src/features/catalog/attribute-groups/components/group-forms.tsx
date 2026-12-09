'use client';

import type { FormEvent, ReactNode } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog';
import { useAppForm } from '@/lib/form';
import { attributePickerQuery } from '../../attributes/api/queries';
import { errorMessage } from '../../errors';
import { categoryLabel, scopeLabels } from '../../labels';
import { groupKeys } from '../api/queries';
import { createAssignment, createGroup, updateAssignment, updateGroup } from '../api/service';
import type {
  AssignmentFields,
  AttributeAssignment,
  AttributeGroup,
  GroupFields
} from '../api/types';
import { QueryError } from './query-error';

const maxSortOrder = 2_147_483_647;
const sortOrderSchema = z
  .number({ error: 'Nhập thứ tự.' })
  .int('Thứ tự phải là số nguyên.')
  .min(0)
  .max(maxSortOrder);

const groupSchema = z.object({
  name: z.string().trim().min(1, 'Nhập tên nhóm.').max(80),
  code: z
    .string()
    .trim()
    .max(60)
    .regex(/^[A-Z][A-Z0-9_]*$/, 'Mã bắt đầu bằng chữ in hoa và chỉ gồm A-Z, 0-9, _.'),
  sortOrder: sortOrderSchema,
  isActive: z.boolean(),
  category: z.string().min(1, 'Chọn danh mục sản phẩm.')
});

const assignmentSchema = z.object({
  attributeId: z.string().min(1, 'Chọn thuộc tính.'),
  scope: z.enum(['PRODUCT', 'VARIANT']),
  sortOrder: sortOrderSchema,
  isActive: z.boolean(),
  isRequired: z.boolean(),
  isFilterable: z.boolean(),
  isComparable: z.boolean()
});

const assignmentSwitches = [
  { name: 'isActive', label: 'Đang sử dụng' },
  { name: 'isRequired', label: 'Bắt buộc nhập' },
  { name: 'isFilterable', label: 'Dùng để lọc' },
  { name: 'isComparable', label: 'Dùng để so sánh' }
] as const;

function GroupFormDialog({
  title,
  description,
  pending,
  disabled,
  onClose,
  onSubmit,
  children
}: {
  title: string;
  description: string;
  pending: boolean;
  disabled?: boolean;
  onClose: () => void;
  onSubmit: () => Promise<void>;
  children: ReactNode;
}) {
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!pending && !disabled) void onSubmit();
  }

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !pending) onClose();
      }}
    >
      <DialogContent className='max-h-[90dvh] overflow-y-auto sm:max-w-lg'>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <form className='space-y-4' onSubmit={submit}>
          {children}
          <DialogFooter>
            <Button type='button' variant='outline' disabled={pending} onClick={onClose}>
              Hủy
            </Button>
            <Button type='submit' disabled={disabled || pending}>
              {pending ? 'Đang lưu…' : 'Lưu'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function AttributeGroupForm({
  group,
  categories = [],
  initialCategory = '',
  onClose
}: {
  group?: AttributeGroup;
  categories?: string[];
  initialCategory?: string;
  onClose: () => void;
}) {
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: ({ category, ...fields }: GroupFields & { category: string }) =>
      group ? updateGroup(group.id, fields) : createGroup({ ...fields, category }),
    onSuccess: async (saved) => {
      queryClient.setQueryData(groupKeys.detail(saved.id), saved);
      await queryClient.invalidateQueries({ queryKey: groupKeys.lists });
      toast.success(group ? 'Đã cập nhật nhóm thuộc tính.' : 'Đã thêm nhóm thuộc tính.');
      onClose();
    },
    onError: (error) => toast.error(errorMessage(error))
  });
  const form = useAppForm({
    defaultValues: {
      name: group?.name ?? '',
      code: group?.code ?? '',
      category: group?.category ?? initialCategory,
      sortOrder: group?.sortOrder ?? 0,
      isActive: group?.isActive ?? true
    },
    validators: { onSubmit: groupSchema },
    onSubmit: ({ value }) =>
      mutation.mutate({ ...value, name: value.name.trim(), code: value.code.trim() })
  });

  return (
    <GroupFormDialog
      title={group ? 'Sửa nhóm thuộc tính' : 'Thêm nhóm thuộc tính'}
      description={group ? categoryLabel(group.category) : 'Chọn danh mục sản phẩm cho nhóm.'}
      pending={mutation.isPending}
      onClose={onClose}
      onSubmit={form.handleSubmit}
    >
      {!group && (
        <form.AppField name='category'>
          {(field) => (
            <field.SelectField
              label='Danh mục sản phẩm'
              placeholder='Chọn danh mục'
              required
              options={categories.map((value) => ({ value, label: categoryLabel(value) }))}
            />
          )}
        </form.AppField>
      )}
      <form.AppField name='name'>
        {(field) => <field.TextField label='Tên nhóm' required maxLength={80} />}
      </form.AppField>
      <form.AppField name='code'>
        {(field) => (
          <field.TextField label='Mã nhóm' required maxLength={60} placeholder='HIEU_NANG' />
        )}
      </form.AppField>
      <form.AppField name='sortOrder'>
        {(field) => (
          <field.TextField
            label='Thứ tự'
            type='number'
            required
            min={0}
            max={maxSortOrder}
            step={1}
          />
        )}
      </form.AppField>
      <form.AppField name='isActive'>
        {(field) => <field.SwitchField label='Đang sử dụng' />}
      </form.AppField>
    </GroupFormDialog>
  );
}

export function AssignmentForm({
  groupId,
  assignment,
  assignedIds,
  onClose
}: {
  groupId: string;
  assignment: AttributeAssignment | null;
  assignedIds: Set<string>;
  onClose: () => void;
}) {
  const queryClient = useQueryClient();
  const picker = useQuery({ ...attributePickerQuery, enabled: !assignment });
  const options = (picker.data ?? [])
    .filter((attribute) => !assignedIds.has(attribute.id))
    .map(({ id, name, code }) => ({ value: id, label: `${name} (${code})` }));
  const mutation = useMutation({
    mutationFn: ({ attributeId, ...fields }: AssignmentFields & { attributeId: string }) =>
      assignment
        ? updateAssignment(groupId, assignment.id, fields)
        : createAssignment(groupId, { ...fields, attributeId }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: groupKeys.assignments(groupId) });
      toast.success(assignment ? 'Đã cập nhật cấu hình.' : 'Đã gắn thuộc tính.');
      onClose();
    },
    onError: (error) => toast.error(errorMessage(error))
  });
  const form = useAppForm({
    defaultValues: {
      attributeId: assignment?.attributeId ?? '',
      scope: assignment?.scope ?? ('PRODUCT' as const),
      sortOrder: assignment?.sortOrder ?? 0,
      isActive: assignment?.isActive ?? true,
      isRequired: assignment?.isRequired ?? false,
      isFilterable: assignment?.isFilterable ?? false,
      isComparable: assignment?.isComparable ?? false
    },
    validators: { onSubmit: assignmentSchema },
    onSubmit: ({ value }) => mutation.mutate(value)
  });

  return (
    <GroupFormDialog
      title={assignment ? 'Sửa cấu hình thuộc tính' : 'Gắn thuộc tính'}
      description={
        assignment
          ? `${assignment.attribute.name} (${assignment.attribute.code})`
          : 'Chọn thuộc tính đang sử dụng để gắn vào nhóm.'
      }
      pending={mutation.isPending}
      disabled={!assignment && (picker.isError || options.length === 0)}
      onClose={onClose}
      onSubmit={form.handleSubmit}
    >
      {!assignment &&
        (picker.isPending ? (
          <p role='status'>Đang tải thuộc tính…</p>
        ) : picker.isError ? (
          <QueryError error={picker.error} retry={() => void picker.refetch()} />
        ) : options.length === 0 ? (
          <p className='text-muted-foreground'>Không có thuộc tính có thể gắn vào nhóm.</p>
        ) : (
          <form.AppField name='attributeId'>
            {(field) => (
              <field.ComboboxField
                label='Thuộc tính'
                required
                placeholder='Chọn thuộc tính'
                searchPlaceholder='Tìm theo tên hoặc mã'
                emptyMessage='Không tìm thấy thuộc tính.'
                options={options}
              />
            )}
          </form.AppField>
        ))}
      <form.AppField name='scope'>
        {(field) => (
          <field.SelectField
            label='Cấp áp dụng'
            required
            options={Object.entries(scopeLabels).map(([value, label]) => ({ value, label }))}
          />
        )}
      </form.AppField>
      <form.AppField name='sortOrder'>
        {(field) => (
          <field.TextField
            label='Thứ tự'
            type='number'
            required
            min={0}
            max={maxSortOrder}
            step={1}
          />
        )}
      </form.AppField>
      <div className='grid gap-3 sm:grid-cols-2'>
        {assignmentSwitches.map(({ name, label }) => (
          <form.AppField key={name} name={name}>
            {(field) => <field.SwitchField label={label} />}
          </form.AppField>
        ))}
      </div>
    </GroupFormDialog>
  );
}

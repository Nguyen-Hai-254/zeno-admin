import { queryOptions } from '@tanstack/react-query';
import { getAttributes } from './service';
import type { AttributeStatusFilter } from '@/lib/enumData';

export const attributeKeys = {
  all: ['attributes'] as const,
  list: (page: number, search: string, status: AttributeStatusFilter) =>
    [...attributeKeys.all, 'list', page, search, status] as const
};

export const attributesQueryOptions = (
  page: number,
  search: string,
  status: AttributeStatusFilter
) =>
  queryOptions({
    queryKey: attributeKeys.list(page, search, status),
    queryFn: () => getAttributes(page, search, status)
  });

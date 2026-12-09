import { queryOptions } from '@tanstack/react-query';
import { getAttributePickerItems, getAttributes } from './service';
import type { AttributeStatusFilter } from '@/lib/enumData';

export const attributeKeys = {
  all: ['attributes'] as const,
  list: (page: number, search: string, status: AttributeStatusFilter, optionTypesOnly: boolean) =>
    [...attributeKeys.all, 'list', page, search, status, optionTypesOnly] as const
};

export const attributesQueryOptions = (
  page: number,
  search: string,
  status: AttributeStatusFilter,
  optionTypesOnly: boolean
) =>
  queryOptions({
    queryKey: attributeKeys.list(page, search, status, optionTypesOnly),
    queryFn: () => getAttributes(page, search, status, optionTypesOnly)
  });

export const attributePickerQuery = queryOptions({
  queryKey: [...attributeKeys.all, 'picker'],
  queryFn: getAttributePickerItems
});

import { queryOptions } from '@tanstack/react-query';
import type { AttributeStatusFilter } from '@/lib/enumData';
import { getAssignments, getCategories, getGroup, getGroups } from './service';

const rootKey = ['attribute-groups'] as const;

export const groupKeys = {
  lists: [...rootKey, 'list'] as const,
  detail: (id: string) => [...rootKey, 'detail', id] as const,
  assignments: (id: string) => [...rootKey, 'assignments', id] as const,
  categories: [...rootKey, 'categories'] as const
};

export const groupsQuery = (
  page: number,
  search: string,
  category: string,
  status: AttributeStatusFilter
) =>
  queryOptions({
    queryKey: [...groupKeys.lists, page, search, category, status],
    queryFn: () => getGroups(page, search, category, status)
  });

export const categoriesQuery = queryOptions({
  queryKey: groupKeys.categories,
  queryFn: getCategories
});

export const groupQuery = (id: string) =>
  queryOptions({ queryKey: groupKeys.detail(id), queryFn: () => getGroup(id) });

export const assignmentsQuery = (id: string) =>
  queryOptions({ queryKey: groupKeys.assignments(id), queryFn: () => getAssignments(id) });

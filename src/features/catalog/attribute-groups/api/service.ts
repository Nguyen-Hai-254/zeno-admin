import { apiClient } from '@/lib/api-client';
import type { AttributeStatusFilter } from '@/lib/enumData';
import type {
  AssignmentFields,
  AttributeAssignment,
  AttributeGroup,
  AttributeGroupsResponse,
  GroupFields
} from './types';

const endpoint = '/attribute-groups';

function groupPath(id: string) {
  return `${endpoint}/${encodeURIComponent(id)}`;
}

function assignmentPath(groupId: string, id: string) {
  return `${groupPath(groupId)}/assignments/${encodeURIComponent(id)}`;
}

export function getGroups(
  page: number,
  search: string,
  category: string,
  status: AttributeStatusFilter
) {
  const params = new URLSearchParams({ page: String(page), limit: '10' });
  if (search) params.set('search', search);
  if (category) params.set('category', category);
  if (status !== 'all') params.set('isActive', String(status === 'active'));
  return apiClient<AttributeGroupsResponse>(`${endpoint}?${params}`);
}

export function getCategories() {
  return apiClient<string[]>(`${endpoint}/categories`);
}

export function getGroup(id: string) {
  return apiClient<AttributeGroup>(groupPath(id));
}

export function createGroup(data: GroupFields & { category: string }) {
  return apiClient<AttributeGroup>(endpoint, { method: 'POST', body: JSON.stringify(data) });
}

export function updateGroup(id: string, data: GroupFields) {
  return apiClient<AttributeGroup>(groupPath(id), { method: 'PUT', body: JSON.stringify(data) });
}

export function deleteGroup(id: string) {
  return apiClient<{ success: boolean }>(groupPath(id), { method: 'DELETE' });
}

export function getAssignments(groupId: string) {
  return apiClient<AttributeAssignment[]>(`${groupPath(groupId)}/assignments`);
}

export function createAssignment(
  groupId: string,
  data: AssignmentFields & { attributeId: string }
) {
  return apiClient<AttributeAssignment>(`${groupPath(groupId)}/assignments`, {
    method: 'POST',
    body: JSON.stringify(data)
  });
}

export function updateAssignment(groupId: string, id: string, data: AssignmentFields) {
  return apiClient<AttributeAssignment>(assignmentPath(groupId, id), {
    method: 'PUT',
    body: JSON.stringify(data)
  });
}

export function deleteAssignment(groupId: string, id: string) {
  return apiClient<{ success: boolean }>(assignmentPath(groupId, id), { method: 'DELETE' });
}

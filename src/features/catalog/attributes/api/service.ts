import { apiClient } from '@/lib/api-client';
import type { AttributeStatusFilter } from '@/lib/enumData';
import type {
  Attribute,
  AttributeOption,
  AttributeOptionPayload,
  AttributePayload,
  AttributePickerItem,
  AttributesResponse
} from './types';

export function getAttributes(
  page: number,
  search: string,
  status: AttributeStatusFilter,
  optionTypesOnly: boolean
) {
  const params = new URLSearchParams({ page: String(page), limit: '10' });
  if (optionTypesOnly) params.set('optionTypesOnly', 'true');
  if (search) params.set('search', search);
  if (status !== 'all') params.set('isActive', String(status === 'active'));
  return apiClient<AttributesResponse>(`/attributes?${params}`);
}

export function createAttribute(data: AttributePayload) {
  return apiClient<Attribute>('/attributes', { method: 'POST', body: JSON.stringify(data) });
}

export function updateAttribute(id: string, data: AttributePayload) {
  return apiClient<Attribute>(`/attributes/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: JSON.stringify(data)
  });
}

export function createAttributeOption(attributeId: string, data: AttributeOptionPayload) {
  return apiClient<AttributeOption>(`/attributes/${encodeURIComponent(attributeId)}/options`, {
    method: 'POST',
    body: JSON.stringify(data)
  });
}

export function updateAttributeOption(
  attributeId: string,
  optionId: string,
  data: AttributeOptionPayload
) {
  return apiClient<AttributeOption>(
    `/attributes/${encodeURIComponent(attributeId)}/options/${encodeURIComponent(optionId)}`,
    { method: 'PUT', body: JSON.stringify(data) }
  );
}

export function getAttributePickerItems() {
  return apiClient<AttributePickerItem[]>('/attributes/load-data');
}

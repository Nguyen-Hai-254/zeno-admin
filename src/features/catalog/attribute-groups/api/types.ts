import type { AttributePickerItem, AttributesResponse } from '../../attributes/api/types';

export type AttributeGroup = {
  id: string;
  category: string;
  code: string;
  name: string;
  sortOrder: number;
  isActive: boolean;
};

export type GroupFields = Pick<AttributeGroup, 'code' | 'name' | 'sortOrder' | 'isActive'>;

export type AttributeGroupsResponse = {
  items: AttributeGroup[];
  pagination: AttributesResponse['pagination'];
};

export type AttributeScope = 'PRODUCT' | 'VARIANT';

export type AssignmentFields = {
  scope: AttributeScope;
  isRequired: boolean;
  isFilterable: boolean;
  isComparable: boolean;
  isActive: boolean;
  sortOrder: number;
};

export type AttributeAssignment = AssignmentFields & {
  id: string;
  attributeId: string;
  attribute: AttributePickerItem & { unit: string | null; isActive: boolean; isDeleted: boolean };
};

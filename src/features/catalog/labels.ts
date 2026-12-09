import type { AttributeScope } from './attribute-groups/api/types';

const categoryLabels: Record<string, string> = {
  PHONE: 'Điện thoại',
  TABLET: 'Máy tính bảng',
  LAPTOP: 'Máy tính xách tay',
  SMART_WATCH: 'Đồng hồ thông minh',
  DESKTOP: 'Máy tính để bàn',
  MONITOR: 'Màn hình',
  ACCESSORY: 'Phụ kiện'
};

export function categoryLabel(category: string) {
  return categoryLabels[category] ?? category;
}

export const scopeLabels: Record<AttributeScope, string> = {
  PRODUCT: 'Sản phẩm',
  VARIANT: 'Biến thể'
};

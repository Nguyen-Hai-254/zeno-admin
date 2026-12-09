import { createCatalogApiProxy } from '@/lib/catalog-api-proxy';

const forward = createCatalogApiProxy('attributes', 'Không thể kết nối API thuộc tính.');

export { forward as GET, forward as POST, forward as PUT };

import { createCatalogApiProxy } from '@/lib/catalog-api-proxy';

const forward = createCatalogApiProxy('attribute-groups', 'Không thể kết nối API nhóm thuộc tính.');

export { forward as GET, forward as POST, forward as PUT, forward as DELETE };

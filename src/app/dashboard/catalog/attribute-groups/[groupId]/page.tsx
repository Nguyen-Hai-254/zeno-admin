import { AttributeGroupDetail } from '@/features/catalog/attribute-groups/components/attribute-group-detail';

export const metadata = { title: 'Chi tiết nhóm thuộc tính' };

export default async function Page({ params }: { params: Promise<{ groupId: string }> }) {
  const { groupId } = await params;
  return <AttributeGroupDetail key={groupId} groupId={groupId} />;
}

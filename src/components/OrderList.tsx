import { FixedSizeList } from 'react-window';
import { OrderRow, type RowData } from './OrderRow';
export function OrderList({ visibleIds, onOpen }: { visibleIds: string[]; onOpen: (id: string) => void }) {
  const itemData: RowData = { ids: visibleIds, onOpen };
  return (
    <FixedSizeList height={620} width={760} itemCount={visibleIds.length} itemSize={48} itemData={itemData} overscanCount={8}>
      {OrderRow}
    </FixedSizeList>
  );
}

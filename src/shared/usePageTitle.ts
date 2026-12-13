import { useEffect } from 'react';

const SHOP_NAME = 'Полка';

export function usePageTitle(title: string): void {
  useEffect(() => {
    document.title = title === '' ? SHOP_NAME : `${title} — ${SHOP_NAME}`;
  }, [title]);
}

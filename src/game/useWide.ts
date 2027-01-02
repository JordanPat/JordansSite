import { useEffect, useState } from 'react';

// Bootstrap's `lg` breakpoint: where the analytics pane has room beside the table.
const QUERY = '(min-width: 992px)';

export function useWide(): boolean {
  const [wide, setWide] = useState(() => window.matchMedia?.(QUERY).matches ?? false);

  useEffect(() => {
    const media = window.matchMedia?.(QUERY);
    if (!media) return;
    const update = () => setWide(media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);

  return wide;
}

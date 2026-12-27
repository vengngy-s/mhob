import { useEffect } from 'react';

export function useTitle(title: string | null) {
  useEffect(() => { document.title = title ? `${title} | Mhob` : 'Mhob ម្ហូប'; }, [title]);
}

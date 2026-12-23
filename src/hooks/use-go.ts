import { router, useFocusEffect, type Href } from 'expo-router';
import { useCallback, useRef } from 'react';

/** Öffnet eine Seite genau einmal, auch wenn man schnell doppelt tippt. */
export function useGo() {
  const gone = useRef(false);
  useFocusEffect(useCallback(() => { gone.current = false; }, []));
  return useCallback((href: Href) => {
    if (gone.current) return;
    gone.current = true;
    router.push(href);
  }, []);
}

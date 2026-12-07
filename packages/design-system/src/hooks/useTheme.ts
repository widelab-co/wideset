import { useCallback, useSyncExternalStore } from 'react';

// Keep: the server snapshot holds until hydration, so an already dark page does not mismatch.
const isDark = () => document.documentElement.classList.contains('dark');
const isDarkOnServer = () => false;

const subscribe = (onChange: () => void) => {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  return () => observer.disconnect();
};

export function useTheme() {
  const isDarkTheme = useSyncExternalStore(subscribe, isDark, isDarkOnServer);

  const setDarkTheme = useCallback(() => {
    document.documentElement.classList.add('dark');
  }, []);

  const setLightTheme = useCallback(() => {
    document.documentElement.classList.remove('dark');
  }, []);

  const toggleTheme = useCallback(() => {
    document.documentElement.classList.toggle('dark');
  }, []);

  return { toggleTheme, setDarkTheme, setLightTheme, isDarkTheme };
}

/**
 * The app always uses light chrome regardless of system appearance
 * (see constants/theme.ts and app.json userInterfaceStyle).
 */
export function useColorScheme(): 'light' | null {
  return 'light';
}

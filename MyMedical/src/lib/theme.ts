import { useColorScheme } from 'react-native';

// Mirrors --foreground / --muted-foreground / --primary-foreground in src/global.css,
// for props like Ionicons' `color` that can't take a className
const colors = {
  light: { foreground: 'rgb(10 10 10)', mutedForeground: 'rgb(115 115 115)', primaryForeground: 'rgb(250 250 250)' },
  dark: { foreground: 'rgb(250 250 250)', mutedForeground: 'rgb(161 161 161)', primaryForeground: 'rgb(23 23 23)' },
};

export function useThemeColors() {
  return colors[useColorScheme() === 'light' ? 'light' : 'dark'];
}

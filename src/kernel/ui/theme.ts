export type Theme = {
  background: string;
  surface: string;
  text: string;
  muted: string;
  accent: string;
  onAccent: string;
  border: string;
  danger: string;
};

const night: Theme = {
  background: "#070B18",
  surface: "#141A2B",
  text: "#F4F0E6",
  muted: "#B7C0D4",
  accent: "#C9B48A",
  onAccent: "#F7F4EE",
  border: "#3A4460",
  danger: "#FF5C5C",
};

export function useTheme(): Theme {
  return night;
}

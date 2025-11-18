const COLORS = [
  '#BD005B',
  '#AA00BD',
  '#007EBD',
  '#D69D00',
  '#7500BD',
  '#BD4200',
  '#009560',
  '#485565',
  '#0032BD',
  '#535300',
] as const;
const DEFAULT_COLOR = COLORS[0];

const globalDmtStatusColorMap = new Map<string, string>();

const getSafeColor = (index: number): string => {
  // Handle negative numbers and ensure we're within bounds
  const safeIndex = ((index % COLORS.length) + COLORS.length) % COLORS.length;
  return COLORS[safeIndex] ?? DEFAULT_COLOR;
};

const getNewRandomColor = (): string => {
  const mapSize = globalDmtStatusColorMap.size;
  return getSafeColor(mapSize);
};

export const getDmtStatusColor = (name: string) => {
  if (!name) {
    return { color: DEFAULT_COLOR };
  }
  const initials = name?.trim().toLowerCase();
  const cached = globalDmtStatusColorMap.get(initials);

  if (cached) {
    return { color: cached };
  }

  const newColor = getNewRandomColor();
  globalDmtStatusColorMap.set(initials, newColor);
  return { color: newColor };
};

// Optional: Clear cache if needed
export const clearDmtStatusColorCache = (): void => {
  globalDmtStatusColorMap.clear();
};

const COLORS = [
  '#BD005B',
  '#AA00BD',
  '#007EBD',
  '#D69D00',
  '#7500BD',
  '#BD4200',
  '#009D49',
  '#485565',
  '#0032BD',
  '#535300',
] as const;
const DEFAULT_COLOR = COLORS[0];
const DEFAULT_INITIAL = 'A';

const globalInitialColorMap = new Map<string, string>();

export const getNameInitials = (name: string): string => {
  if (!name?.trim()) {
    return DEFAULT_INITIAL;
  }

  const words = name
    .trim()
    .split(/\s+/)
    .filter(word => word.length > 0);

  const getFirstValidLetter = (word: string): string => {
    const match = word.match(/[A-Za-z\u00C0-\u024F]/); // Matches letters including accented ones
    return match ? match[0].toLocaleUpperCase() : DEFAULT_INITIAL;
  };

  let initials = '';

  if (words[0]) {
    const firstLetter = getFirstValidLetter(words[0]);
    if (firstLetter) {
      initials += firstLetter;
    }
  }

  if (words.length > 1) {
    const lastLetter = getFirstValidLetter(words[words.length - 1] as string);
    if (lastLetter) {
      initials += lastLetter;
    }
  }

  if (!initials) {
    for (const word of words) {
      const letter = getFirstValidLetter(word);
      if (letter) {
        initials = letter;
        break;
      }
    }
  }

  return initials ?? DEFAULT_INITIAL;
};

const getSafeColor = (index: number): string => {
  // Handle negative numbers and ensure we're within bounds
  const safeIndex = ((index % COLORS.length) + COLORS.length) % COLORS.length;
  return COLORS[safeIndex] ?? DEFAULT_COLOR;
};

const getNewRandomColor = (): string => {
  const mapSize = globalInitialColorMap.size;
  return getSafeColor(mapSize);
};

export const getNameColorSync = (name: string) => {
  const initials = getNameInitials(name);
  const cached = globalInitialColorMap.get(initials);

  if (cached) {
    return { initials, color: cached };
  }

  const newColor = getNewRandomColor();
  globalInitialColorMap.set(initials, newColor);
  return { initials, color: newColor };
};

// Optional: Clear cache if needed
export const clearNameColorCache = (): void => {
  globalInitialColorMap.clear();
};

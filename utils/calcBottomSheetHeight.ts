export const calcBottomSheetHeight = (
  screenHeight: number = 100,
  spareHeight: number = 0,
  itemHeight: number = 0,
  totalItems: number = 0
) => {
  const totalHeight = (screenHeight / 100) * 80;

  const heightNeeded = Math.max(totalItems, 3) * itemHeight + spareHeight;

  if (heightNeeded > totalHeight) {
    return ['85%'];
  }

  return [heightNeeded];
};

import { FilterIconSvg } from 'assets/icons';
import useChairmanTaskStatuses from 'hooks/useChairmanTaskStatuses';
import { Dispatch, FC, SetStateAction, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { I18nManager, LayoutChangeEvent, View } from 'react-native';
import { Dialog, Stack, XStack, YStack } from 'tamagui';
import IconButton from 'ui/general/IconButton';
import Typography from 'ui/typography';

interface IPropsType {
  selectedStatus?: string;
  setSelectedStatus: Dispatch<SetStateAction<string>>;
}

interface MenuPosition {
  top: number;
  left: number;
  width: number;
  height: number;
}

const ChairmanTaskFilters: FC<IPropsType> = ({
  selectedStatus,
  setSelectedStatus,
}) => {
  const [t] = useTranslation();
  const triggerRef = useRef<View>(null);
  const { statusList } = useChairmanTaskStatuses();

  const [open, setOpen] = useState(false);
  const [contentWidth, setContentWidth] = useState<number>(116);
  const [menuPosition, setMenuPosition] = useState<MenuPosition>({
    top: 0,
    left: 0,
    width: 0,
    height: 0,
  });

  const updateMenuPosition = () => {
    if (triggerRef.current) {
      triggerRef.current.measureInWindow(
        (x = 0, y = 0, width = 40, height = 40) => {
          setMenuPosition({
            top: y + height / 2,
            left: I18nManager.isRTL ? x + (width + 10) : x - (contentWidth + 7),
            width,
            height,
          });
        }
      );
    }
  };

  const toggleMenu = () => {
    if (!open) {
      updateMenuPosition();
    }
    setOpen(!open);
  };

  return (
    <>
      <Stack
        ref={triggerRef}
        onLayout={({ nativeEvent }) => {
          const { x = 0, y = 0, width = 40, height = 40 } = nativeEvent.layout;
          setMenuPosition({
            top: y + height / 2,
            left: I18nManager.isRTL ? x + (width + 10) : x - (contentWidth + 7),
            width,
            height,
          });
        }}
      >
        <IconButton
          bg={open || !!selectedStatus ? '$primary' : 'white'}
          icon={() => (
            <FilterIconSvg
              color={open || !!selectedStatus ? '#fff' : '#28303F'}
            />
          )}
          onPress={toggleMenu}
        />
      </Stack>
      <Dialog open={open}>
        <Dialog.Portal zi='$4'>
          <Dialog.Content
            unstyled
            w='100%'
            h='100%'
            p='$0'
            m='$0'
            px='$24'
            pos='relative'
            bg='rgba(0,0,0,0.5)'
            onPress={() => setOpen(false)}
          >
            <YStack
              onLayout={(event: LayoutChangeEvent) => {
                const { width } = event.nativeEvent.layout;
                setContentWidth(width);
              }}
              minWidth='$116'
              bg='#fff'
              bw='$1'
              boc='#EAEAEA'
              br='$2'
              zi='$5'
              pos='absolute'
              style={{
                top: menuPosition.top,
                left: I18nManager.isRTL ? undefined : menuPosition.left,
                right: I18nManager.isRTL ? menuPosition.left : undefined,
                width: menuPosition.width,
              }}
            >
              {[{ value: '', label: t('task.all') }, ...statusList].map(
                (val, idx) => (
                  <XStack
                    key={val.value}
                    onPress={() => {
                      if (val.value === selectedStatus) {
                        setSelectedStatus('');
                      } else {
                        setSelectedStatus(val.value);
                      }
                      setOpen(false);
                    }}
                    f={1}
                    px='$14'
                    py='$11'
                    bbw={idx < 1 ? '$0' : '$1'}
                    bbc={idx < 1 ? 'transparent' : '#EAEAEA'}
                    bg={
                      val.value === selectedStatus ? '#B6D2D2' : 'transparent'
                    }
                  >
                    <Typography size='$14'>{val.label}</Typography>
                  </XStack>
                )
              )}
            </YStack>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog>
    </>
  );
};

export default ChairmanTaskFilters;

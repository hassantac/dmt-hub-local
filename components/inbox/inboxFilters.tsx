import { FilterIconSvg } from 'assets/icons';
import { Dispatch, FC, SetStateAction, useRef, useState } from 'react';
import { I18nManager, LayoutChangeEvent, View } from 'react-native';
import { Dialog, Stack, XStack, YStack } from 'tamagui';
import { ITAFilterType } from 'types & schemas/inbox/inbox.types';
import IconButton from 'ui/general/IconButton';
import Typography from 'ui/typography';
import i18n from 'utils/i18n';

interface IPropsType {
  filtersList: ITAFilterType[];
  selectedStatus: string;
  setSelectedStatus: Dispatch<SetStateAction<string>>;
}

interface MenuPosition {
  top: number;
  left: number;
  width: number;
  height: number;
}

const InboxFilter: FC<IPropsType> = ({
  selectedStatus,
  setSelectedStatus,
  filtersList = [],
}) => {
  const triggerRef = useRef<View>(null);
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
          disabled={!filtersList?.length}
          bg={open ? '$primary' : '$gray/100'}
          icon={() => <FilterIconSvg color={open ? '#fff' : '#28303F'} />}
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
              minWidth='$141'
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
              {filtersList.map((val, idx) => {
                const value = val.value ?? '';
                return (
                  <XStack
                    key={val.labelEn}
                    onPress={() => {
                      if (value === selectedStatus) {
                        setSelectedStatus('');
                      } else {
                        setSelectedStatus(value);
                      }
                      setOpen(false);
                    }}
                    f={1}
                    px='$14'
                    py='$11'
                    bbw={idx < filtersList?.length ? '$1' : '$0'}
                    bbc={idx < filtersList?.length ? '#EAEAEA' : 'transparent'}
                    bg={value === selectedStatus ? '#B6D2D2' : 'transparent'}
                  >
                    <Typography size='$14'>
                      {i18n.language === 'ar' ? val.labelAr : val.labelEn}
                    </Typography>
                  </XStack>
                );
              })}
            </YStack>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog>
    </>
  );
};

export default InboxFilter;

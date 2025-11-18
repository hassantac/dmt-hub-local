import { useMutation, useQueryClient } from '@tanstack/react-query';
import { MenuIconSvg } from 'assets/icons';
import axios from 'axios';
import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { I18nManager, LayoutChangeEvent, View } from 'react-native';
import { Dialog, Stack, XStack, YStack } from 'tamagui';
import IconButton from 'ui/general/IconButton';
import DefaultSpinner from 'ui/spinner/DefaultSpinner';
import Typography from 'ui/typography';

interface MenuPosition {
  top: number;
  left: number;
  width: number;
  height: number;
}

const NotificationMenu = () => {
  const [t] = useTranslation();
  const queryClient = useQueryClient();
  const triggerRef = useRef<View>(null);

  const [open, setOpen] = useState(false);
  const [contentWidth, setContentWidth] = useState<number>(170);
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

  const { mutate, isPending } = useMutation({
    mutationFn: async () => axios.post('/v1/notification/inApp/markAllAsRead'),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['notification/inApp/list'],
      });
      queryClient.invalidateQueries({
        queryKey: ['notification/inApp/unReadCount'],
      });
      setOpen(false);
    },
  });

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
          bg={open ? '$primary' : '#F7F7F7'}
          icon={() => <MenuIconSvg color={open ? '#fff' : '#28303F'} />}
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
              minWidth='$170'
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
              onPress={() => mutate()}
            >
              <XStack f={1} px='$14' py='$11' gap='$10'>
                {isPending && <DefaultSpinner size={18} />}
                <Typography size='$14'>{t('common.markAllRead')}</Typography>
              </XStack>
            </YStack>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog>
    </>
  );
};

export default NotificationMenu;

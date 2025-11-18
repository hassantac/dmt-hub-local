import { useMutation } from '@tanstack/react-query';
import axios from 'axios';
import { gptUrl } from 'config';
import { useState, useEffect, useCallback, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import {
  AxiosApiResponse,
  AxiosErrorResponse,
} from 'types & schemas/common.types';
import i18n from 'utils/i18n';

interface IPropsType {
  extendedUrl: string;
}

interface WebSocketMessage {
  done?: boolean;
  content?:
    | string
    | {
        serviceId: string;
        requestDetails: Array<{ key: string; value: string }>;
      };
  user_id?: number | string;
}

const useGptWebSocket = ({ extendedUrl }: IPropsType) => {
  const { t } = useTranslation();

  const requestStarted = useRef<boolean>(false);
  const url = `${gptUrl}${extendedUrl}`;
  const [socket, setSocket] = useState<WebSocket | null>(null);
  const [isConnected, setIsConnected] = useState<boolean>(false);
  const [message, setMessage] = useState<string>('');
  const [requestMessage, setRequestMessage] = useState<string>('');
  const [isDone, setIsDone] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const reconnectTimeout = useRef<NodeJS.Timeout | null>(null);

  const { mutateAsync: addRequest, isPending } = useMutation({
    mutationKey: ['dmthub/service/submitRequest'],
    mutationFn: (body: any) =>
      axios.post(`/v1/dmthub/service/submitRequest`, body, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }),
    onSuccess: (res: AxiosApiResponse<string>) => {
      if (res.data.status) {
        setRequestMessage(`${t('hive.successMessage')} ${res?.data?.result}`);
      } else if (!!res?.data?.error) {
        setRequestMessage(
          i18n.language === 'ar'
            ? res?.data?.error?.message_Ar
            : res?.data?.error?.message_En
        );
      }
    },
    onError: (err: AxiosErrorResponse) => {
      if (!!err?.response?.data?.error) {
        setRequestMessage(
          i18n.language === 'ar'
            ? err?.response?.data?.error?.message_Ar
            : err?.response?.data?.error?.message_En
        );
      }
    },
    onSettled: () => {
      setTimeout(() => {
        setRequestMessage('');
      }, 1000);
    },
  });

  const connectWebSocket = useCallback(() => {
    try {
      const ws = new WebSocket(url);

      ws.onopen = () => {
        console.log('WebSocket Connected');
        setIsConnected(true);
        setIsLoading(false);
      };

      ws.onmessage = (event: WebSocketMessageEvent) => {
        try {
          const data: WebSocketMessage = JSON.parse(event.data);
          if (data.done) {
            setIsDone(true);
            setIsLoading(false);
          } else if (data?.user_id === 'begin_service_call') {
            requestStarted.current = true;
          } else if (data?.user_id === 'end_service_call') {
            requestStarted.current = false;
          } else if (
            requestStarted?.current &&
            typeof data?.content === 'object'
          ) {
            const formData = new FormData();
            formData?.append('data', JSON.stringify(data) as any);
            addRequest(formData);
          } else if (
            data.content &&
            typeof data.content === 'string' &&
            data.content.trim() !== '' &&
            data.content !== '?'
          ) {
            setMessage(prevMessage => prevMessage + data.content);
          }
        } catch (error) {
          console.error('Error parsing WebSocket message:', error);
        }
      };

      ws.onclose = () => {
        console.log('WebSocket Disconnected');
        setIsConnected(false);
        setIsLoading(false);
        reconnectWithDelay();
      };

      ws.onerror = (error: Event) => {
        console.error('WebSocket Error:', error);
        setIsLoading(false);
        reconnectWithDelay();
      };

      setSocket(ws);
    } catch (error) {
      console.error('Failed to connect WebSocket:', error);
      reconnectWithDelay();
    }
  }, [url]);

  const reconnectWithDelay = () => {
    if (reconnectTimeout.current) clearTimeout(reconnectTimeout.current);
    reconnectTimeout.current = setTimeout(() => {
      if (!isConnected) connectWebSocket();
    }, 3000);
  };

  useEffect(() => {
    connectWebSocket();

    return () => {
      if (socket) socket.close();
      setIsConnected(false);
      setIsLoading(false);
      console.log('WebSocket Disconnected');
    };
  }, [connectWebSocket]);

  const sendMessage = useCallback(
    (message: string) => {
      if (socket && isConnected) {
        try {
          socket.send(message);
          setIsLoading(true);
        } catch (error) {
          console.error('Failed to send message:', error);
        }
      }
    },
    [socket, isConnected]
  );

  const clearPrevState = () => {
    setMessage('');
    setRequestMessage('');
    setIsDone(false);
    setIsLoading(false);
  };

  return {
    isConnected,
    message,
    requestMessage,
    isDone,
    isLoading: isLoading,
    serviceLoading: isPending,
    sendMessage,
    clearPrevState,
    reconnectGpt: reconnectWithDelay,
  };
};

export default useGptWebSocket;

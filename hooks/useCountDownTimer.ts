import { useState, useEffect, useRef } from 'react';

interface UseTimerResult {
  minutesPassed: number | null;
  timeRemaining: string;
  noStartTime: boolean;
  tenMinutesPassed: boolean;
  twentyMinutesPassed: boolean;
}

interface IParamsType {
  startTime: string | null;
}

const useCountDownTimer = ({ startTime }: IParamsType): UseTimerResult => {
  const [minutesPassed, setMinutesPassed] = useState<number | null>(null);
  const [timeRemaining, setTimeRemaining] = useState<string>('00:00');
  const [tenMinutesPassed, setTenMinutesPassed] = useState<boolean>(false);
  const [twentyMinutesPassed, setTwentyMinutesPassed] =
    useState<boolean>(false);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (!startTime) {
      clearInterval(intervalRef.current!);
      setMinutesPassed(null);
      setTimeRemaining('00:00');
      setTenMinutesPassed(false);
      setTwentyMinutesPassed(false);
      return;
    }

    const calculateTime = () => {
      const now = new Date();
      const [hours, minutes, seconds = 0] = startTime.split(':').map(Number);
      const start = new Date(
        now.getFullYear(),
        now.getMonth(),
        now.getDate(),
        hours,
        minutes,
        seconds
      );

      if (start > now) {
        start.setDate(start.getDate() - 1);
      }

      const diffMs = now.getTime() - start.getTime();
      const diffMinutes = Math.floor(diffMs / 60000);

      setMinutesPassed(diffMinutes);
      setTenMinutesPassed(diffMinutes >= 10);
      setTwentyMinutesPassed(diffMinutes >= 20);

      const totalDurationMs = 20 * 60 * 1000;

      if (diffMs >= totalDurationMs) {
        clearInterval(intervalRef.current!);
        intervalRef.current = null;
        setTimeRemaining('00:00');
      } else {
        const remainingMs = totalDurationMs - diffMs; // 20 minutes in milliseconds
        const remainingMinutes = Math.floor(remainingMs / 60000);
        const remainingSeconds = Math.floor((remainingMs % 60000) / 1000);
        setTimeRemaining(
          `${remainingMinutes.toString().padStart(2, '0')}:${remainingSeconds
            .toString()
            .padStart(2, '0')}`
        );
      }
    };

    calculateTime();

    if (!intervalRef.current) {
      intervalRef.current = setInterval(calculateTime, 1000);
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [startTime]);

  return {
    minutesPassed,
    timeRemaining,
    noStartTime: !startTime,
    tenMinutesPassed,
    twentyMinutesPassed,
  };
};

export default useCountDownTimer;

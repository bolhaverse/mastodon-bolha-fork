import { useEffect, useState } from 'react';
import type { FC } from 'react';

import { defineMessages, useIntl } from 'react-intl';

// Exact post time (bolha): shown above the relative time in the status header.
// "today 02:03", "yesterday 21:30", "Mon 3 Nov 14:12" (up to 6 days),
// "3 Nov 14:12" (same year) or "12 Aug 2025 09:40", in the browser's time zone.
const messages = defineMessages({
  today: { id: 'status.exact_time.today', defaultMessage: 'today {time}' },
  yesterday: {
    id: 'status.exact_time.yesterday',
    defaultMessage: 'yesterday {time}',
  },
});

const DAY = 86_400_000;
const REFRESH = 5 * 60_000;

const startOfDay = (date: Date) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();

// pt-BR abbreviations come with a trailing dot ("seg.", "nov.").
const stripDot = (value: string) => value.replace(/\.$/, '');

export const StatusExactTime: FC<{ timestamp: string }> = ({ timestamp }) => {
  const intl = useIntl();
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const interval = window.setInterval(() => {
      setNow(Date.now());
    }, REFRESH);

    return () => {
      clearInterval(interval);
    };
  }, []);

  const date = new Date(timestamp);
  const today = new Date(now);
  const time = intl.formatTime(date, { hour: '2-digit', minute: '2-digit' });
  const days = Math.round((startOfDay(today) - startOfDay(date)) / DAY);

  let label: string;

  if (days <= 0) {
    label = intl.formatMessage(messages.today, { time });
  } else if (days === 1) {
    label = intl.formatMessage(messages.yesterday, { time });
  } else {
    const day = intl.formatDate(date, { day: 'numeric' });
    const month = stripDot(intl.formatDate(date, { month: 'short' }));

    if (days < 7) {
      const weekday = stripDot(intl.formatDate(date, { weekday: 'short' }));
      label = `${weekday} ${day} ${month} ${time}`;
    } else if (date.getFullYear() === today.getFullYear()) {
      label = `${day} ${month} ${time}`;
    } else {
      label = `${day} ${month} ${date.getFullYear()} ${time}`;
    }
  }

  const full = intl.formatDate(date, {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <span className='status__exact-time' title={full}>
      {label}
    </span>
  );
};

import type React from 'react';
import { useEffect, useState } from 'react';

import { defineMessages, FormattedMessage, useIntl } from 'react-intl';

import classNames from 'classnames';

import { GlobeXIcon, HourglassIcon, LockIcon } from '@phosphor-icons/react';

import type { AccountStatusShape } from '@/mastodon/models/status';

import { VisibilityIcon } from '../visibility_icon';

import classes from './bolha_marks.module.scss';

// What the bolha fork adds to a post: labels for local-only and self-destructing posts, the time
// left, the exact time and a coloured visibility icon. The global class names are for themes.

const MINUTE = 60_000;
const DAY = 86_400_000;

function useNow(refresh: number) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const interval = window.setInterval(() => {
      setNow(Date.now());
    }, refresh);

    return () => {
      clearInterval(interval);
    };
  }, [refresh]);

  return now;
}

export const StatusMarks: React.FC<{
  status: Pick<
    AccountStatusShape,
    'local_only' | 'expires_at' | 'visibility'
  >;
}> = ({ status }) => {
  const followersOnly = status.visibility === 'private';

  if (!status.local_only && !status.expires_at && !followersOnly) {
    return null;
  }

  return (
    <div className={classes.marks}>
      {followersOnly && (
        <span
          className={classNames(
            'status__mark--followers',
            classes.mark,
            classes.followersOnly,
          )}
        >
          <LockIcon aria-hidden />
          <FormattedMessage
            id='status.followers_only_indicator'
            defaultMessage='Followers only'
          />
        </span>
      )}
      {status.local_only && (
        <span
          className={classNames(
            'status__mark--local-only',
            classes.mark,
            classes.localOnly,
          )}
        >
          <GlobeXIcon aria-hidden />
          <FormattedMessage
            id='status.local_only_indicator'
            defaultMessage='Local-only'
          />
        </span>
      )}
      {status.expires_at && (
        <span
          className={classNames(
            'status__mark--expiring',
            classes.mark,
            classes.expiring,
          )}
        >
          <HourglassIcon aria-hidden />
          <FormattedMessage
            id='status.expiring_indicator'
            defaultMessage='Self-destructing'
          />
        </span>
      )}
    </div>
  );
};

const messages = defineMessages({
  expires: {
    id: 'status.expires',
    defaultMessage: 'Deletes itself on {date}',
  },
  hours: { id: 'status.expires.hours', defaultMessage: '{number}h' },
  minutes: { id: 'status.expires.minutes', defaultMessage: '{number}m' },
  today: { id: 'status.exact_time.today', defaultMessage: 'today {time}' },
  yesterday: {
    id: 'status.exact_time.yesterday',
    defaultMessage: 'yesterday {time}',
  },
});

export const StatusExpiresAt: React.FC<{
  expiresAt: string;
  long?: boolean;
}> = ({ expiresAt, long }) => {
  const intl = useIntl();
  const now = useNow(MINUTE);

  const full = intl.formatMessage(messages.expires, {
    date: intl.formatDate(expiresAt, {
      year: 'numeric',
      month: 'short',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    }),
  });

  const remaining = Math.max(new Date(expiresAt).getTime() - now, 0);
  const minutes = Math.ceil(remaining / MINUTE);
  const label =
    minutes > 90
      ? intl.formatMessage(messages.hours, { number: Math.round(minutes / 60) })
      : intl.formatMessage(messages.minutes, { number: minutes });

  return (
    <span
      className={classNames(
        'status__expires-at',
        classes.mark,
        classes.expiring,
      )}
      title={long ? undefined : full}
    >
      <HourglassIcon aria-hidden />
      {long ? full : label}
    </span>
  );
};

const startOfDay = (date: Date) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();

// pt-BR abbreviations come with a trailing dot ("seg.", "nov.").
const stripDot = (value: string) => value.replace(/\.$/, '');

// "today 02:03", "yesterday 21:30", "Mon 3 Nov 14:12" (up to 6 days), "3 Nov 14:12" (same year)
// or "12 Aug 2025 09:40", in the browser's time zone.
export const StatusExactTime: React.FC<{ timestamp: string }> = ({
  timestamp,
}) => {
  const intl = useIntl();
  const now = useNow(5 * MINUTE);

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

  return (
    <span
      className={classNames('status__exact-time', classes.exactTime)}
      title={intl.formatDate(date, {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })}
    >
      {label}
    </span>
  );
};

export const StatusVisibilityMark: React.FC<{
  visibility: AccountStatusShape['visibility'];
}> = ({ visibility }) => (
  <span
    className={classNames('status__visibility-icon', classes.visibility)}
    data-visibility={visibility}
  >
    <VisibilityIcon visibility={visibility} />
  </span>
);

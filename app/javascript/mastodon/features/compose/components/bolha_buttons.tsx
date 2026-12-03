import type React from 'react';
import { useCallback } from 'react';

import { FormattedMessage } from 'react-intl';

import classNames from 'classnames';

import {
  GlobeIcon,
  GlobeXIcon,
  HourglassIcon,
  MarkdownLogoIcon,
} from '@phosphor-icons/react';

import {
  changeComposeContentType,
  changeComposeExpiration,
  changeComposeLocalOnly,
} from '@/mastodon/actions/compose';
import { Button, IconButton } from '@/mastodon/components/button';
import {
  Menu,
  MenuItemCheckbox,
  MenuItemGroup,
  MenuItemRadio,
  MenuList,
  MenuTrigger,
} from '@/mastodon/components/menu';
import { useAppDispatch, useAppSelector } from '@/mastodon/store';

import classes from './bolha_buttons.module.scss';
import {
  selectComposeExpiresIn,
  selectComposeIsMarkdown,
  selectComposeLocalOnly,
} from './selectors';

// Composer controls of the bolha fork: self-destructing posts, local-only posts and markdown.

// In seconds, like the API (utils/time is in milliseconds).
const MINUTE = 60;
const HOUR = 60 * MINUTE;

// Must match Status::ALLOWED_EXPIRATIONS on the server.
export const DURATIONS = [
  15 * MINUTE,
  30 * MINUTE,
  ...[1, 2, 4, 6, 12, 24].map((hours) => hours * HOUR),
];

const ExpirationDuration: React.FC<{ seconds: number }> = ({ seconds }) =>
  seconds < HOUR ? (
    <FormattedMessage
      id='compose_form.expiration.minutes'
      defaultMessage='Delete in {number, plural, one {# minute} other {# minutes}}'
      values={{ number: seconds / MINUTE }}
    />
  ) : (
    <FormattedMessage
      id='compose_form.expiration.hours'
      defaultMessage='Delete in {number, plural, one {# hour} other {# hours}}'
      values={{ number: seconds / HOUR }}
    />
  );

const ShortDuration: React.FC<{ seconds: number }> = ({ seconds }) =>
  seconds < HOUR ? (
    <FormattedMessage
      id='status.expires.minutes'
      defaultMessage='{number}m'
      values={{ number: seconds / MINUTE }}
    />
  ) : (
    <FormattedMessage
      id='status.expires.hours'
      defaultMessage='{number}h'
      values={{ number: seconds / HOUR }}
    />
  );

// `labeled` shows the text next to the icon (the ask-visibility window); the footer uses the icon.
export const ExpirationButton: React.FC<{
  disabled?: boolean;
  labeled?: boolean;
}> = ({ disabled, labeled }) => {
  const dispatch = useAppDispatch();
  const expiresIn = useAppSelector(selectComposeExpiresIn);

  const handleChange = useCallback(
    ({ value }: { value: string }) => {
      dispatch(changeComposeExpiration(value ? Number(value) : null));
    },
    [dispatch],
  );

  return (
    <Menu>
      {expiresIn === null && labeled ? (
        <MenuTrigger
          as={Button}
          leadingIcon={HourglassIcon}
          size='sm'
          variant='tonal'
          color='neutral'
          disabled={disabled}
        >
          <FormattedMessage
            id='compose_form.expiration.title'
            defaultMessage='Self-destructing post'
          />
        </MenuTrigger>
      ) : expiresIn === null ? (
        <MenuTrigger
          as={IconButton}
          icon={HourglassIcon}
          size='sm'
          disabled={disabled}
        >
          <FormattedMessage
            id='compose_form.expiration.title'
            defaultMessage='Self-destructing post'
          />
        </MenuTrigger>
      ) : (
        <MenuTrigger
          as={Button}
          leadingIcon={HourglassIcon}
          size='sm'
          disabled={disabled}
          className={classNames(classes.active, classes.expiring)}
        >
          {labeled ? (
            <ExpirationDuration seconds={expiresIn} />
          ) : (
            <>
              <span aria-hidden>
                <ShortDuration seconds={expiresIn} />
              </span>
              <span className='sr-only'>
                <ExpirationDuration seconds={expiresIn} />
              </span>
            </>
          )}
        </MenuTrigger>
      )}

      <MenuList maxWidth={280} placement='top-start' strategy='fixed'>
        <MenuItemGroup
          label={
            <FormattedMessage
              id='compose_form.expiration.title'
              defaultMessage='Self-destructing post'
            />
          }
        >
          <MenuItemRadio
            name='expiration'
            value=''
            checked={expiresIn === null}
            onChange={handleChange}
          >
            <FormattedMessage
              id='compose_form.expiration.never'
              defaultMessage='Does not expire'
            />
          </MenuItemRadio>
          {DURATIONS.map((seconds) => (
            <MenuItemRadio
              key={seconds}
              name='expiration'
              value={seconds.toString()}
              checked={expiresIn === seconds}
              onChange={handleChange}
            >
              <ExpirationDuration seconds={seconds} />
            </MenuItemRadio>
          ))}
        </MenuItemGroup>
      </MenuList>
    </Menu>
  );
};

export const LocalOnlyButton: React.FC<{ disabled?: boolean }> = ({
  disabled,
}) => {
  const dispatch = useAppDispatch();
  const { localOnly, locked } = useAppSelector(selectComposeLocalOnly);

  const handleClick = useCallback(() => {
    dispatch(changeComposeLocalOnly(!localOnly));
  }, [dispatch, localOnly]);

  let title = (
    <FormattedMessage
      id='compose_form.local_only.off'
      defaultMessage='Federated: reaches other servers. Click to keep it local'
    />
  );
  if (locked) {
    title = (
      <FormattedMessage
        id='compose_form.local_only.locked'
        defaultMessage='Local-only: replies to a local-only post stay local'
      />
    );
  } else if (localOnly) {
    title = (
      <FormattedMessage
        id='compose_form.local_only.on'
        defaultMessage='Local-only: stays on this server. Click to federate'
      />
    );
  }

  return (
    <IconButton
      size='sm'
      icon={localOnly ? GlobeXIcon : GlobeIcon}
      disabled={disabled}
      aria-disabled={locked}
      aria-pressed={localOnly}
      noActiveHighlight
      className={
        localOnly ? classNames(classes.active, classes.localOnly) : undefined
      }
      onClick={handleClick}
    >
      {title}
    </IconButton>
  );
};

// Local-only switch with its label, for the ask-visibility window.
export const LocalOnlyToggle: React.FC = () => {
  const dispatch = useAppDispatch();
  const { localOnly, locked } = useAppSelector(selectComposeLocalOnly);

  const handleClick = useCallback(() => {
    if (!locked) dispatch(changeComposeLocalOnly(!localOnly));
  }, [dispatch, localOnly, locked]);

  return (
    <Button
      size='sm'
      variant='tonal'
      color='neutral'
      leadingIcon={localOnly ? GlobeXIcon : GlobeIcon}
      aria-pressed={localOnly}
      aria-disabled={locked}
      noActiveHighlight
      className={
        localOnly ? classNames(classes.active, classes.localOnly) : undefined
      }
      onClick={handleClick}
    >
      <FormattedMessage
        id='ask_visibility.local_only'
        defaultMessage='Stays on this server'
      />
    </Button>
  );
};

export const MarkdownMenuItem: React.FC = () => {
  const dispatch = useAppDispatch();
  const isMarkdown = useAppSelector(selectComposeIsMarkdown);

  const handleChange = useCallback(
    ({ checked }: { checked: boolean }) => {
      dispatch(
        changeComposeContentType(checked ? 'text/markdown' : 'text/plain'),
      );
    },
    [dispatch],
  );

  return (
    <MenuItemCheckbox
      value='markdown'
      checked={isMarkdown}
      onChange={handleChange}
      keepMenuOpenOnClick
    >
      <FormattedMessage
        id='compose_form.markdown.on'
        defaultMessage='Write in Markdown'
      />
    </MenuItemCheckbox>
  );
};

// Markdown on/off in the footer, next to the other bolha buttons (also in the settings menu).
export const MarkdownButton: React.FC = () => {
  const dispatch = useAppDispatch();
  const isMarkdown = useAppSelector(selectComposeIsMarkdown);

  const handleClick = useCallback(() => {
    dispatch(
      changeComposeContentType(isMarkdown ? 'text/plain' : 'text/markdown'),
    );
  }, [dispatch, isMarkdown]);

  return (
    <IconButton
      size='sm'
      icon={MarkdownLogoIcon}
      aria-pressed={isMarkdown}
      noActiveHighlight
      className={
        isMarkdown ? classNames(classes.active, classes.markdown) : undefined
      }
      onClick={handleClick}
    >
      {isMarkdown ? (
        <FormattedMessage
          id='compose_form.markdown.off'
          defaultMessage='Switch to plain text'
        />
      ) : (
        <FormattedMessage
          id='compose_form.markdown.on'
          defaultMessage='Write in Markdown'
        />
      )}
    </IconButton>
  );
};

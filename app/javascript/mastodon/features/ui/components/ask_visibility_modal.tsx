import { useCallback, useEffect, useRef } from 'react';
import type { FC } from 'react';

import { defineMessages, FormattedMessage, useIntl } from 'react-intl';

import classNames from 'classnames';

import {
  changeComposeVisibility,
  publishCompose,
} from '@/mastodon/actions/compose_typed';
import type { StatusVisibility } from '@/mastodon/api_types/statuses';
import { Icon } from '@/mastodon/components/icon';
import { IconButton } from '@/mastodon/components/icon_button';
import { NavigationFocusTarget } from '@/mastodon/components/navigation_focus_target';
import { LanguageDropdown } from '@/mastodon/features/compose/components/language_dropdown';
import { messages as privacyMessages } from '@/mastodon/features/compose/components/privacy_dropdown';
import { useAppDispatch, useAppSelector } from '@/mastodon/store';
import AlternateEmailIcon from '@/material-icons/400-24px/alternate_email.svg?react';
import CloseIcon from '@/material-icons/400-24px/close.svg?react';
import LockIcon from '@/material-icons/400-24px/lock.svg?react';
import PublicIcon from '@/material-icons/400-24px/public.svg?react';
import QuietTimeIcon from '@/material-icons/400-24px/quiet_time.svg?react';

import classes from './ask_visibility_modal.module.scss';
import type { BaseConfirmationModalProps } from './confirmation_modals/confirmation_modal';
import { selectDisablePublicVisibilities } from './visibility_modal';

const messages = defineMessages({
  close: { id: 'lightbox.close', defaultMessage: 'Close' },
});

const options = [
  {
    value: 'public',
    icon: 'globe',
    iconComponent: PublicIcon,
    title: privacyMessages.public_short,
    description: privacyMessages.public_long,
  },
  {
    value: 'unlisted',
    icon: 'unlock',
    iconComponent: QuietTimeIcon,
    title: privacyMessages.unlisted_short,
    description: privacyMessages.unlisted_long,
  },
  {
    value: 'private',
    icon: 'lock',
    iconComponent: LockIcon,
    title: privacyMessages.private_short,
    description: privacyMessages.private_long,
  },
  {
    value: 'direct',
    icon: 'at',
    iconComponent: AlternateEmailIcon,
    title: privacyMessages.direct_short,
    description: privacyMessages.direct_long,
  },
] as const;

// Choosing a card publishes right away, so nothing is focused at first: the same Enter that
// submitted the post must not choose for the author.
export const AskVisibilityModal: FC<
  BaseConfirmationModalProps & { redirectOnSuccess?: boolean }
> = ({ onClose, redirectOnSuccess }) => {
  const intl = useIntl();
  const dispatch = useAppDispatch();
  const listRef = useRef<HTMLDivElement>(null);

  const defaultPrivacy = useAppSelector(
    (state) => state.compose.get('default_privacy') as StatusVisibility,
  );
  const localOnly = useAppSelector(
    (state) => !!state.compose.get('local_only'),
  );
  const expires = useAppSelector((state) => !!state.compose.get('expires_in'));
  const isQuote = useAppSelector(
    (state) => !!state.compose.get('quoted_status_id'),
  );
  const disablePublic = useAppSelector((state) =>
    selectDisablePublicVisibilities(state),
  );

  const isDisabled = useCallback(
    (value: StatusVisibility) =>
      // a private mention can't carry a quote
      (isQuote && value === 'direct') ||
      (disablePublic && (value === 'public' || value === 'unlisted')),
    [isQuote, disablePublic],
  );

  const choose = useCallback(
    (value: StatusVisibility) => {
      onClose();
      dispatch(changeComposeVisibility(value));
      dispatch(
        publishCompose({
          redirectOnSuccess,
          skipAltText: true,
          skipVisibility: true,
        }),
      );
    },
    [dispatch, onClose, redirectOnSuccess],
  );

  const handleClick = useCallback(
    (e: React.MouseEvent<HTMLButtonElement>) => {
      const option = options.find(
        ({ value }) => value === e.currentTarget.value,
      );
      if (option) choose(option.value);
    },
    [choose],
  );

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        e.repeat ||
        e.ctrlKey ||
        e.metaKey ||
        e.altKey ||
        (e.target instanceof Element &&
          e.target.closest('input, textarea, [role=listbox]'))
      ) {
        return;
      }

      const option = options[Number(e.key) - 1];
      if (option) {
        if (isDisabled(option.value)) return;
        e.preventDefault();
        e.stopPropagation();
        choose(option.value);
      } else if (['ArrowRight', 'ArrowLeft'].includes(e.key)) {
        const cards = Array.from(
          listRef.current?.querySelectorAll<HTMLButtonElement>(
            'button:not(:disabled)',
          ) ?? [],
        );
        const current = cards.findIndex(
          (card) => card === document.activeElement,
        );
        const forward = e.key === 'ArrowRight';
        const next =
          current === -1
            ? forward
              ? 0
              : cards.length - 1
            : (current + (forward ? 1 : -1) + cards.length) % cards.length;
        e.preventDefault();
        e.stopPropagation();
        cards[next]?.focus();
      }
    };

    // capturing: the global hotkeys also use 1 to 9 and stop the event
    window.addEventListener('keydown', handleKeyDown, true);
    return () => {
      window.removeEventListener('keydown', handleKeyDown, true);
    };
  }, [choose, isDisabled]);

  return (
    <div
      className={classNames('modal-root__modal dialog-modal', classes.modal)}
    >
      <div className='dialog-modal__header'>
        <IconButton
          className='dialog-modal__header__close'
          title={intl.formatMessage(messages.close)}
          icon='times'
          iconComponent={CloseIcon}
          onClick={onClose}
        />
        <NavigationFocusTarget as='h1' className='dialog-modal__header__title'>
          <FormattedMessage
            id='ask_visibility.title'
            defaultMessage='Who can see this post?'
          />
        </NavigationFocusTarget>
      </div>

      <div className={classes.options} ref={listRef}>
        {options.map(
          ({ value, icon, iconComponent, title, description }, index) => (
            <button
              key={value}
              type='button'
              value={value}
              className={classes.option}
              disabled={isDisabled(value)}
              onClick={handleClick}
            >
              <Icon id={icon} icon={iconComponent} />
              <strong>{intl.formatMessage(title)}</strong>
              <span className={classes.description}>
                {intl.formatMessage(description)}
              </span>
              <span className={classes.optionFooter}>
                <kbd className={classes.key}>{index + 1}</kbd>
                {value === defaultPrivacy && (
                  <span className={classes.default}>
                    <FormattedMessage
                      id='ask_visibility.default'
                      defaultMessage='your default'
                    />
                  </span>
                )}
              </span>
            </button>
          ),
        )}
      </div>

      <div className={classes.footer}>
        <LanguageDropdown showGuess />
        {localOnly && (
          <span>
            <FormattedMessage
              id='ask_visibility.local_only'
              defaultMessage='Stays on this server'
            />
          </span>
        )}
        {expires && (
          <span>
            <FormattedMessage
              id='ask_visibility.expires'
              defaultMessage='Will be deleted automatically'
            />
          </span>
        )}
      </div>
    </div>
  );
};

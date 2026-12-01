import type React from 'react';
import { useCallback, useEffect, useRef } from 'react';

import { FormattedMessage } from 'react-intl';

import {
  ChatCircleDotsIcon,
  EyeSlashIcon,
  GlobeIcon,
  LockIcon,
} from '@phosphor-icons/react';

import { changeComposeLanguage } from '@/mastodon/actions/compose';
import { changeComposeVisibility } from '@/mastodon/actions/compose_typed';
import { saveSettings } from '@/mastodon/actions/settings';
import type { StatusVisibility } from '@/mastodon/api_types/statuses';
import { Button } from '@/mastodon/components/button';
import {
  ModalBody,
  ModalShell,
  ModalTitle,
} from '@/mastodon/components/modal_shell/redesign';
import { submitComposer } from '@/mastodon/reducers/slices/composer';
import {
  createAppSelector,
  useAppDispatch,
  useAppSelector,
} from '@/mastodon/store';

import { languageName, useLanguageGuess } from '../components/hooks';
import { LanguageButton } from '../components/language';
import {
  selectComposeExpiresIn,
  selectComposeLocalOnly,
} from '../components/selectors';

import classes from './modal_ask_visibility.module.scss';

const options = [
  {
    value: 'public',
    Icon: GlobeIcon,
    title: (
      <FormattedMessage id='privacy.public.short' defaultMessage='Public' />
    ),
    description: (
      <FormattedMessage
        id='ask_visibility.public'
        defaultMessage='Anyone, on and off Mastodon'
      />
    ),
  },
  {
    value: 'unlisted',
    Icon: EyeSlashIcon,
    title: (
      <FormattedMessage
        id='compose.privacy.unlisted'
        defaultMessage='Public, hidden from search'
      />
    ),
    description: (
      <FormattedMessage
        id='ask_visibility.unlisted'
        defaultMessage='Anyone, but out of search and discovery feeds'
      />
    ),
  },
  {
    value: 'private',
    Icon: LockIcon,
    title: (
      <FormattedMessage
        id='compose.privacy.followers'
        defaultMessage='Followers (+ mentions)'
      />
    ),
    description: (
      <FormattedMessage
        id='ask_visibility.private'
        defaultMessage='Only your followers and who you mention'
      />
    ),
  },
  {
    value: 'direct',
    Icon: ChatCircleDotsIcon,
    title: (
      <FormattedMessage
        id='ask_visibility.direct_title'
        defaultMessage='Private message'
      />
    ),
    description: (
      <FormattedMessage
        id='ask_visibility.direct'
        defaultMessage='Only who you mention. Not encrypted'
      />
    ),
  },
] as const;

const selectDisabledVisibilities = createAppSelector(
  [
    (state) => state.statuses,
    (state) => state.compose.get('quoted_status_id') as string | null,
  ],
  (statuses, quotedStatusId): StatusVisibility[] => {
    if (!quotedStatusId) return [];

    // A private message can't carry a quote, and quoting a followers-only post can't be public.
    return statuses.getIn([quotedStatusId, 'visibility']) === 'private'
      ? ['public', 'unlisted', 'direct']
      : ['direct'];
  },
);

// Asks who can see a new post before publishing it (bolha). Choosing a card publishes right away,
// so nothing is selected at first: the same Enter that submitted the post must not choose for the author.
const AskVisibilityModal: React.FC<{
  onClose: () => void;
  redirectOnSuccess?: boolean;
}> = ({ onClose, redirectOnSuccess }) => {
  const dispatch = useAppDispatch();
  const listRef = useRef<HTMLDivElement>(null);

  const defaultPrivacy = useAppSelector(
    (state) => state.compose.get('default_privacy') as StatusVisibility,
  );
  const disabled = useAppSelector(selectDisabledVisibilities);

  const handleClose = useCallback(() => {
    onClose();
  }, [onClose]);

  const choose = useCallback(
    (value: StatusVisibility) => {
      onClose();
      dispatch(changeComposeVisibility(value));
      dispatch(
        submitComposer({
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
        if (disabled.includes(option.value)) return;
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
  }, [choose, disabled]);

  return (
    <ModalShell maxWidth={760}>
      <ModalTitle onClose={handleClose}>
        <FormattedMessage
          id='ask_visibility.title'
          defaultMessage='Who can see this post?'
        />
      </ModalTitle>

      <ModalBody>
        <div className={classes.options} ref={listRef}>
          {options.map(({ value, Icon, title, description }, index) => (
            <button
              key={value}
              type='button'
              value={value}
              className={classes.option}
              disabled={disabled.includes(value)}
              onClick={handleClick}
            >
              <Icon className={classes.icon} aria-hidden />
              <strong>{title}</strong>
              <span className={classes.description}>{description}</span>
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
          ))}
        </div>

        <AskFooter />
      </ModalBody>
    </ModalShell>
  );
};

const AskFooter: React.FC = () => {
  const dispatch = useAppDispatch();
  const language = useAppSelector(
    (state) => state.compose.get('language') as string,
  );
  const { localOnly } = useAppSelector(selectComposeLocalOnly);
  const expires = useAppSelector(selectComposeExpiresIn) !== null;
  const guess = useLanguageGuess();
  const guessedName =
    guess && guess !== language ? languageName(guess) : undefined;

  const handleUseGuess = useCallback(() => {
    dispatch(changeComposeLanguage(guess));
    dispatch(saveSettings());
  }, [dispatch, guess]);

  return (
    <div className={classes.footer}>
      <LanguageButton />
      {guessedName && (
        <Button size='sm' variant='ghost' onClick={handleUseGuess}>
          <FormattedMessage
            id='ask_visibility.use_guess'
            defaultMessage='Looks like {language}. Switch?'
            values={{ language: guessedName }}
          />
        </Button>
      )}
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
  );
};

export default AskVisibilityModal;

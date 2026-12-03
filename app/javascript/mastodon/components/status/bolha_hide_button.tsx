import { useCallback } from 'react';

import { FormattedMessage, useIntl } from 'react-intl';

import { EyeClosedIcon } from '@phosphor-icons/react';

import { hideStatus } from '@/mastodon/actions/bolha_hide';
import { useCurrentAccountId } from '@/mastodon/hooks/useAccountId';
import type { AccountStatusShape } from '@/mastodon/models/status';
import { useAppDispatch } from '@/mastodon/store/typed_functions';

import { IconButton } from '../button';

import { useStatusContext } from './hooks';

// Where a hide filter only warns, or the post is yours, the button would do nothing.
const NO_HIDE = ['detailed', 'bookmarks', 'favourites', 'search', 'composer'];

export const HideStatusButton: React.FC<{ status: AccountStatusShape }> = ({
  status,
}) => {
  const intl = useIntl();
  const dispatch = useAppDispatch();
  const currentAccountId = useCurrentAccountId();
  const { contextType } = useStatusContext();

  const handleClick = useCallback(() => {
    const title = intl.formatMessage({
      id: 'status.hide_post.filter_title',
      defaultMessage: "Don't want to see",
    });
    void dispatch(hideStatus(status.id, title));
  }, [dispatch, intl, status.id]);

  if (
    !currentAccountId ||
    status.account.id === currentAccountId ||
    (contextType && NO_HIDE.includes(contextType))
  ) {
    return null;
  }

  return (
    <IconButton
      size='sm'
      variant='ghost'
      icon={EyeClosedIcon}
      onClick={handleClick}
    >
      <FormattedMessage
        id='status.hide_post'
        defaultMessage="Don't want to see"
      />
    </IconButton>
  );
};

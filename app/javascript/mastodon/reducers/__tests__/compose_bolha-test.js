import { fromJS } from 'immutable';

import {
  changeComposeContentType,
  changeComposeExpiration,
  changeComposeLocalOnly,
  resetCompose,
  COMPOSE_REPLY,
  COMPOSE_SET_STATUS,
} from '@/mastodon/actions/compose';

import { composeReducer } from '../compose';

const status = (attributes = {}) =>
  fromJS({
    id: '7',
    account: { id: '2', acct: 'someone' },
    mentions: [],
    visibility: 'public',
    language: 'pt',
    spoiler_text: '',
    media_attachments: [],
    ...attributes,
  });

const run = (...actions) =>
  actions.reduce(composeReducer, composeReducer(undefined, { type: '@@INIT' }));

describe('compose reducer (bolha)', () => {
  it('sets and resets expiration, local-only and markdown', () => {
    const state = run(
      changeComposeExpiration(3600),
      changeComposeLocalOnly(true),
      changeComposeContentType('text/markdown'),
    );
    expect(state.get('expires_in')).toBe(3600);
    expect(state.get('local_only')).toBe(true);
    expect(state.get('content_type')).toBe('text/markdown');

    const reset = composeReducer(state, resetCompose());
    expect(reset.get('expires_in')).toBe(null);
    expect(reset.get('local_only')).toBe(false);
    expect(reset.get('content_type')).toBe('text/plain');
  });

  it('locks replies to a local-only post as local-only', () => {
    const state = run(
      { type: COMPOSE_REPLY, status: status({ local_only: true }) },
      changeComposeLocalOnly(false),
    );
    expect(state.get('local_only')).toBe(true);
    expect(state.get('local_only_locked')).toBe(true);
  });

  it('does not lock replies to other posts', () => {
    const state = run(
      { type: COMPOSE_REPLY, status: status() },
      changeComposeLocalOnly(true),
    );
    expect(state.get('local_only')).toBe(true);
    expect(state.get('local_only_locked')).toBe(false);
  });

  it('keeps the format when editing and drops a pending expiration', () => {
    const state = run(changeComposeExpiration(3600), {
      type: COMPOSE_SET_STATUS,
      status: status({ local_only: true }),
      text: '**hi**',
      spoiler_text: '',
      content_type: 'text/markdown',
    });
    expect(state.get('content_type')).toBe('text/markdown');
    expect(state.get('local_only')).toBe(true);
    expect(state.get('expires_in')).toBe(null);
  });
});


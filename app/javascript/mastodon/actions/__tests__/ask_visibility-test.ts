import { Map as ImmutableMap, List as ImmutableList } from 'immutable';

import type { RootState } from '@/mastodon/store';

import { publishCompose, shouldAskVisibility } from '../compose_typed';

const state = (compose = {}, meta = {}) =>
  ({
    meta: ImmutableMap({ ask_visibility_modal: true, me: '1', ...meta }),
    statuses: ImmutableMap({ 9: ImmutableMap({ account: '2' }) }),
    settings: ImmutableMap(),
    compose: ImmutableMap({
      id: null,
      in_reply_to: null,
      privacy: 'private',
      text: 'hello',
      spoiler: false,
      spoiler_text: '',
      quoted_status_id: null,
      media_attachments: ImmutableList(),
      ...compose,
    }),
  }) as unknown as RootState;

const noAlt = ImmutableList([ImmutableMap({ type: 'image', description: '' })]);

// The modal that publishing would open, or 'submit' when it goes straight to the API.
const next = (
  current: RootState,
  options: Parameters<typeof publishCompose>[0] = {},
) => {
  const dispatch = vi.fn();
  publishCompose(options)(dispatch, () => current);
  const action = dispatch.mock.calls[0]?.[0] as
    | { payload: { modalType: string } }
    | (() => void);
  return typeof action === 'function' ? 'submit' : action.payload.modalType;
};

describe('shouldAskVisibility', () => {
  it('asks for a new post, whatever its visibility', () => {
    for (const privacy of ['public', 'unlisted', 'private']) {
      expect(shouldAskVisibility(state({ privacy }))).toBe(true);
    }
  });

  it('does not ask for replies, edits or private mentions', () => {
    expect(shouldAskVisibility(state({ in_reply_to: '5' }))).toBe(false);
    expect(shouldAskVisibility(state({ id: '5' }))).toBe(false);
    expect(shouldAskVisibility(state({ privacy: 'direct' }))).toBe(false);
  });

  it('does not ask when the preference is off', () => {
    expect(
      shouldAskVisibility(state({}, { ask_visibility_modal: false })),
    ).toBe(false);
  });
});

describe('publishCompose', () => {
  it('asks, then submits', () => {
    expect(next(state())).toBe('COMPOSE_ASK_VISIBILITY');
    expect(next(state(), { skipVisibility: true })).toBe('submit');
  });

  it('submits directly when the preference is off', () => {
    expect(next(state({}, { ask_visibility_modal: false }))).toBe('submit');
  });

  it('does not ask about a blank post', () => {
    expect(next(state({ text: '  ' }))).toBe('submit');
  });

  it('warns about alt text before asking', () => {
    const current = state(
      { media_attachments: noAlt },
      { missing_alt_text_modal: true },
    );
    expect(next(current)).toBe('CONFIRM_MISSING_ALT_TEXT');
    expect(next(current, { skipAltText: true })).toBe('COMPOSE_ASK_VISIBILITY');
  });

  it('keeps the private quote notice after the choice', () => {
    const current = state({ quoted_status_id: '9' });
    expect(next(current)).toBe('COMPOSE_ASK_VISIBILITY');
    expect(next(current, { skipVisibility: true })).toBe(
      'CONFIRM_PRIVATE_QUOTE_NOTIFY',
    );
  });
});

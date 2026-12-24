import {
  fetchNotifications,
  markNotificationsAsRead,
  receiveBotNotification,
  setBotsView,
} from '@/mastodon/actions/notification_groups';
import { fetchMarkers } from '@/mastodon/actions/markers';
import type { ApiNotificationGroupJSON } from '@/mastodon/api_types/notifications';

import { notificationGroupsReducer } from '../notification_groups';

const group = (id: string) =>
  ({
    type: 'follow',
    group_key: `ungrouped-${id}`,
    notifications_count: 1,
    sample_account_ids: ['1'],
    most_recent_notification_id: id,
    page_max_id: id,
    page_min_id: id,
    latest_page_notification_at: '2026-12-23T00:00:00.000Z',
  }) as unknown as ApiNotificationGroupJSON;

const init = () => notificationGroupsReducer(undefined, { type: '@@INIT' });

const load = (state: ReturnType<typeof init>, bots: boolean, id: string) =>
  notificationGroupsReducer(
    notificationGroupsReducer(state, setBotsView(bots)),
    fetchNotifications.fulfilled([group(id)], 'request', undefined),
  );

describe('robot tab of the notifications', () => {
  it('has its own read marker', () => {
    let state = load(init(), true, '200');
    state = notificationGroupsReducer(state, markNotificationsAsRead());

    expect(state.botsLastReadId).toBe('200');
    expect(state.botsReadMarkerId).toBe('200');
    expect(state.lastReadId).toBe('0');

    state = load(state, false, '300');
    state = notificationGroupsReducer(state, markNotificationsAsRead());

    expect(state.lastReadId).toBe('300');
    expect(state.botsLastReadId).toBe('200');
  });

  it('drops the loaded list when switching to the other one', () => {
    const state = load(init(), false, '300');

    expect(state.groups).toHaveLength(1);
    expect(
      notificationGroupsReducer(state, setBotsView(true)).groups,
    ).toHaveLength(0);
    expect(notificationGroupsReducer(state, setBotsView(false)).groups).toBe(
      state.groups,
    );
  });

  it('keeps the most recent bot notification without displaying it', () => {
    let state = notificationGroupsReducer(init(), receiveBotNotification('20'));
    state = notificationGroupsReducer(state, receiveBotNotification('9'));

    expect(state.botsLatestId).toBe('20');
    expect(state.groups).toHaveLength(0);
  });

  it('loads the marker saved on the server', () => {
    const state = notificationGroupsReducer(
      init(),
      fetchMarkers.fulfilled(
        {
          markers: {
            notifications_bots: {
              last_read_id: '42',
              version: '1',
              updated_at: '',
            },
          },
        },
        'request',
        undefined,
      ),
    );

    expect(state.botsLastReadId).toBe('42');
    expect(state.lastReadId).toBe('0');
  });
});

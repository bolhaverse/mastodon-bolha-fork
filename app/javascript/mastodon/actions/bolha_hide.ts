import { defineMessages } from 'react-intl';

import api from '../api';
import type { AppDispatch } from '../store';

import { showAlert, showAlertForError } from './alerts';
import { importFetchedStatus } from './importer';

// "Don't want to see" (bolha): hides one post everywhere with a server-side filter of
// the account, so it also holds after a reload and in other apps. The filter is
// created on first use; it is found again by these titles, whatever the language now.
const KNOWN_TITLES = ['Não quero ver', "Don't want to see"];
const CONTEXTS = ['home', 'notifications', 'public', 'thread', 'account'];

const messages = defineMessages({
  hidden: { id: 'status.hide_post.done', defaultMessage: 'Post hidden' },
  undo: { id: 'status.hide_post.undo', defaultMessage: 'Undo' },
});

interface ApiFilter {
  id: string;
  title: string;
  filter_action: string;
}

let cachedFilterId: string | null = null;

const findOrCreateFilter = async (title: string) => {
  if (cachedFilterId) return cachedFilterId;

  const { data } = await api().get<ApiFilter[]>('/api/v2/filters');
  const titles = [...KNOWN_TITLES, title];
  const found = data.find(
    (f) => f.filter_action === 'hide' && titles.includes(f.title),
  );
  if (found) {
    cachedFilterId = found.id;
    return found.id;
  }

  const created = await api().post<ApiFilter>('/api/v2/filters', {
    title,
    context: CONTEXTS,
    filter_action: 'hide',
  });
  cachedFilterId = created.data.id;
  return created.data.id;
};

const addToFilter = async (title: string, statusId: string) => {
  const filterId = await findOrCreateFilter(title);
  try {
    return await api().post<{ id: string }>(
      `/api/v2/filters/${filterId}/statuses`,
      { status_id: statusId },
    );
  } catch (error) {
    // the filter was deleted in the settings since: make a new one
    cachedFilterId = null;
    const newId = await findOrCreateFilter(title);
    if (newId === filterId) throw error;
    return api().post<{ id: string }>(`/api/v2/filters/${newId}/statuses`, {
      status_id: statusId,
    });
  }
};

// The server sends the filter results with the post: fetching it again hides or shows it.
const refreshStatus = async (dispatch: AppDispatch, statusId: string) => {
  const { data } = await api().get(`/api/v1/statuses/${statusId}`);
  dispatch(importFetchedStatus(data));
};

export const hideStatus =
  (statusId: string, filterTitle: string) => async (dispatch: AppDispatch) => {
    try {
      const { data: filterStatus } = await addToFilter(filterTitle, statusId);
      await refreshStatus(dispatch, statusId);

      const undo = async () => {
        try {
          await api().delete(`/api/v2/filters/statuses/${filterStatus.id}`);
          await refreshStatus(dispatch, statusId);
        } catch (error) {
          dispatch(showAlertForError(error));
        }
      };

      dispatch(
        showAlert({
          message: messages.hidden,
          action: messages.undo,
          onClick: () => void undo(),
        }),
      );
    } catch (error) {
      dispatch(showAlertForError(error));
    }
  };

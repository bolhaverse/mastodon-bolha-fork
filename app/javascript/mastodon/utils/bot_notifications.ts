import type {
  ApiNotificationJSON,
  NotificationType,
} from '../api_types/notifications';
import { me } from '../initial_state';

// Staff and system notifications never go to the robot tab.
// Please keep in sync with NEVER_FROM_BOT_TYPES in app/models/notification.rb
const NEVER_FROM_BOT_TYPES: NotificationType[] = [
  'admin.sign_up',
  'admin.report',
  'moderation_warning',
  'severed_relationships',
  'annual_report',
];

export const isBotNotification = (
  notification: Pick<ApiNotificationJSON, 'type' | 'account'>,
) =>
  notification.account.bot &&
  notification.account.id !== me &&
  !NEVER_FROM_BOT_TYPES.includes(notification.type);

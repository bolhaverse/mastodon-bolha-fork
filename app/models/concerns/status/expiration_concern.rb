# frozen_string_literal: true

# Self-destructing posts (bolha): a local post may carry an `expires_at`,
# after which it is deleted exactly as if its author had deleted it.
module Status::ExpirationConcern
  extend ActiveSupport::Concern

  # Durations a client may ask for through `expires_in` (in seconds)
  ALLOWED_EXPIRATIONS = [15.minutes, 30.minutes, 1.hour, 2.hours, 4.hours, 6.hours, 12.hours, 24.hours].map(&:to_i).freeze

  included do
    scope :expiring, -> { where.not(expires_at: nil) }
    scope :expired, -> { where(expires_at: ..Time.now.utc) }
  end

  def expires?
    expires_at.present?
  end

  def expired?
    expires? && expires_at <= Time.now.utc
  end

  # Same path as a manual deletion from the API: hide it right away, then let
  # RemovalWorker clean timelines, notify streaming and federate the Delete.
  def expire!
    discard_with_reblogs
    StatusPin.find_by(status: self)&.destroy
    RemovalWorker.perform_async(id, { 'redraft' => false })
  end
end

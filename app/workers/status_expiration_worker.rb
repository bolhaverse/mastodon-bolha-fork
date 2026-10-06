# frozen_string_literal: true

class StatusExpirationWorker
  include Sidekiq::Worker

  # No uniqueness lock on purpose: the sweep scheduler must be able to enqueue
  # this for a post whose original (scheduled) job is still around, and running
  # twice is harmless since an already deleted post is skipped.
  def perform(status_id)
    status = Status.find_by(id: status_id)

    # Already deleted, never meant to expire, or not due yet
    return if status.nil? || !status.local? || !status.expired?

    status.expire!
  end
end

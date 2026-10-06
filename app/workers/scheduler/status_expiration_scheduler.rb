# frozen_string_literal: true

# Safety net for self-destructing posts: StatusExpirationWorker is scheduled
# for the exact expiration time when the post is created, but that job lives
# in Redis. This sweep catches whatever is past due and still around.
class Scheduler::StatusExpirationScheduler
  include Sidekiq::Worker

  sidekiq_options retry: 0, lock: :until_executed, lock_ttl: 1.hour.to_i

  # Upper bound of posts handled per run, the rest waits for the next one
  BATCH_SIZE = 1_000

  def perform
    # Ordered by `expires_at` on purpose: it makes the planner walk the small
    # partial index on that column. Ordered by id (as `find_each` does) it may
    # pick the primary key and scan the whole table when statistics are stale.
    Status.unscoped.kept.where(local: true).expired.order(:expires_at).limit(BATCH_SIZE).pluck(:id).each do |status_id|
      StatusExpirationWorker.perform_async(status_id)
    end
  end
end

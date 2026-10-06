# frozen_string_literal: true

# Safety net for self-destructing posts: StatusExpirationWorker is scheduled
# for the exact expiration time when the post is created, but that job lives
# in Redis. This sweep catches whatever is past due and still around.
class Scheduler::StatusExpirationScheduler
  include Sidekiq::Worker

  sidekiq_options retry: 0, lock: :until_executed, lock_ttl: 1.hour.to_i

  def perform
    Status.unscoped.kept.where(local: true).expired.select(:id).find_each do |status|
      StatusExpirationWorker.perform_async(status.id)
    end
  end
end

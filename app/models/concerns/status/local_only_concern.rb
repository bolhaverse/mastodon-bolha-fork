# frozen_string_literal: true

# Local-only posts (bolha, ported from glitch-soc): a local post flagged
# `local_only` is never federated and is only visible to accounts of this
# server. Replies to a local-only post and boosts of it inherit the flag.
module Status::LocalOnlyConcern
  extend ActiveSupport::Concern

  included do
    scope :not_local_only, -> { where(local_only: [false, nil]) }

    before_create :set_local_only
  end

  private

  def set_local_only
    return unless account.domain.nil?

    if reblog?
      self.local_only = reblog.local_only
    elsif thread&.local_only?
      # Decision (2026-10-06): a reply to a local-only post is always local-only
      self.local_only = true
    elsif local_only.nil?
      self.local_only = false
    end
  end
end

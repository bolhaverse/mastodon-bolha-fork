# frozen_string_literal: true

class AddLocalOnlyToStatuses < ActiveRecord::Migration[8.1]
  def change
    # Nullable on purpose (same column as glitch-soc): NULL means "federates",
    # so existing and remote rows need no backfill
    add_column :statuses, :local_only, :boolean # rubocop:disable Rails/ThreeStateBooleanColumn
  end
end

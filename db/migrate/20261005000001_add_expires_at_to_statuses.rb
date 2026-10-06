# frozen_string_literal: true

class AddExpiresAtToStatuses < ActiveRecord::Migration[8.1]
  disable_ddl_transaction!

  def change
    add_column :statuses, :expires_at, :datetime
    add_index :statuses, :expires_at, where: 'expires_at IS NOT NULL', algorithm: :concurrently

    # Without statistics on the new column the planner assumes many matching
    # rows and may scan the whole table when looking for expired posts
    reversible do |dir|
      dir.up { safety_assured { execute 'ANALYZE statuses (expires_at)' } }
    end
  end
end

# frozen_string_literal: true

class AddExpiresAtToStatuses < ActiveRecord::Migration[8.1]
  disable_ddl_transaction!

  def change
    add_column :statuses, :expires_at, :datetime
    add_index :statuses, :expires_at, where: 'expires_at IS NOT NULL', algorithm: :concurrently
  end
end

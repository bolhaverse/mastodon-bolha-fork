# frozen_string_literal: true

require 'rails_helper'

RSpec.describe 'Settings preferences appearance page' do
  let(:user) { Fabricate :user }

  before { sign_in user }

  it 'Views and updates user prefs' do
    visit settings_preferences_appearance_path

    expect(page)
      .to have_private_cache_control

    check confirm_reblog_field
    uncheck confirm_delete_field
    uncheck display_own_posts
    check display_own_boosts

    check advanced_layout_field
    check ask_visibility_field
    check load_full_video_field

    expect { save_changes }
      .to change { user.reload.settings['web.reblog_modal'] }.to(true)
      .and(change { user.reload.settings['web.load_full_video'] }.from(false).to(true))
      .and change { user.reload.settings['web.delete_modal'] }.to(false)
      .and change { user.reload.settings['display_own_posts'] }.to(false)
      .and change { user.reload.settings['display_own_boosts'] }.to(true)
      .and(change { user.reload.settings['web.advanced_layout'] }.to(true))
      .and(change { user.reload.settings['web.ask_visibility_modal'] }.from(false).to(true))
    expect(page)
      .to have_title(I18n.t('settings.appearance'))
  end

  def save_changes
    within('form') { click_on submit_button }
  end

  def confirm_delete_field
    form_label('defaults.setting_delete_modal')
  end

  def confirm_reblog_field
    form_label('defaults.setting_boost_modal')
  end

  def ask_visibility_field
    form_label('defaults.setting_ask_visibility_modal')
  end

  def load_full_video_field
    form_label('defaults.setting_load_full_video')
  end

  def advanced_layout_field
    form_label('defaults.setting_advanced_layout')
  end

  def display_own_posts
    form_label('defaults.setting_display_own_posts')
  end

  def display_own_boosts
    form_label('defaults.setting_display_own_boosts')
  end
end

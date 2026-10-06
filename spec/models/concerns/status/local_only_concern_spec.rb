# frozen_string_literal: true

require 'rails_helper'

# Local-only posts (bolha), ported from glitch-soc
RSpec.describe Status::LocalOnlyConcern do
  let(:account) { Fabricate(:account) }

  describe 'on create' do
    it 'defaults to federated for a local post' do
      expect(Fabricate(:status, account: account).local_only).to be false
    end

    it 'keeps an explicit local-only flag' do
      expect(Fabricate(:status, account: account, local_only: true).local_only).to be true
    end

    it 'leaves remote posts untouched' do
      remote = Fabricate(:account, domain: 'example.com')

      expect(Fabricate(:status, account: remote).local_only).to be_nil
    end

    it 'makes a reply to a local-only post local-only' do
      parent = Fabricate(:status, local_only: true)

      expect(Fabricate(:status, account: account, thread: parent).local_only).to be true
    end

    it 'does not let a reply to a local-only post opt out' do
      parent = Fabricate(:status, local_only: true)

      expect(Fabricate(:status, account: account, thread: parent, local_only: false).local_only).to be true
    end

    it 'keeps a reply to a federated post federated' do
      parent = Fabricate(:status)

      expect(Fabricate(:status, account: account, thread: parent).local_only).to be false
    end

    it 'makes a boost of a local-only post local-only' do
      original = Fabricate(:status, local_only: true)

      expect(Fabricate(:status, account: account, reblog: original).local_only).to be true
    end
  end

  describe '.not_local_only' do
    it 'excludes only the local-only posts' do
      federated = Fabricate(:status, account: account)
      local_only = Fabricate(:status, account: account, local_only: true)
      remote = Fabricate(:status, account: Fabricate(:account, domain: 'example.com'))

      expect(Status.not_local_only).to include(federated, remote)
      expect(Status.not_local_only).to_not include(local_only)
    end
  end
end

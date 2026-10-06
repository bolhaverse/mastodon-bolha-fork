# frozen_string_literal: true

require 'rails_helper'

# Local-only posts (bolha): shown only in the local timeline and in hashtag
# timelines, and only to accounts of this server
RSpec.describe PublicFeed, 'with local-only posts' do
  let(:viewer) { Fabricate(:account) }
  let(:author) { Fabricate(:account) }
  let!(:federated) { Fabricate(:status, account: author) }
  let!(:local_only) { Fabricate(:status, account: author, local_only: true) }

  def ids(feed)
    feed.get(20).map(&:id)
  end

  context 'with the local timeline' do
    it 'shows them to a local account' do
      expect(ids(described_class.new(viewer, local: true))).to include(federated.id, local_only.id)
    end

    it 'hides them from visitors' do
      expect(ids(described_class.new(nil, local: true))).to include(federated.id)
      expect(ids(described_class.new(nil, local: true))).to_not include(local_only.id)
    end
  end

  context 'with the federated timeline' do
    it 'hides them even from a local account' do
      expect(ids(described_class.new(viewer))).to include(federated.id)
      expect(ids(described_class.new(viewer))).to_not include(local_only.id)
    end

    it 'hides them from visitors' do
      expect(ids(described_class.new(nil))).to_not include(local_only.id)
    end
  end

  context 'with a hashtag timeline' do
    let(:tag) { Fabricate(:tag, name: 'cats') }
    let!(:tagged) { Fabricate(:status, account: author, tags: [tag], local_only: true) }

    it 'shows them to a local account' do
      expect(ids(TagFeed.new(tag, viewer))).to include(tagged.id)
    end

    it 'hides them from visitors' do
      expect(ids(TagFeed.new(tag, nil))).to_not include(tagged.id)
    end
  end
end

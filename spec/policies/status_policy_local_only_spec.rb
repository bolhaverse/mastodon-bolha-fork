# frozen_string_literal: true

require 'rails_helper'

# Local-only posts (bolha): only accounts of this server may see them
RSpec.describe StatusPolicy, 'with a local-only post' do
  let(:status) { Fabricate(:status, local_only: true) }

  it 'denies a visitor who is not logged in' do
    expect(described_class.new(nil, status).show?).to be false
  end

  it 'denies an account from another server' do
    viewer = Fabricate(:account, domain: 'remote-domain')

    expect(described_class.new(viewer, status).show?).to be false
  end

  it 'allows an account of this server' do
    expect(described_class.new(Fabricate(:account), status).show?).to be true
  end

  it 'still allows visitors to see a federated post' do
    expect(described_class.new(nil, Fabricate(:status)).show?).to be true
  end
end

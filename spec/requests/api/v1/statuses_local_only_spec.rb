# frozen_string_literal: true

require 'rails_helper'

# Local-only posts (bolha), ported from glitch-soc
RSpec.describe '/api/v1/statuses with local_only' do
  include_context 'with API authentication', oauth_scopes: 'read:statuses write:statuses'

  describe 'POST /api/v1/statuses' do
    subject { post '/api/v1/statuses', headers: headers, params: params }

    context 'with local_only set to true' do
      let(:params) { { status: 'Hello world', local_only: true } }

      it 'creates a local-only post that is not federated', :aggregate_failures do
        subject

        expect(response).to have_http_status(200)
        expect(response.parsed_body[:local_only]).to be true
        expect(ActivityPub::DistributionWorker).to_not have_enqueued_sidekiq_job
      end
    end

    context 'with local_only set to false' do
      let(:params) { { status: 'Hello world', local_only: false } }

      it 'creates a federated post', :aggregate_failures do
        subject

        expect(response).to have_http_status(200)
        expect(response.parsed_body[:local_only]).to be false
        expect(ActivityPub::DistributionWorker).to have_enqueued_sidekiq_job
      end
    end

    context 'with local_only omitted' do
      let(:params) { { status: 'Hello world' } }

      it 'creates a federated post' do
        subject

        expect(response.parsed_body[:local_only]).to be false
      end
    end

    context 'when replying to a local-only post' do
      let(:parent) { Fabricate(:status, local_only: true) }
      let(:params) { { status: 'Hello world', in_reply_to_id: parent.id, local_only: false } }

      it 'creates a local-only reply regardless of the parameter' do
        subject

        expect(response.parsed_body[:local_only]).to be true
      end
    end

    context 'when quoting a local-only post' do
      let(:quoted) { Fabricate(:status, account: user.account, local_only: true) }
      let(:params) { { status: 'Hello world', quoted_status_id: quoted.id } }

      it 'creates a local-only post' do
        subject

        expect(response).to have_http_status(200)
        expect(response.parsed_body[:local_only]).to be true
      end
    end
  end

  describe 'GET /api/v1/statuses/:id' do
    let(:status) { Fabricate(:status, local_only: true) }

    it 'returns the post to a local account' do
      get "/api/v1/statuses/#{status.id}", headers: headers

      expect(response).to have_http_status(200)
    end

    it 'hides the post from visitors' do
      get "/api/v1/statuses/#{status.id}"

      expect(response).to have_http_status(404)
    end
  end
end

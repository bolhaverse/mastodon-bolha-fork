# frozen_string_literal: true

require 'rails_helper'

RSpec.describe FetchLinkCardService do
  subject { described_class.new }

  let(:html) { '<!doctype html><title>Clean</title>' }

  before do
    stub_request(:get, 'http://example.com/page?id=9').to_return(headers: { 'Content-Type' => 'text/html' }, body: html)
    stub_request(:get, 'http://example.com/short').to_return(status: 302, headers: { 'Location' => 'http://example.com/page?id=9&utm_source=short' })
    stub_request(:get, 'http://example.com/page?id=9&utm_source=short').to_return(headers: { 'Content-Type' => 'text/html' }, body: html)
  end

  it 'fetches the card without the tracking parameters' do
    status = Fabricate(:status, text: 'read http://example.com/page?utm_source=rss&id=9 now')
    subject.call(status)

    expect(a_request(:get, 'http://example.com/page?id=9')).to have_been_made.at_least_once
    expect(status.reload.preview_card.url).to eq 'http://example.com/page?id=9'
    expect(PreviewCardsStatus.find_by(status: status).url).to eq 'http://example.com/page?id=9'
  end

  it 'stores the card URL without the parameters a redirect adds back' do
    status = Fabricate(:status, text: 'read http://example.com/short now')
    subject.call(status)

    expect(status.reload.preview_card.url).to eq 'http://example.com/page?id=9'
  end
end

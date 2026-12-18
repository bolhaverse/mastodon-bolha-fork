# frozen_string_literal: true

require 'rails_helper'

RSpec.describe TrackingParams do
  describe '.strip' do
    it 'removes utm_* and keeps the other parameters in order' do
      expect(described_class.strip('https://example.com/post?a=1&utm_source=rss&utm_medium=social&b=2'))
        .to eq 'https://example.com/post?a=1&b=2'
    end

    it 'drops the question mark when nothing is left' do
      expect(described_class.strip('https://example.com/post?utm_campaign=x')).to eq 'https://example.com/post'
    end

    it 'ignores case' do
      expect(described_class.strip('https://example.com/p?UTM_Source=x&FbClId=y&keep=1')).to eq 'https://example.com/p?keep=1'
    end

    it 'removes click ids and campaign families' do
      url = 'https://example.com/p?fbclid=AbC&id=1&gclid=E_f&wt_mc=n.1&mtm_campaign=c&etcc_med=mail&pk_kwd=k&igshid=z&keep=2'
      expect(described_class.strip(url)).to eq 'https://example.com/p?id=1&keep=2'
    end

    it 'keeps the fragment' do
      expect(described_class.strip('https://example.com/p?utm_source=x&id=3#comments')).to eq 'https://example.com/p?id=3#comments'
      expect(described_class.strip('https://example.com/p?utm_source=x#top')).to eq 'https://example.com/p#top'
    end

    it 'keeps the other parameters byte for byte (duplicates and encoding)' do
      expect(described_class.strip('https://example.com/s?a=1&a=2&q=caf%C3%A9+bar&sig=AB%2Fcd%3D&utm_source=x'))
        .to eq 'https://example.com/s?a=1&a=2&q=caf%C3%A9+bar&sig=AB%2Fcd%3D'
    end

    it 'leaves look-alikes and unknown parameters alone' do
      [
        'https://example.com/post?utm=not-a-prefix',
        'https://example.com/post?notutm_source=x',
        'https://example.com/post?source=rss',
        'https://example.com/p?ref=main&si=1&spm=x',
      ].each { |url| expect(described_class.strip(url)).to eq url }
    end

    it 'leaves URLs without trackers, non-http schemes and junk untouched' do
      [
        'https://example.com/post',
        'https://example.com/#a?utm_source=x',
        'mailto:a@example.com?utm_source=x',
        'magnet:?xt=urn:btih:abc&utm_source=x',
        '/relative?utm_source=x',
        'not a url',
        '',
      ].each { |url| expect(described_class.strip(url)).to eq url }
      expect(described_class.strip('https://example.com/p?%FF=1&utm_source=x')).to eq 'https://example.com/p?%FF=1'
      expect(described_class.strip(nil)).to be_nil
    end
  end
end

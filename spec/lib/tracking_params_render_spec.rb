# frozen_string_literal: true

require 'rails_helper'

RSpec.describe 'Tracking parameters in rendered posts' do # rubocop:disable RSpec/DescribeClass
  def render(text, local, content_type: nil)
    HtmlAwareFormatter.new(text, local, content_type: content_type).to_s
  end

  it 'cleans links in local plain-text posts, href and visible text' do
    html = render('see https://example.com/post?utm_source=rss&id=1 today', true)
    expect(html).to include('href="https://example.com/post?id=1"')
    expect(html).to_not include('utm_')
  end

  it 'cleans autolinks and explicit links in local markdown posts' do
    html = render("see https://example.com/a?utm_source=x&id=1 and [this](https://example.com/b?fbclid=y&id=2)", true, content_type: 'text/markdown')
    expect(html).to include('href="https://example.com/a?id=1"')
    expect(html).to include('href="https://example.com/b?id=2"')
    expect(html).to_not include('utm_')
    expect(html).to_not include('fbclid')
  end

  it 'cleans links in remote posts and rebuilds a link text that was the URL' do
    remote = '<p>see <a href="https://example.com/post?utm_source=rss&amp;id=1" rel="nofollow noopener" target="_blank">' \
             '<span class="invisible">https://</span><span class="ellipsis">example.com/post?utm_source=rs</span>' \
             '<span class="invisible">s&amp;id=1</span></a></p>'
    html = render(remote, false)
    expect(html).to include('href="https://example.com/post?id=1"')
    expect(html).to_not include('utm_')
  end

  it 'keeps a custom link text in remote posts' do
    html = render('<p><a href="https://example.com/post?utm_source=rss">my post</a></p>', false)
    expect(html).to include('href="https://example.com/post"')
    expect(html).to include('>my post</a>')
  end

  it 'does not touch the stored text' do
    status = Fabricate(:status, text: 'see https://example.com/post?utm_source=rss')
    expect(status.reload.text).to eq 'see https://example.com/post?utm_source=rss'
  end
end

# frozen_string_literal: true

# bolha: strips click-tracking query parameters (utm_*, fbclid, gclid...) from
# http(s) links when a post is rendered. The stored text keeps the author's
# original URL; the HTML (web, API and ActivityPub) and the preview card fetch
# use the clean one. The list follows yonder (git.platypush.tech/blacklight/yonder,
# commit 90a50ca), drawn from the Firefox and Brave query-stripping lists.
#
# The query is edited as raw text: every parameter that is not a tracker stays
# byte for byte (order, duplicates, encoding), so signed URLs keep working.
module TrackingParams
  PREFIXES = %w(utm_ mtm_ pk_ piwik_ etcc_).freeze

  NAMES = %w(
    fbclid gclid gclsrc gbraid wbraid msclkid dclid twclid ttclid li_fat_id
    rdt_cid sccid epik yclid ysclid s_kwcid irclickid mc_cid mc_eid _hsenc
    _hsmi hsctatracking mkt_tok vero_id vero_conv oly_anon_id oly_enc_id
    ml_subscriber ml_subscriber_hash wickedid __s igshid igsh wt_mc wtmc
  ).freeze

  HTTP_REGEX = %r{\Ahttps?://}i

  module_function

  def tracker?(key)
    name = CGI.unescape(key).b.downcase
    PREFIXES.any? { |prefix| name.start_with?(prefix) } || NAMES.include?(name)
  end

  # Returns the URL without tracking parameters, or the same string when it
  # has none (or is not an http(s) URL).
  def strip(url)
    return url unless url.is_a?(String) && url.include?('?') && HTTP_REGEX.match?(url)

    head, hash, fragment = url.partition('#')
    base, question, query = head.partition('?')
    return url if question.empty?

    pairs = query.split('&', -1)
    kept  = pairs.reject { |pair| tracker?(pair.split('=', 2).first.to_s) }
    return url if kept.size == pairs.size

    query = kept.join('&')
    clean = query.delete('&').empty? ? base : "#{base}?#{query}"
    "#{clean}#{hash}#{fragment}"
  end
end

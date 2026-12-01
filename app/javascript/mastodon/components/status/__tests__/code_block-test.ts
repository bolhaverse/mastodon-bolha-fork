import { highlightCode } from '@/mastodon/utils/code_highlight';

import { codeBlockProps } from '../code_block';

const pre = (html: string) => {
  const wrapper = document.createElement('div');
  wrapper.innerHTML = html;
  return wrapper.firstElementChild as HTMLElement;
};

describe('codeBlockProps', () => {
  it('reads the language and turns <br> into line breaks', () => {
    expect(
      codeBlockProps(
        pre('<pre><code class="language-ruby">a = 1<br/>b = 2</code></pre>'),
      ),
    ).toEqual({ code: 'a = 1\nb = 2', language: 'ruby' });
  });

  it('ignores a <pre> without code', () => {
    expect(codeBlockProps(pre('<pre>text</pre>'))).toBe(null);
  });
});

describe('highlightCode', () => {
  it('highlights a known language', () => {
    expect(highlightCode('puts 1', 'ruby')).toContain('hljs-');
  });

  it('escapes the code, whatever the language', () => {
    for (const language of ['ruby', 'nope', undefined]) {
      const html = highlightCode('<img src=x onerror=alert(1)>', language);
      expect(html).not.toContain('<img');
    }
  });
});

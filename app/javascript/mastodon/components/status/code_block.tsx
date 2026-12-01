import { useEffect, useState } from 'react';
import type React from 'react';

import classes from './code_block.module.scss';

// Syntax highlighting for the code blocks of markdown posts (bolha). The highlighter is only
// downloaded when a post with code shows up; until then the plain text is there.
export const CodeBlock: React.FC<{ code: string; language?: string }> = ({
  code,
  language,
}) => {
  const [html, setHtml] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    import('@/mastodon/utils/code_highlight')
      .then(({ highlightCode }) => {
        if (!cancelled) {
          setHtml(highlightCode(code, language));
        }
      })
      .catch(() => {
        // Plain text stays.
      });

    return () => {
      cancelled = true;
    };
  }, [code, language]);

  return (
    <pre className={classes.block}>
      {html === null ? (
        <code>{code}</code>
      ) : (
        // highlight.js escapes the code it is given
        <code dangerouslySetInnerHTML={{ __html: html }} />
      )}
    </pre>
  );
};

// The markdown formatter writes the line breaks of a code block as <br>.
export function codeBlockProps(pre: HTMLElement) {
  const code = pre.querySelector(':scope > code');
  if (!code) {
    return null;
  }

  const copy = code.cloneNode(true) as HTMLElement;
  copy.querySelectorAll('br').forEach((br) => {
    br.replaceWith('\n');
  });

  return {
    code: copy.textContent,
    language: /\blanguage-([\w#+-]+)/i.exec(code.className)?.[1],
  };
}

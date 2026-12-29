import { useState } from 'react';
import { Check, Copy } from 'lucide-react';

/** Group lines of text into headings, lists, rules and paragraphs */
function parseBlocks(text) {
  const blocks = [];

  for (const line of text.split('\n')) {
    const last = blocks[blocks.length - 1];
    const heading = line.match(/^\s*(#{1,6})\s+(.*)$/);
    const bullet = line.match(/^\s*[-*•]\s+(.*)$/);
    const numbered = line.match(/^\s*(\d+)[.)]\s+(.*)$/);

    if (!line.trim()) {
      blocks.push({ type: 'gap' });
    } else if (heading) {
      blocks.push({ type: 'heading', level: heading[1].length, text: heading[2] });
    } else if (/^\s*([-*_])(\s*\1){2,}\s*$/.test(line)) {
      blocks.push({ type: 'rule' });
    } else if (bullet) {
      if (last?.type === 'bullets') last.items.push(bullet[1]);
      else blocks.push({ type: 'bullets', items: [bullet[1]] });
    } else if (numbered) {
      if (last?.type === 'numbers') last.items.push(numbered[2]);
      else blocks.push({ type: 'numbers', start: Number(numbered[1]), items: [numbered[2]] });
    } else if (last?.type === 'paragraph') {
      last.text += `\n${line}`;
    } else {
      blocks.push({ type: 'paragraph', text: line });
    }
  }

  return blocks.filter((b) => b.type !== 'gap');
}

function Inline({ text }) {
  return text.split(/(`[^`]+`|\*\*[^*]+\*\*|\*[^*\s][^*]*\*)/g).map((token, i) => {
    if (/^`[^`]+`$/.test(token)) {
      return <code key={i} className="toon-code-inline">{token.slice(1, -1)}</code>;
    }
    if (/^\*\*[^*]+\*\*$/.test(token)) {
      return <strong key={i} className="font-extrabold">{token.slice(2, -2)}</strong>;
    }
    if (/^\*[^*]+\*$/.test(token)) {
      return <em key={i}>{token.slice(1, -1)}</em>;
    }
    return token;
  });
}

function Block({ block }) {
  const listItems = block.items?.map((item, i) => (
    <li key={i} className="pl-1"><Inline text={item} /></li>
  ));

  switch (block.type) {
    case 'heading':
      return (
        <h3 className={`font-toon leading-snug pt-1 ${block.level <= 2 ? 'text-2xl' : 'text-xl'}`}>
          <Inline text={block.text} />
        </h3>
      );
    case 'rule':
      return <hr className="toon-rule" />;
    case 'bullets':
      return <ul className="list-disc pl-6 space-y-1">{listItems}</ul>;
    case 'numbers':
      return <ol start={block.start} className="list-decimal pl-6 space-y-1">{listItems}</ol>;
    default:
      return <p className="whitespace-pre-wrap"><Inline text={block.text} /></p>;
  }
}

function CodeBlock({ code, language }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="toon-code">
      <div className="toon-code-bar">
        <span className="font-toon">{language}</span>
        <button type="button" onClick={handleCopy} className="flex items-center gap-1.5 px-2 py-1 font-extrabold">
          {copied ? <Check className="w-4 h-4" strokeWidth={3} /> : <Copy className="w-4 h-4" strokeWidth={2.5} />}
          {copied ? 'Copied!' : 'Copy'}
        </button>
      </div>
      <pre className="p-4 overflow-x-auto text-[13px] font-code leading-relaxed scrollbar-thin">
        <code>{code}</code>
      </pre>
    </div>
  );
}

export function Markdown({ content }) {
  // An unclosed fence is still rendered as code while the reply is streaming in
  const parts = content.split(/(```[\s\S]*?(?:```|$))/g);

  return (
    <div className="space-y-3 leading-relaxed text-base break-words">
      {parts.map((part, i) => {
        if (part.startsWith('```')) {
          const [, language, code] = part.match(/^```([^\n`]*)\n?([\s\S]*?)(?:```)?$/);
          return <CodeBlock key={i} code={code.trimEnd()} language={language.trim() || 'code'} />;
        }
        return parseBlocks(part).map((block, j) => <Block key={`${i}-${j}`} block={block} />);
      })}
    </div>
  );
}

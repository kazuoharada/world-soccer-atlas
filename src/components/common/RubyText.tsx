import React from 'react';

interface RubyTextProps {
  text: string;
}

const RUBY_PATTERN = /\{([^|{}]+)\|([^|{}]+)\}/g;

export const RubyText: React.FC<RubyTextProps> = ({ text }) => {
  const parts: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  RUBY_PATTERN.lastIndex = 0;
  while ((match = RUBY_PATTERN.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }
    const base = match[1];
    const reading = match[2];
    parts.push(
      <ruby key={`${match.index}-${base}`}>
        {base}
        <rt>{reading}</rt>
      </ruby>
    );
    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }

  return <>{parts}</>;
};

export const CountryNameRuby: React.FC<{ name: string; reading: string }> = ({
  name,
  reading,
}) => {
  const hasKanji = /[\u4e00-\u9faf]/.test(name);
  if (!hasKanji) {
    return <>{name}</>;
  }
  return (
    <ruby>
      {name}
      <rt>{reading}</rt>
    </ruby>
  );
};

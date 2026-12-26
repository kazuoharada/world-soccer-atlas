import React from 'react';

interface CountryFlagProps {
  code: string;
  name: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

export const CountryFlag: React.FC<CountryFlagProps> = ({
  code,
  name,
  size = 'md',
}) => {
  return (
    <span
      className={`flag-box flag-${size}`}
      role="img"
      aria-label={`${name}の国旗`}
      title={name}
    >
      <span className={`fi fi-${code.toLowerCase()}`} />
    </span>
  );
};

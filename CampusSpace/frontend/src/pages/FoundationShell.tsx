import React from 'react';

interface PageContainerProps {
  title?: string;
}

export const FoundationShell: React.FC<PageContainerProps> = ({ title }) => {
  return (
    <section
      aria-label={title || 'Page'}
      className="mx-auto max-w-6xl px-4 py-8"
    />
  );
};

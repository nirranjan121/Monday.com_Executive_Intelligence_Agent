import React from 'react';

/**
 * FormattedText Component
 * Parses raw Markdown text (**bold**, bullet points, line breaks) into clean HTML elements
 * to ensure no raw '**' syntax appears in the chat UI.
 */
export default function FormattedText({ text }) {
  if (!text) return null;

  // Split by line breaks first
  const lines = text.split('\n');

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
      {lines.map((line, lIdx) => {
        if (!line.trim()) return <div key={lIdx} style={{ height: '6px' }} />;

        // Helper to parse **bold** inside a line
        const parts = line.split(/(\*\*.*?\*\*)/g);

        const renderedLine = parts.map((part, pIdx) => {
          if (part.startsWith('**') && part.endsWith('**')) {
            return (
              <strong key={pIdx} style={{ color: '#ffffff', fontWeight: 700 }}>
                {part.slice(2, -2)}
              </strong>
            );
          }
          return part;
        });

        // Bullet line handling
        if (line.trim().startsWith('•') || line.trim().startsWith('-')) {
          return (
            <div key={lIdx} style={{ display: 'flex', gap: '8px', paddingLeft: '8px', margin: '2px 0' }}>
              <span style={{ color: '#3b82f6', fontWeight: 700 }}>•</span>
              <div>{renderedLine}</div>
            </div>
          );
        }

        return <div key={lIdx}>{renderedLine}</div>;
      })}
    </div>
  );
}

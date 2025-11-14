import React from 'react';
import Editor from 'react-simple-code-editor';
import Prism from 'prismjs';
import 'prismjs/components/prism-clike';
import 'prismjs/components/prism-javascript';
import 'prismjs/components/prism-markup';
import 'prismjs/components/prism-jsx';
import 'prismjs/themes/prism-okaidia.css';
import type { Tab } from '../App';

interface CodeEditorProps {
  code: string;
  onCodeChange: (newCode: string) => void;
  language: Tab;
}

export const CodeEditor: React.FC<CodeEditorProps> = ({ code, onCodeChange, language }) => {
  const highlightCode = (code: string) => {
    if (language === 'react' && Prism.languages.jsx) {
      return Prism.highlight(code, Prism.languages.jsx, 'jsx');
    }
    if (language === 'html' && Prism.languages.markup) {
      return Prism.highlight(code, Prism.languages.markup, 'markup');
    }
    return code; // fallback if language not loaded
  };

  return (
    <div className="w-full h-full flex flex-col bg-gray-800 code-editor-container">
      <div className="flex-shrink-0 p-2 bg-gray-900 text-xs text-gray-400 font-semibold border-b border-gray-700">
        EDITOR
      </div>
      <div className="flex-1 overflow-auto" style={{ backgroundColor: '#272822' }}>
        <Editor
          value={code}
          onValueChange={onCodeChange}
          highlight={highlightCode}
          padding={16}
          style={{
            fontFamily: 'monospace',
            fontSize: '0.875rem',
            lineHeight: '1.5rem',
            minHeight: '100%',
          }}
          preClassName={`language-${language === 'react' ? 'jsx' : 'markup'}`}
          spellCheck="false"
          autoCapitalize="off"
          autoComplete="off"
          autoCorrect="off"
        />
      </div>
    </div>
  );
};

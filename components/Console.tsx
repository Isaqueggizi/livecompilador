import React, { useEffect, useRef } from 'react';
import type { Log } from '../App';

interface ConsoleProps {
  logs: Log[];
  onClear: () => void;
}

const LogMessage: React.FC<{ log: Log }> = React.memo(({ log }) => {
  const getLogColor = (level: Log['level']) => {
    switch (level) {
      case 'error': return 'text-red-400';
      case 'warn': return 'text-yellow-400';
      case 'info': return 'text-blue-400';
      default: return 'text-gray-300';
    }
  };

  const formatArg = (arg: any) => {
    if (typeof arg === 'object' && arg !== null) {
      return JSON.stringify(arg, null, 2);
    }
    return String(arg);
  };

  return (
    <div className={`flex items-start p-2 border-b border-gray-700/50 ${getLogColor(log.level)}`}>
      <span className="text-gray-500 mr-3 select-none">{log.timestamp}</span>
      <div className="flex-1 flex flex-wrap gap-x-2">
        {log.args.map((arg, index) => (
          <pre key={index} className="whitespace-pre-wrap break-words">{formatArg(arg)}</pre>
        ))}
      </div>
    </div>
  );
});

export const Console: React.FC<ConsoleProps> = ({ logs, onClear }) => {
  const consoleEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    consoleEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  return (
    <div className="w-full h-full flex flex-col bg-[#1e1e1e]">
      <div className="flex-shrink-0 p-2 bg-gray-900 text-xs text-gray-400 font-semibold border-b border-gray-700 flex justify-between items-center">
        <span>CONSOLE</span>
        <button
          onClick={onClear}
          className="text-gray-400 hover:text-white transition-colors text-xs font-bold"
          title="Clear console"
        >
          CLEAR
        </button>
      </div>
      <div className="flex-1 overflow-y-auto font-mono text-sm p-2">
        {logs.length === 0 ? (
          <div className="text-gray-500 h-full flex items-center justify-center">
            Console output will appear here...
          </div>
        ) : (
          logs.map((log, index) => <LogMessage key={index} log={log} />)
        )}
        <div ref={consoleEndRef} />
      </div>
    </div>
  );
};

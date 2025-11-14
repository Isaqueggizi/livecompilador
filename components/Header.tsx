import React, { useState, useRef, useEffect } from 'react';
import type { Tab } from '../App';

interface HeaderProps {
  activeTab: Tab;
  setActiveTab: (tab: Tab) => void;
  isConsoleOpen: boolean;
  toggleConsole: () => void;
  onRun: () => void;
  onDownloadHtml: () => void;
  onDownloadZip: () => void;
  onNew: () => void;
  onSave: () => void;
  onOpenProjects: () => void;
  isSaving: boolean;
}

const CodeIcon: React.FC = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
  </svg>
);

const ReactIcon: React.FC = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2 animate-spin-slow" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
    <circle cx="12" cy="12" r="2" />
    <path d="M12 2v2m0 16v2m-9-9H1m18 0h-2m-1.9-6.9L4.2 4.2m13.7 13.7l-1.9-1.9M4.2 19.8l1.9-1.9m13.7-1.9l-1.9 1.9" />
    <ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(60 12 12)" />
    <ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(120 12 12)" />
  </svg>
);

const ConsoleIcon: React.FC<{ isOpen: boolean }> = ({ isOpen }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 transition-transform duration-200" style={{ transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)'}} fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
    </svg>
);

const RunIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
    </svg>
);

const DownloadIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd" />
    </svg>
);

const NewProjectIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 13h6m-3-3v6m5 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
    </svg>
);

const SaveIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
        <path d="M7.707 10.293a1 1 0 10-1.414 1.414l3 3a1 1 0 001.414 0l3-3a1 1 0 00-1.414-1.414L11 11.586V6a1 1 0 10-2 0v5.586L7.707 10.293zM5 3a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2V5a2 2 0 00-2-2H5z" />
    </svg>
);

const ProjectsIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
    </svg>
);


export const Header: React.FC<HeaderProps> = ({ 
  activeTab, setActiveTab, 
  isConsoleOpen, toggleConsole, 
  onRun, onDownloadHtml, onDownloadZip,
  onNew, onSave, onOpenProjects, isSaving
}) => {
  const [isDownloadOpen, setDownloadOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const getButtonClasses = (isActive: boolean, custom: string = "") => {
    const baseClasses = `flex items-center justify-center px-4 py-2 text-sm font-medium rounded-md transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 disabled:opacity-50 disabled:cursor-not-allowed ${custom}`;
    if (isActive) {
      return `${baseClasses} bg-indigo-600 text-white shadow-md`;
    }
    return `${baseClasses} text-gray-300 hover:bg-gray-700 hover:text-white`;
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDownloadOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [dropdownRef]);


  return (
    <header className="flex-shrink-0 bg-gray-800 border-b border-gray-700 p-2 sm:p-3 flex justify-between items-center">
      <div className="flex items-center">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-2 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 9l3 3-3 3m5 0h3M4 21h16a2 2 0 002-2V5a2 2 0 00-2-2H4a2 2 0 00-2 2v14a2 2 0 002 2z" />
        </svg>
        <div>
          <h1 className="text-lg sm:text-xl font-bold text-gray-100">Live Compiler</h1>
          <p className="text-xs text-gray-400 -mt-1">by Isaque Barboza Dev</p>
        </div>
      </div>
      <div className="flex items-center space-x-2 sm:space-x-4">
        <div className="flex items-center space-x-2 bg-gray-900 p-1 rounded-lg">
          <button onClick={() => setActiveTab('html')} className={getButtonClasses(activeTab === 'html', "min-w-[110px]")}>
            <CodeIcon />
            HTML/JS
          </button>
          <button onClick={() => setActiveTab('react')} className={getButtonClasses(activeTab === 'react', "min-w-[110px]")}>
            <ReactIcon />
            React
          </button>
        </div>

        <div className="h-6 w-px bg-gray-600 hidden sm:block"></div>
        
        <button onClick={onNew} className={getButtonClasses(false, 'px-3')} title="New Project"><NewProjectIcon /></button>
        <button onClick={onSave} disabled={isSaving} className={getButtonClasses(false, 'px-3')} title="Save Project">
            {isSaving ? (
              <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
            ) : <SaveIcon />}
        </button>
        <button onClick={onOpenProjects} className={getButtonClasses(false, 'px-3')} title="My Projects"><ProjectsIcon /></button>
        
        <div className="h-6 w-px bg-gray-600 hidden sm:block"></div>

        <button 
          onClick={onRun} 
          className={getButtonClasses(false, "bg-green-600 hover:bg-green-700 text-white focus:ring-green-500")}
          aria-label="Run Code"
          title="Run Code"
        >
          <RunIcon />
          <span className="hidden sm:inline">Run</span>
        </button>
        
        <div className="relative" ref={dropdownRef}>
          <button 
            onClick={() => setDownloadOpen(!isDownloadOpen)} 
            className={getButtonClasses(isDownloadOpen, 'px-3')}
            aria-label="Download options"
            title="Download options"
          >
            <DownloadIcon />
          </button>
          {isDownloadOpen && (
            <div className="absolute right-0 mt-2 w-48 bg-gray-700 rounded-md shadow-lg py-1 z-10">
              <button onClick={() => { onDownloadHtml(); setDownloadOpen(false); }} className="text-left w-full px-4 py-2 text-sm text-gray-200 hover:bg-indigo-500 hover:text-white">Download HTML</button>
              <button onClick={() => { onDownloadZip(); setDownloadOpen(false); }} className="text-left w-full px-4 py-2 text-sm text-gray-200 hover:bg-indigo-500 hover:text-white">Download as ZIP</button>
            </div>
          )}
        </div>

         <button 
          onClick={toggleConsole} 
          className={getButtonClasses(isConsoleOpen, 'px-3')}
          aria-label="Toggle Console"
          title="Toggle Console"
        >
          <ConsoleIcon isOpen={isConsoleOpen} />
        </button>
      </div>
    </header>
  );
};
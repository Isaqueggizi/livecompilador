
import React, { useState, useEffect, useCallback } from 'react';
import { Header } from './components/Header';
import { CodeEditor } from './components/CodeEditor';
import { Preview } from './components/Preview';
import { Console } from './components/Console';
import { ProjectsModal } from './components/ProjectsModal';
import { DEFAULT_HTML_CODE, DEFAULT_REACT_CODE } from './constants';
import JSZip from 'jszip';

export type Tab = 'html' | 'react';

export interface Log {
  level: 'log' | 'warn' | 'error' | 'info';
  args: any[];
  timestamp: string;
}

declare var Parse: any;

const CONSOLE_INJECT_SCRIPT = `
  <script>
    const _originalConsole = {};
    const methods = ['log', 'warn', 'error', 'info', 'debug'];
    methods.forEach(method => {
      _originalConsole[method] = console[method];
      console[method] = (...args) => {
        try {
          const serializedArgs = args.map(arg => {
            if (arg instanceof Error) {
              return { message: arg.message, stack: arg.stack };
            }
            if (typeof arg === 'object' && arg !== null) {
              // A simple cycle detection for JSON.stringify
              const cache = new Set();
              return JSON.parse(JSON.stringify(arg, (key, value) => {
                if (typeof value === 'object' && value !== null) {
                  if (cache.has(value)) {
                    return '[Circular]';
                  }
                  cache.add(value);
                }
                return value;
              }));
            }
            return arg;
          });
          window.parent.postMessage({
            source: 'iframe-console',
            level: method,
            args: serializedArgs,
          }, '*');
        } catch (e) {
           window.parent.postMessage({
            source: 'iframe-console',
            level: 'error',
            args: ['Could not serialize log arguments.', e.toString()],
          }, '*');
        }
        _originalConsole[method](...args);
      };
    });
    window.addEventListener('error', (e) => {
      console.error(e.message, e.filename, e.lineno, e.colno, e.error);
    });
    window.addEventListener('unhandledrejection', (e) => {
      console.error('Unhandled promise rejection:', e.reason);
    });
  <\/script>
`;

const App: React.FC = () => {
  const [htmlCode, setHtmlCode] = useState<string>(DEFAULT_HTML_CODE);
  const [reactCode, setReactCode] = useState<string>(DEFAULT_REACT_CODE);
  const [renderedHtmlCode, setRenderedHtmlCode] = useState<string>(DEFAULT_HTML_CODE);
  const [renderedReactCode, setRenderedReactCode] = useState<string>(DEFAULT_REACT_CODE);

  const [activeTab, setActiveTab] = useState<Tab>('react');
  const [isConsoleOpen, setIsConsoleOpen] = useState<boolean>(true);
  const [logs, setLogs] = useState<Log[]>([]);

  // Backend State
  const [isProjectsModalOpen, setIsProjectsModalOpen] = useState(false);
  const [projects, setProjects] = useState<any[]>([]);
  const [isLoadingProjects, setIsLoadingProjects] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [activeDeleteId, setActiveDeleteId] = useState<string | null>(null);
  const [projectsError, setProjectsError] = useState<string | null>(null);
  const [currentProjectId, setCurrentProjectId] = useState<string | null>(null);

  useEffect(() => {
    try {
        Parse.initialize("bacukw6kspmj2T0Zh3nXmMQb2scJFBkeqAz4nBN5", "oF3LZ0usKWlt5MXMgj85ZS6RVO9NZ7iI9yA5zUiR");
        Parse.serverURL = "https://parseapi.back4app.com/";
        
        const loginOrResumeAnonymous = async () => {
            if (Parse.User.current()) {
                return; // User already logged in or session resumed
            }
            try {
                if (typeof Parse.User.logInAnonymously === 'function') {
                    // Modern SDK (v1.10.0+)
                    await Parse.User.logInAnonymously();
                } else if (Parse.AnonymousUtils && typeof Parse.AnonymousUtils.logIn === 'function') {
                    // Legacy SDK (older than v1.10.0)
                    await new Promise((resolve, reject) => {
                        Parse.AnonymousUtils.logIn({
                            success: resolve,
                            error: (user: any, error: any) => reject(error),
                        });
                    });
                } else {
                    throw new Error("Anonymous login is not supported by the loaded Parse SDK version.");
                }
            } catch (error) {
                console.error("Failed to log in anonymous user", error);
                alert("Could not start a session. Saving/loading projects will be unavailable.");
            }
        };

        loginOrResumeAnonymous();

    } catch (e) {
        console.error("Parse SDK not loaded or failed to initialize.", e);
        alert("Backend services are unavailable.");
    }
  }, []);

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (event.data && event.data.source === 'iframe-console') {
        const newLog: Log = {
          level: event.data.level,
          args: event.data.args,
          timestamp: new Date().toLocaleTimeString(),
        };
        setLogs(prevLogs => [...prevLogs, newLog]);
      }
    };
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, []);

  const handleRun = () => {
    setLogs([]); // Clear logs on each run
    if (activeTab === 'html') {
      setRenderedHtmlCode(htmlCode);
    } else {
      setRenderedReactCode(reactCode);
    }
  };

  const handleFetchProjects = async () => {
      const currentUser = Parse.User.current();
      if (!currentUser) {
          alert("You are not logged in.");
          return;
      }
      setIsLoadingProjects(true);
      setProjectsError(null);
      try {
          const Project = Parse.Object.extend("Project");
          const query = new Parse.Query(Project);
          query.equalTo("author", currentUser);
          query.descending("updatedAt");
          const results = await query.find();
          setProjects(results.map(p => ({ id: p.id, ...p.attributes })));
      } catch (e: any) {
          console.error("Error fetching projects", e);
          setProjectsError(`Failed to fetch projects: ${e.message}`);
      } finally {
          setIsLoadingProjects(false);
      }
  };

  const handleSaveProject = async () => {
      const currentUser = Parse.User.current();
      if (!currentUser) {
          alert("You must be logged in to save.");
          return;
      }

      let projectName = '';
      if (!currentProjectId) {
          projectName = window.prompt("Enter a name for your project:");
          if (!projectName || projectName.trim().length === 0) return;
      }
      
      setIsSaving(true);
      try {
          let project;
          const Project = Parse.Object.extend("Project");
          if (currentProjectId) {
              const query = new Parse.Query(Project);
              project = await query.get(currentProjectId);
          } else {
              project = new Project();
              const acl = new Parse.ACL(currentUser);
              project.setACL(acl);
              project.set("author", currentUser);
              project.set("name", projectName);
          }

          project.set("htmlCode", htmlCode);
          project.set("reactCode", reactCode);
          project.set("activeTab", activeTab);

          const savedProject = await project.save();
          setCurrentProjectId(savedProject.id);
          alert(`Project '${savedProject.get('name')}' saved successfully!`);
      } catch (e: any) {
          console.error("Error saving project", e);
          alert(`Failed to save project: ${e.message}`);
      } finally {
          setIsSaving(false);
      }
  };
  
  const handleLoadProject = (project: any) => {
      setHtmlCode(project.htmlCode);
      setReactCode(project.reactCode);
      setActiveTab(project.activeTab);
      setCurrentProjectId(project.id);
      setIsProjectsModalOpen(false);
      
      // Automatically run the code after loading
      if (project.activeTab === 'html') {
          setRenderedHtmlCode(project.htmlCode);
      } else {
          setRenderedReactCode(project.reactCode);
      }
      setLogs([]);
      alert(`Project '${project.name}' loaded.`);
  };

  const handleDeleteProject = async (projectId: string) => {
      if (!window.confirm("Are you sure you want to delete this project? This cannot be undone.")) {
          return;
      }
      setActiveDeleteId(projectId);
      try {
          const Project = Parse.Object.extend("Project");
          const query = new Parse.Query(Project);
          const project = await query.get(projectId);
          await project.destroy();
          setProjects(prev => prev.filter(p => p.id !== projectId));
      } catch (e: any) {
          console.error("Error deleting project", e);
          alert(`Failed to delete project: ${e.message}`);
      } finally {
          setActiveDeleteId(null);
      }
  };

  const handleNewProject = () => {
      setHtmlCode(DEFAULT_HTML_CODE);
      setReactCode(DEFAULT_REACT_CODE);
      setRenderedHtmlCode(DEFAULT_HTML_CODE);
      setRenderedReactCode(DEFAULT_REACT_CODE);
      setActiveTab('react');
      setCurrentProjectId(null);
      setLogs([]);
  };

  const handleOpenProjectsModal = () => {
      setIsProjectsModalOpen(true);
      handleFetchProjects();
  }


  const createHtmlSourceDoc = useCallback((code: string) => `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <script src="https://cdn.tailwindcss.com"><\/script>
        ${CONSOLE_INJECT_SCRIPT}
      </head>
      <body>
        ${code}
      </body>
    </html>
  `, []);

  const createReactSourceDoc = useCallback((code: string) => `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <script src="https://cdn.tailwindcss.com"><\/script>
        <script src="https://unpkg.com/react@18/umd/react.development.js"><\/script>
        <script src="https://unpkg.com/react-dom@18/umd/react-dom.development.js"><\/script>
        <script src="https://unpkg.com/@babel/standalone/babel.min.js"><\/script>
        ${CONSOLE_INJECT_SCRIPT}
      </head>
      <body>
        <div id="root"></div>
        <script type="text/babel">
          try {
            const App = () => {
              ${code}
            };
            const container = document.getElementById('root');
            const root = ReactDOM.createRoot(container);
            root.render(<App />);
          } catch (error) {
            console.error(error);
            const container = document.getElementById('root');
            if (container) {
              container.innerHTML = '<div style="padding: 1rem; color: #ef4444; background-color: #1f2937; font-family: monospace; white-space: pre-wrap;">' + error.stack + '</div>';
            }
          }
        <\/script>
      </body>
    </html>
  `, []);
  
  const triggerDownload = (filename: string, content: string | Blob, contentType: string) => {
      const blob = content instanceof Blob ? content : new Blob([content], { type: contentType });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
  };
  
  const handleDownloadHtml = () => {
      const sourceDoc = activeTab === 'html' ? createHtmlSourceDoc(renderedHtmlCode) : createReactSourceDoc(renderedReactCode);
      triggerDownload('index.html', sourceDoc, 'text/html');
  };

  const handleDownloadZip = async () => {
      const zip = new JSZip();
      if (activeTab === 'html') {
          const scriptRegex = /<script>([\s\S]*?)<\/script>/;
          const match = renderedHtmlCode.match(scriptRegex);
          let htmlContent = renderedHtmlCode;
          let jsContent = '// Your JavaScript code here';

          if (match) {
              jsContent = match[1].trim();
              htmlContent = renderedHtmlCode.replace(scriptRegex, '<script src="script.js" defer><\/script>');
          }

          zip.file('index.html', createHtmlSourceDoc(htmlContent).replace(CONSOLE_INJECT_SCRIPT, ''));
          zip.file('script.js', jsContent);
      } else {
          const htmlContent = `
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>React App</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <script src="https://unpkg.com/react@18/umd/react.development.js"></script>
    <script src="https://unpkg.com/react-dom@18/umd/react-dom.development.js"></script>
    <script src="https://unpkg.com/@babel/standalone/babel.min.js"></script>
  </head>
  <body>
    <div id="root"></div>
    <script type="text/babel" src="App.js"></script>
  </body>
</html>`;
          const reactContent = `
const { useState, useEffect } = React;

const App = () => {
${renderedReactCode}
};

const container = document.getElementById('root');
const root = ReactDOM.createRoot(container);
root.render(<App />);`;
          zip.file('index.html', htmlContent);
          zip.file('App.js', reactContent);
      }

      const content = await zip.generateAsync({ type: 'blob' });
      triggerDownload('project.zip', content, 'application/zip');
  };

  const sourceDoc = activeTab === 'html' 
    ? createHtmlSourceDoc(renderedHtmlCode) 
    : createReactSourceDoc(renderedReactCode);

  const code = activeTab === 'html' ? htmlCode : reactCode;
  const onCodeChange = activeTab === 'html' ? setHtmlCode : setReactCode;

  return (
    <div className="flex flex-col h-screen bg-gray-900 text-white font-sans">
      <Header 
        activeTab={activeTab} 
        setActiveTab={setActiveTab}
        isConsoleOpen={isConsoleOpen}
        toggleConsole={() => setIsConsoleOpen(!isConsoleOpen)}
        onRun={handleRun}
        onDownloadHtml={handleDownloadHtml}
        onDownloadZip={handleDownloadZip}
        onNew={handleNewProject}
        onSave={handleSaveProject}
        onOpenProjects={handleOpenProjectsModal}
        isSaving={isSaving}
      />
      <main className="flex-1 flex flex-col lg:flex-row overflow-hidden">
        <div className="flex-1 flex flex-col lg:w-3/5 overflow-hidden">
          <div className="flex-1 min-h-0">
            <CodeEditor code={code} onCodeChange={onCodeChange} language={activeTab} />
          </div>
          <div className={`
            flex-shrink-0 flex flex-col border-t-2 border-gray-700
            transition-all duration-300 ease-in-out
            ${isConsoleOpen ? 'h-2/5' : 'h-0 border-transparent overflow-hidden'}
          `}>
            <Console logs={logs} onClear={() => setLogs([])} />
          </div>
        </div>
        <div className="flex-1 flex items-center justify-center p-4 bg-gray-800/50 lg:w-2/5 lg:border-l border-gray-700">
           <Preview sourceDoc={sourceDoc} />
        </div>
      </main>
      <ProjectsModal
        isOpen={isProjectsModalOpen}
        onClose={() => setIsProjectsModalOpen(false)}
        projects={projects}
        onLoad={handleLoadProject}
        onDelete={handleDeleteProject}
        isLoading={isLoadingProjects}
        error={projectsError}
        activeDeleteId={activeDeleteId}
      />
    </div>
  );
};

export default App;
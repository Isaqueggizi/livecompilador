import React from 'react';

// A smaller spinner for inline use
const InlineSpinner: React.FC = () => (
    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
);


const Spinner: React.FC = () => (
  <div className="flex justify-center items-center p-8">
    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-400"></div>
  </div>
);

const TrashIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
    </svg>
);


interface ProjectsModalProps {
  isOpen: boolean;
  onClose: () => void;
  projects: any[];
  onLoad: (project: any) => void;
  onDelete: (projectId: string) => Promise<void>;
  isLoading: boolean;
  error: string | null;
  activeDeleteId: string | null;
}

export const ProjectsModal: React.FC<ProjectsModalProps> = ({ isOpen, onClose, projects, onLoad, onDelete, isLoading, error, activeDeleteId }) => {
  if (!isOpen) return null;

  const handleDelete = async (e: React.MouseEvent, projectId: string) => {
      e.stopPropagation();
      await onDelete(projectId);
  }

  return (
    <div 
      className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50"
      onClick={onClose}
    >
      <div 
        className="bg-gray-800 rounded-lg shadow-xl w-full max-w-2xl max-h-[80vh] flex flex-col"
        onClick={e => e.stopPropagation()}
        style={{ animation: 'fade-in-scale 0.2s ease-out forwards' }}
      >
        <header className="flex justify-between items-center p-4 border-b border-gray-700">
          <h2 className="text-xl font-bold text-white">My Projects</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-white text-2xl leading-none">&times;</button>
        </header>
        
        <main className="flex-1 overflow-y-auto p-4">
          {isLoading ? (
            <Spinner />
          ) : error ? (
            <div className="text-red-400 bg-red-900/50 p-4 rounded text-center">{error}</div>
          ) : projects.length === 0 ? (
            <div className="text-gray-400 text-center py-8">
              <p>You haven't saved any projects yet.</p>
              <p className="text-sm mt-2">Click the 'Save' button in the header to get started.</p>
            </div>
          ) : (
            <ul className="space-y-2">
              {projects.map(project => (
                <li 
                  key={project.id}
                  className="bg-gray-700 hover:bg-gray-600 rounded-md p-3 flex justify-between items-center cursor-pointer transition-colors duration-200"
                  onClick={() => onLoad(project)}
                >
                  <div>
                    <span className="font-semibold text-white">{project.name}</span>
                    <span className={`ml-3 text-xs font-mono px-2 py-1 rounded-full ${project.activeTab === 'react' ? 'bg-cyan-800 text-cyan-200' : 'bg-orange-800 text-orange-200'}`}>
                      {project.activeTab}
                    </span>
                  </div>
                  <div className="flex items-center space-x-2">
                     <button 
                       onClick={(e) => handleDelete(e, project.id)}
                       disabled={!!activeDeleteId}
                       className="text-gray-400 hover:text-red-400 p-2 rounded-full transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                       title="Delete Project"
                     >
                        {activeDeleteId === project.id ? <InlineSpinner /> : <TrashIcon />}
                     </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </main>
      </div>
      <style>{`
        @keyframes fade-in-scale {
          from { transform: scale(0.95); opacity: 0; }
          to { transform: scale(1); opacity: 1; }
        }
      `}</style>
    </div>
  );
};
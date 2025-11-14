
import React from 'react';

interface PreviewProps {
  sourceDoc: string;
}

export const Preview: React.FC<PreviewProps> = ({ sourceDoc }) => {
  return (
    <div className="w-full max-w-[380px] aspect-[9/19.5] bg-black border-8 border-gray-700 rounded-[40px] shadow-2xl overflow-hidden flex flex-col">
      <div className="w-full h-8 bg-black flex justify-center items-center flex-shrink-0">
        <div className="w-1/3 h-6 bg-gray-900 rounded-b-xl flex justify-center items-center">
            <div className="w-12 h-1 bg-gray-700 rounded-full"></div>
        </div>
      </div>

      <iframe
        srcDoc={sourceDoc}
        title="preview"
        sandbox="allow-scripts allow-modals"
        className="w-full flex-1 bg-white"
        key={sourceDoc} 
      />
      
      <div className="w-full h-8 bg-black flex justify-center items-end pb-2 flex-shrink-0">
        <div className="w-32 h-1.5 bg-gray-600 rounded-full"></div>
      </div>
    </div>
  );
};

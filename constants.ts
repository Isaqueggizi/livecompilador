
export const DEFAULT_HTML_CODE = `<!-- Tailwind CSS is available -->
<div class="p-6 bg-gray-100 h-screen flex flex-col items-center justify-center font-sans">
  <h1 class="text-4xl font-bold text-blue-600 mb-4">
    Hello, World!
  </h1>
  <p class="text-gray-700 text-lg mb-6">
    Edit this code to see changes live.
  </p>
  <button id="myButton" class="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded">
    Click Me
  </button>
</div>

<script>
  const button = document.getElementById('myButton');
  button.addEventListener('click', () => {
    alert('JavaScript is working!');
  });
<\/script>
`;

export const DEFAULT_REACT_CODE = `// React and ReactDOM are available
// You can use hooks like useState, useEffect, etc.
const { useState } = React;

// Write the body of your component here.
// Don't declare 'const App = () => ...'
// Just start with the hooks and return the JSX.

const [count, setCount] = useState(0);

return (
  <div className="p-6 bg-gray-800 text-white h-screen flex flex-col items-center justify-center font-sans">
    <h1 className="text-4xl font-bold text-teal-400 mb-4">
      Hello, React!
    </h1>
    <p className="text-gray-300 text-lg mb-6">
      You clicked {count} times
    </p>
    <button 
      onClick={() => setCount(count + 1)}
      className="bg-teal-500 hover:bg-teal-600 text-white font-bold py-2 px-4 rounded transition-colors duration-300"
    >
      Click Me
    </button>
  </div>
);
`;

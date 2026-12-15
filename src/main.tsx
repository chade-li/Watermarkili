import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './styles/index.css';

const root_element = document.getElementById('root');
if (!root_element) {
  throw new Error('未找到 #root 挂载点，页面结构可能被破坏');
}

createRoot(root_element).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

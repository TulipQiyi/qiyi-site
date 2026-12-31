import { createRoot } from 'react-dom/client';
import App from './App';
import type { Language } from './types';
import './styles/index.css';

const language: Language = document.documentElement.lang.startsWith('en') ? 'en' : 'zh';
const root = document.getElementById('root');
if (root) createRoot(root).render(<App language={language} />);

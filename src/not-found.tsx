import { createRoot } from 'react-dom/client';
import NotFound from './NotFound';
import './styles/not-found.css';

const root = document.getElementById('root');
if (root) createRoot(root).render(<NotFound />);

import '@quirk-ui/react/styles.css';
import './app.css';
import { createRoot } from 'react-dom/client';
import { Demo } from '../components/demo';

createRoot(document.getElementById('root')!).render(<Demo />);

import '@fontsource/inter/400.css';
import '@fontsource/inter/600.css';
import { RTL } from '../shared/i18n';
import { registerTools } from '../shared/webmcp';
import './home.css';
import { homeTools } from './tools';

if (RTL) await import('@fontsource/vazirmatn/400.css');
await registerTools(homeTools());

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
// Shared styles come first, so that a component's own styles can override them.
import './styles/tokens.css';
import './styles/base.css';
import './styles/shared.css';
import { startLocale } from './i18n';
import { App } from './App';
import { TooltipProvider } from './components/Tooltip';
import { CustomsDataProvider } from './state/CustomsDataContext';
import { ExplorerProvider } from './state/ExplorerContext';

startLocale();

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ExplorerProvider>
      <CustomsDataProvider>
        <TooltipProvider>
          <App />
        </TooltipProvider>
      </CustomsDataProvider>
    </ExplorerProvider>
  </StrictMode>,
);

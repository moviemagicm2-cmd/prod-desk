import { StrictMode, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './theme.css';
import './site/site.css';
import './tool/tool.css';
import './motion.css';
import { usePath } from './site/Shell.jsx';
import Home from './site/Home.jsx';
import ToolApp from './tool/ToolApp.jsx';
import { ProductionProvider } from './tool/store.jsx';

function Router() {
  const path = usePath();
  if (path === '/app') {
    return (
      <ProductionProvider>
        <ToolApp />
      </ProductionProvider>
    );
  }
  return <Home />;
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Router />
  </StrictMode>
);

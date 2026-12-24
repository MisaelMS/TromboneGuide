import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App as AntApp, ConfigProvider, theme } from 'antd';
import ptBR from 'antd/locale/pt_BR';
import { HashRouter } from 'react-router';
import App from './App.tsx';

// cor de metal (latão) do trombone
const BRASS = '#d4a017';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ConfigProvider
      locale={ptBR}
      theme={{ algorithm: theme.darkAlgorithm, token: { colorPrimary: BRASS, colorInfo: BRASS } }}
    >
      <AntApp>
        {/* HashRouter (#/tom): o GitHub Pages não sabe redirecionar rotas para o index.html */}
        <HashRouter>
          <App />
        </HashRouter>
      </AntApp>
    </ConfigProvider>
  </StrictMode>,
);

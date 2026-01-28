import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { CustomAuth0Provider } from "./context/Auth0Provider.jsx";
import './styles/index.css'
import './styles/global-cyberpunk.css'
import App from './App.jsx'
import {AuthProvider} from "./context/AuthContext.jsx";

createRoot(document.getElementById('root')).render(
  <StrictMode>

          <CustomAuth0Provider>
              <App />
          </CustomAuth0Provider>

  </StrictMode>,
);

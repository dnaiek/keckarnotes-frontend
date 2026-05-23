import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.tsx'
import { AuthProvider } from './context/AuthContext.tsx'
// Por ahora dejamos el index.css por defecto de Vite
import './index.css' 

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    {/* Envolvemos App para que el estado global fluya por todo el software */}
    <AuthProvider>
      <App />
    </AuthProvider>
  </React.StrictMode>,
)
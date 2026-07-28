import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './index.css'
import { applySavedTheme } from './hooks/useTheme'
import { maybeNotifyOnOpen } from './lib/reminders'

// Aplica o tema salvo antes de montar (evita "flash" branco no modo escuro)
applySavedTheme()

// Fallback do lembrete: se hoje ainda nao lembrou e ja passou das 6h,
// notifica ao abrir o app (para navegadores sem sync em segundo plano)
maybeNotifyOnOpen()

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode><App /></React.StrictMode>
)

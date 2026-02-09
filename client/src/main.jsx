import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App.jsx'
import './index.css'
import { Toaster } from 'react-hot-toast'
import axios from 'axios'
axios.defaults.baseURL = "https://iet-dating-backend.onrender.com"; 
axios.defaults.withCredentials = true;

ReactDOM.createRoot(document.getElementById('root')).render(
    <React.StrictMode>
        <BrowserRouter>
            <App />
            <Toaster
                position="top-center"
                toastOptions={{
                    duration: 3000,
                    style: {
                        background: '#fff',
                        color: '#1F2937',
                        borderRadius: '12px',
                        boxShadow: '0 4px 20px rgba(233, 30, 99, 0.15)',
                    },
                    success: {
                        iconTheme: {
                            primary: '#10B981',
                            secondary: '#fff',
                        },
                    },
                    error: {
                        iconTheme: {
                            primary: '#E91E63',
                            secondary: '#fff',
                        },
                    },
                }}
            />
        </BrowserRouter>
    </React.StrictMode>,
)

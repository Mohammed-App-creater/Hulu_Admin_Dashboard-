import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React, { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App';
class RootErrorBoundary extends React.Component {
    constructor() {
        super(...arguments);
        this.state = { error: null };
    }
    static getDerivedStateFromError(error) {
        return { error };
    }
    render() {
        if (this.state.error) {
            return (_jsxs("div", { style: {
                    padding: 40,
                    fontFamily: 'monospace',
                    color: 'red',
                    background: '#fff',
                }, children: [_jsx("h2", { children: "App crashed:" }), _jsx("pre", { children: this.state.error.message }), _jsx("pre", { children: this.state.error.stack })] }));
        }
        return this.props.children;
    }
}
createRoot(document.getElementById('root')).render(_jsx(RootErrorBoundary, { children: _jsx(StrictMode, { children: _jsx(App, {}) }) }));

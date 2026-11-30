// Comments for this file are in CODE_NOTES.md under "vite.config.ts".
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const backend = process.env.API_URL ?? 'http://localhost:3000';

export default defineConfig({
    plugins: [react({
        babel: {
            plugins: [['babel-plugin-react-compiler', { target: '19' }]],
        },
    })],
    server: {
        proxy: {
            '/api': { target: backend },
            '/images': { target: backend },
        },
    },
});

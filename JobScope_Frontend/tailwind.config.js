/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                primary: {
                    DEFAULT: '#6366f1',
                    hover: '#4f46e5',
                },
                secondary: '#3b82f6',
                accent: '#10b981',
                background: '#f8fafc',
                foreground: '#0f172a',
                card: '#ffffff',
                'card-foreground': '#1e293b',
                muted: '#64748b',
                'muted-foreground': '#94a3b8',
                border: '#e2e8f0',
                input: '#f1f5f9',
            },
            borderRadius: {
                lg: '12px',
            }
        },
    },
    plugins: [],
}

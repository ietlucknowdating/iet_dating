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
                    pink: '#E91E63',
                    rose: '#FF4081',
                    deep: '#C2185B',
                    light: '#FCE4EC',
                },
                admin: {
                    blue: '#3B82F6',
                },
                success: '#10B981',
                warning: '#F59E0B',
            },
            fontFamily: {
                poppins: ['Poppins', 'sans-serif'],
                inter: ['Inter', 'sans-serif'],
                dancing: ['Dancing Script', 'cursive'],
            },
            animation: {
                'pulse-heart': 'pulseHeart 1.5s ease-in-out infinite',
                'float': 'float 3s ease-in-out infinite',
                'heartbeat': 'heartbeat 1s ease-in-out infinite',
            },
            keyframes: {
                pulseHeart: {
                    '0%, 100%': { transform: 'scale(1)' },
                    '50%': { transform: 'scale(1.1)' },
                },
                float: {
                    '0%, 100%': { transform: 'translateY(0)' },
                    '50%': { transform: 'translateY(-10px)' },
                },
                heartbeat: {
                    '0%': { transform: 'scale(1)' },
                    '14%': { transform: 'scale(1.3)' },
                    '28%': { transform: 'scale(1)' },
                    '42%': { transform: 'scale(1.3)' },
                    '70%': { transform: 'scale(1)' },
                },
            },
        },
    },
    plugins: [],
}

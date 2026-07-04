/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        // 深海军蓝 — 顶部导航
        navy: {
          50: '#EAF0F8',
          100: '#C7D6EA',
          500: '#1B3A5B',
          700: '#102A43',
          800: '#0C2238',
          900: '#08182A',
        },
        // 亮蓝色 — 主色
        brand: {
          50: '#E8F1FF',
          100: '#D0E3FF',
          200: '#9CC4FF',
          300: '#5E9DFF',
          400: '#3A82F6',
          500: '#1E66F0',
          600: '#1556D8',
          700: '#1045AE',
        },
        // 暖白色背景
        warm: {
          50: '#FDFCFA',
          100: '#FAF8F3',
          200: '#F4F1E9',
          300: '#EBE6DA',
        },
        // 状态色
        risk: {
          high: '#DC3D43',
          mid: '#E89B2C',
          low: '#3AAE67',
          info: '#1E66F0',
        },
        // 边框 / 文字
        ink: {
          900: '#0F1F33',
          700: '#2B3A4F',
          500: '#5A6B82',
          400: '#8497AE',
          300: '#AEB9C8',
        },
        line: '#E5E8EE',
      },
      boxShadow: {
        card: '0 1px 2px rgba(15, 31, 51, 0.04), 0 4px 12px rgba(15, 31, 51, 0.05)',
        cardHover: '0 2px 4px rgba(15, 31, 51, 0.06), 0 8px 24px rgba(15, 31, 51, 0.09)',
        nav: '0 1px 0 rgba(255,255,255,0.05) inset, 0 2px 8px rgba(0,0,0,0.18)',
      },
      borderRadius: {
        xl2: '14px',
      },
      fontFamily: {
        sans: [
          'Inter',
          '"PingFang SC"',
          '"Microsoft YaHei"',
          'system-ui',
          '-apple-system',
          'Segoe UI',
          'Roboto',
          'sans-serif',
        ],
        mono: ['"JetBrains Mono"', 'Menlo', 'Consolas', 'monospace'],
      },
    },
  },
  plugins: [],
}

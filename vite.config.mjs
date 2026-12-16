import tailwind from '@tailwindcss/vite'
export default {plugins:[tailwind()],test:{include:['*.test.jsx'],environment:'jsdom'}}

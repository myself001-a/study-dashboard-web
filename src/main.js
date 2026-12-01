import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'

// 引入抽离的全局样式文件
import './assets/styles/main.css'

const app = createApp(App)

app.use(createPinia())
app.mount('#app')
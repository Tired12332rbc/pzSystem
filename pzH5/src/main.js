import { createApp } from 'vue'
// import './style.css'
import App from './App.vue'
import router from './router'
import api from './api'

const app = createApp(App)

app.config.globalProperties.$api = api

router.beforeEach((to,form) => {
    if(to.path !== '/login'){
        if(!localStorage.getItem('h5_token')){
            return '/login'
        }
    }
})

app.use(router)
app.mount('#app')

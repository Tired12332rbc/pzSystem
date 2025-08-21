import { createApp } from 'vue'
import './style.css'
import App from './App.vue'
import router from './router'
import * as ElementPlusIconsVue from '@element-plus/icons-vue'
import store from './store'
import panelHead from './components/panelHead.vue'

//刷新后动态路由添加
const localData = localStorage.getItem('pz_v3pz')
store.commit('dynamicMenu',JSON.parse(localData).menu.routerList)
store.state.menu.routerList.forEach(item => {
    router.addRoute('main',item)
});
//登陆之前（token不存在的时候）不能进入首页,需添加路由守卫
router.beforeEach((to,from) => {
  const token = localStorage.getItem('pz_token')
  if(!token && to.path !== '/login'){
    router.push('/login')
  }else if (token && to.path === '/login'){
    router.push('/')
  }else{
    return true
  }
})


const app = createApp(App)
for (const [key, component] of Object.entries(ElementPlusIconsVue)) {
  app.component(key, component)
}

app.component('panelHead',panelHead)

app.use(router) 
app.use(store)
app.mount('#app')



const localData = localStorage.getItem('pz_v3pz')

const state = localData ? localData.menu :{
    isCollapse:false,
    selectMenu:[],
    routerList:[],
    menuActive:'1-1'
}
const mutations = {
    collapseMenu(state) {
        state.isCollapse = !state.isCollapse
    },
    addMenu (state,payload){
        if (state.selectMenu.findIndex(item => item.path === payload.path) === -1){
            state.selectMenu.push(payload)
        }
    },
    closeMenu (state,payload) {
        //找到索引值
        const index = state.selectMenu.findIndex(item => item.name === payload.name)
        state.selectMenu.splice(index,1)
    },
    dynamicMenu(state,payload){
        //通过glob导入文件
    const modules = import.meta.glob('../views/**/**/*.vue')
        function routerSet(router){
            router.forEach(route => {
                //判断该路径页面component属性有无子菜单，拼接路由数据
                if (!route.children){
                    const url = `../views${route.meta.path}/index.vue`
                    //拿到获取的vue组件
                    route.component =  modules[url]
                }else{
                    routerSet(route.children)
                }
            });
        }
        routerSet(payload)
        //拿到完整的路由数据
        state.routerList = payload
    },
    updateMenuActive(state,payload) {
        state.menuActive = payload
    }
}

export default {
    state,
    mutations
}
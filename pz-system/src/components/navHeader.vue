<template>
  <div class="header-container">
    <div class="header-left flex-box">
        <el-icon class="icon" size="20" @click="store.commit('collapseMenu')"><Fold /></el-icon>
        <ul class="flex-box">
          <li 
          v-for="(item,index) in selectMenu" 
          :key="item.path"
          :class="{selected: route.path === item.path}"
          class="tab flex-box"
          >
        <el-icon class="icon" size="12" ><component :is="item.icon"/></el-icon>
        <router-link class="text flex-box" :to="{path: item.path}">
          {{ item.name }}
        </router-link>
        <el-icon class="close" size="12" @click="closeTab(item,index)" ><Close /></el-icon>
      </li>
        </ul>
    </div>
    <div class="header-right ">
        <el-dropdown @command="handleClick">
            <div class="el-dropdown-link flex-box">
                <el-avatar
                    :src="userInfo.avatar"
                    />
                    <p class="user-name">{{userInfo.name}}</p>  
    </div>
    <template #dropdown>
      <el-dropdown-menu>
        <el-dropdown-item command="cancel">退出</el-dropdown-item>
      </el-dropdown-menu>
    </template>
  </el-dropdown>
    </div>
  </div>
</template>

<script setup>
import { useStore } from 'vuex';
import { computed } from 'vue';
import { useRoute,useRouter } from 'vue-router';



const store = useStore()
const selectMenu = computed(() => store.state.menu.selectMenu)
const route = useRoute()
const router = useRouter()
const userInfo = JSON.parse(localStorage.getItem('pz_userInfo'))

//关闭tab
const closeTab = (item,index) => {
  store.commit('closeMenu',item)
  //删除非当前页
  if(route.path !== item.path){
    return
  }
  //删除当前页
  const selectMenuData = selectMenu.value  
    
    //删除位于最后的当前页
    if(index === selectMenuData.length){
      //如果只有一个元素,删除后没有元素，进行路由跳转router
      if(!selectMenuData){
        router.push('/')
      }//多个元素，删除后索引进一位
      else {
        router.push({
          path: selectMenuData[index - 1].path
        })
      }
    }//删除位于中间的当前页
    else {
      router.push({
        path:selectMenuData[index].path
      })
    }
}

//
const handleClick = (command) => {
  if(command === 'cancel'){
    //登出的逻辑:删除缓存的用户数据
    localStorage.removeItem('pz_token')
    localStorage.removeItem('pz_userInfo')
    localStorage.removeItem('pz_v3pz')

    //路由跳转
    // window.location.href = window.location.origin
    
     router.push('/login');
}
}
</script>

<style lang="less" scoped>

.flex-box {
    display: flex;
    align-items: center;
    height: 100%;
}
.header-container{
    display: flex;
    justify-content: space-between;
    align-items: center;
    height: 100%;
    background-color: #fff;
    padding-right: 25px;
    .header-left{
       height: 100%;
        .icon{
            width: 45px;
            height: 100%;
        }
        .icon:hover {
            background-color: #f5f5f5;
            cursor: pointer;//鼠标变小手
        }
        .tab {
          padding: 0 10px;
          height: 100%;

          .text {
            margin-left: 0 5px;
          }
          
          .close {
            //控制元素的可见性
            visibility: hidden;
          }
          &.selected{
            a{
              color: #409eff;
            }
            i{color: #409eff;}
            background-color: #f5f5f5;
          }
        }
        .tab:hover {
          background-color: #f5f5f5;
          
          .close {
            visibility: visible;
            cursor: pointer;
            color: #000;
            margin-left: 5px;
          }
           &.selected{
            a{
              color: #409eff;
            }
            i{color: #409eff;}
            background-color: #f5f5f5;
          }
        }
        .icon:hover {
            background-color: #f5f5f5;
            cursor: pointer;
        }
        a {
          height: 100%;
          color: #333;
          font-size: 15px;
        }
    }
}
.header-right {
        .user-name {
        margin-left: 10px;
    }
    }
</style>

<template>
  <panel-head :route="route"/>
  <div class="btns">
  <el-button :icon="Plus" size="small" type="primary" @click="open(null)">新建</el-button>
  </div>
  <el-table :data="tableData.list" style="width: 100%;">
    <el-table-column prop="id" label="id" />
    <el-table-column prop="name" label="昵称" />
    <el-table-column prop="permissionName" label="菜单权限" width="500px"/>
    <el-table-column label="操作">
      <template #default="scoped">
        <el-button type="primary" @click="open(scoped.row)">编辑</el-button>
      </template>
    </el-table-column>
  </el-table>
  <div class="pagination-info">
  <el-pagination
      v-model:current-page="paginationData.pageNum"
      :page-size="paginationData.pageSize"
      :background="false"
      size="small"
      layout="total, prev, pager, next"
      :total="tableData.total"
      @size-change="handleSizeChange"
      @current-change="handleCurrentChange"
  ></el-pagination>
  </div>
  <el-dialog 
  v-model="dialogFormVisable"
  :before-close="beforeClose"
  title="添加权限"
  width="500"
  
  >
    <el-form ref="formRef" label-width="100px" label-position="left" :model="form" :rules="rules">
      <el-form-item prop="id" v-show="false">
        <el-input v-model="form.id"></el-input>
      </el-form-item>
      <el-form-item prop="name" label="名称">
        <el-input v-model="form.name" placeholder="请填写权限名称"></el-input> 
      </el-form-item>
      <el-form-item prop="permissions" label="权限">
        <el-tree 
        :data="permissionsData"
        style="max-width: 600px;"
        node-key="id"
        ref="treeRef"
        show-checkbox
        :default-checked-keys="defaultKeys"
        :default-expanded-keys="[2]"  
        />
      </el-form-item>
    </el-form>
    <template #footer>
      <div class="dialog-footer">
          <el-button type="primary" @click="confirm(formRef)">确认</el-button>
      </div>
        </template>

  </el-dialog>
</template>

<script setup>
import {ref,reactive,onMounted,nextTick} from 'vue'
import { userGetmenu,userSetMenu,menuList} from '../../../api'
import { Plus } from '@element-plus/icons-vue'
import { useRoute } from 'vue-router'

const route = useRoute()



//form数据
const form = reactive({
  id:'',
  name:'',
  permissions:''
})


//
onMounted(()=> {
  // 获取菜单数据
  userGetmenu().then(({ data }) => {
        console.log(data);
        permissionsData.value = data.data
    })
    getListData()
})
//菜单权限列表
const paginationData = reactive({
    pageNum: 1,
    pageSize: 10
})
//分页函数
const handleSizeChange = (val) => {
  paginationData.pageSize = val
  getListData()
}
const handleCurrentChange = (val) => {
  paginationData.pageNum = val
  getListData()
}
//列表数据
const tableData = reactive({
   list:[],
   total:0
})

//打开编辑弹窗
const open = (rowData = {}) => {
  dialogFormVisable.value = true
   nextTick(() => {
  if(rowData){
    Object.assign(form,{id:rowData.id , name:rowData.name})
    treeRef.value.setCheckedKeys(rowData.permission)
  }
})
}

//请求列表
const getListData = () => {
  menuList(paginationData).then(({data}) => {
    const {list,total} = data.data
    tableData.list = list
    tableData.total = total
  })
}

//表单校验
const rules = reactive({
  name:[{required: true ,trigger:'blur',message:'请输入权限'}]
})


//树形权限数据
const permissionsData = ref([])

//权限默认数据
const defaultKeys = [4,5]
const treeRef = ref()

const formRef = ref()




//弹窗隐藏
const dialogFormVisable = ref(false)
//弹窗关闭
const beforeClose = () => {
  dialogFormVisable.value = false
  formRef.value.resetFields()
  treeRef.value.setCheckedKeys(defaultKeys)

}

//表单提交
const confirm = async(formEl) => {
  if (!formEl) return
  await formEl.validate((valid,fields)=>{
    if(valid){
      //获取选择的数据
      const permissions = JSON.stringify(treeRef.value.getCheckedKeys())
      userSetMenu({name:form.name,id:form.id,permissions}).then(({data}) => {
        // console.log(data);
        beforeClose()
        getListData()

        
      })
    }else{
      console.log('error submit!', fields)
    }
  })
}
</script>

<style scoped>
.btns {
    padding: 10px 0 10px 10px;
    background-color: #fff;
}
</style>

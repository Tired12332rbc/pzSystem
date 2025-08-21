<template>
    <panel-head :route="route"/>
    <el-table :data="tableData.list" style="width: 100%;">
        <el-table-column prop="id" label="id" />
        <el-table-column prop="name" label="昵称" />
        <el-table-column prop="permissions_id" label="所属组别">
            <template #default="scoped">
                {{ permissionName(scoped.row.permissions_id) }}
            </template>
        </el-table-column>
        <el-table-column prop="mobile" label="电话号码" />
        <el-table-column prop="active" label="状态" >
            <template #default="scoped">
                <el-tag :type="scoped.row.active ? 'success' : 'danger'">{{ scoped.row.active ? '正常' : '失效' }}</el-tag>
            </template>
        </el-table-column>
        <el-table-column prop="create_time" label="创建时间" >
            <template #default="scope">
                <div class="flex-box">
                    <el-icon><Clock /></el-icon>
                    <span style="margin-left: 10px;">{{ scope.row.create_time }}</span>
                </div>
            </template>
        </el-table-column>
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
    <div>
        <el-dialog 
            v-model="dialogFormVisable"
            :before-close="beforeClose"
            title="添加权限"
            width="500"
            >
            <el-form ref="formRef" label-width="100px" label-position="left" :model="form" :rules="rules">
                <el-form-item prop="id" v-show="false">
                  <el-input v-model="form.permissions_id"></el-input>
                </el-form-item>
                <el-form-item prop="mobile" label="电话号码" >
                  <el-input v-model="form.mobile" disabled></el-input> 
                </el-form-item>
                <el-form-item label="昵称" prop="name">
                <el-input v-model="form.name"  />
                </el-form-item>
                <el-form-item label="菜单权限" prop="permissions_id">
                  <el-select v-model="form.permissions_id" placeholder="请选择菜单权限" style="width: 240px">
                    <el-option
                        v-for="item in options"
                        :key="item.permissions_id"
                        :label="item.name"
                        :value="item.id"
                    />
                  </el-select>
                </el-form-item>
            </el-form>
            <template #footer>
                <div class="dialog-footer">
                    <el-button type="primary" @click="submitForm(formRef)">确认</el-button>
                </div>
            </template>
        </el-dialog>
    </div>
  
  >

</template>

<script setup>
import {authAdmin,menuSelectlist,updateUser} from '../../../api'
import {ref,reactive,onMounted, nextTick} from 'vue'
import dayjs from 'dayjs'
import panelHead from '../../../components/panelHead.vue'
import { useRoute } from 'vue-router';

const paginationData = reactive({
    pageNum: 1,
    pageSize: 10
})

const route = useRoute()
console.log(route);




//表单
const form = reactive({
    name:'',
    
    permissions_id:''
    
})
//弹窗表单
const formRef = ref()
//弹窗下拉数据
const options = ref([])
//表单校验
const rules = reactive( {
    name:[{required:true,message: '请输入名称', trigger: 'blur' }],
    mobile:[{required:true,message: '请输入手机号', trigger: 'blur'},
            // { pattern: /^1(3[0-9]|4[01456879]|5[0-35-9]|6[2567]|7[0-8]|8[0-9]|9[0-35-9])\d{8}$/}
    ],
    permissions_id:[{required:true,message: '请选择权限组',trigger:'blur'}]
})

//分页方法
const handleSizeChange = (val) => {
    paginationData.pageSize = val
}
const handleCurrentChange = (val) => {
    paginationData.pageNum = val
}

const tableData = reactive({
    list:[],
    total:0
})


 onMounted (() => {
    getListDate()
    menuSelectlist().then(({data})=> {
        options.value = data.data
    })
 })

 //请求列表
 const getListDate = () => {
    authAdmin(paginationData).then(({data}) => {
        console.log(data,'authAdmin');
        const {list,total} = data.data
        list.forEach(item => {
            item.create_time = dayjs(item.create_time).format('YYYY-MM-DD')
        });
        tableData.list = list
        tableData.total = total
        console.log(tableData.list)
    })
 }
  

//根据id匹配判断权限
const permissionName = (id) => {
    const data =  options.value.find(el => el.id === id)
    return data ? data.name : '超级管理员'
}

//操作方法
const open = (rowData = {}) => {
    dialogFormVisable.value = true
    nextTick(() => {
        if(rowData){
        Object.assign(form,{name:rowData.name,
                            permissions_id:rowData.permissions_id,
                            mobile: rowData.mobile })
        }
    })
    console.log("回填后的表单数据:", JSON.parse(JSON.stringify(form))); // 深拷贝避免响应式代理
      console.log("原始行数据:", rowData); // 检查传入的rowData是否有mobile
    }
    


//编辑弹窗
const dialogFormVisable = ref(false)
const beforeClose = () => {
    dialogFormVisable.value = false

}

//提交表单
const submitForm = async(formEl) => {
    if(!formEl) return
    try{
        
        await formEl.validate((valid,fields) => {
            console.log("提交的数据:", { ...form });
            if(valid){
                const {name, mobile,permissions_id} = form
                updateUser({name,mobile,permissions_id}).then(({data}) => {
                    if(data.code === 10000){
                        dialogFormVisable.value = false
                        getListDate()
                    }
        })
             }
        })

    }catch (error) {
        console.error('提交失败:', error)
    }
}
</script>

<style scoped>
.flex-box {
    display: flex;
    align-items: center;
}
</style>

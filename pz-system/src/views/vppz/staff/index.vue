<template>
  <panel-head :route="route"/>
  <div class="btns">
    <el-button :icon="Plus" type="primary" @click="open(null)" size="small">新建</el-button>
    <el-popconfirm
      :icon="InfoFilled"
      confirm-button-text="是"
      cancel-button-text="否"
      title="确定要删除吗?"
      @confirm="confirmEvent"
     >
    <template #reference>
      <el-button :icon="Delete" type="danger"  size="small">删除</el-button>
    </template>
  </el-popconfirm>
  </div>
  <el-dialog v-model="dialogFormVisible" title="陪护师管理" width="500px" :before-close="beforeClose">
    <el-form ref="formRef" :model="form" label-width="100px" label-position="left" :rules="rules">
      <el-form-item v-show="false" prop="id">
        <el-input v-model="form.id" />
      </el-form-item>
      <el-form-item prop="name" label="昵称">
        <el-input v-model="form.name" placeholder="请输入昵称" />
      </el-form-item>
      <el-form-item prop="avatar" label="头像">
        <el-button v-if="!form.avatar" type="primary" @click="dialogImgVisible =true">点击上传 </el-button>
        <el-image v-else style="width: 100px; height: 100px;" :src="form.avatar" />
      </el-form-item>
      <el-form-item prop="sex" label="性别">
        <el-select v-model="form.sex" placeholder="请选择性别">
          <el-option label="男" value="1" />
          <el-option label="女" value="2" />
        </el-select>
      </el-form-item>
      <el-form-item prop="age" label="年龄">
        <el-input-number v-model="form.age" :min="18" :max="55" />
      </el-form-item>
      <el-form-item prop="mobile" label="手机号">
        <el-input v-model="form.mobile" placeholder="请输入手机号" />
      </el-form-item>
      <el-form-item prop="active" label="是否生效">
        <el-radio-group v-model="form.active">
          <el-radio :value="0">失效</el-radio>
          <el-radio :value="1">生效</el-radio>
        </el-radio-group>
      </el-form-item>
    </el-form>
    <template #footer>
      <div class="dialog-footer">
        <el-button type="primary" @click="confirm(formRef)">确认</el-button>
      </div>
    </template>
  </el-dialog>
  <el-dialog v-model="dialogImgVisible" title="陪护师头像" width="680px" :before-close="beforeCloseImg">
    <div class="image-list">
      <div class="img-box" v-for="(item,index) in fileList" :key="item.name" @click="selectIndex = index">
        <div class="select" v-if="selectIndex === index">
          <el-icon style="color: #fff;">
            <Check />
          </el-icon>
        </div>
        <el-image style="width: 148px; height: 148px;" :src="item.url" />
      </div>
    </div>
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="dialogImgVisible=false">取消</el-button>
        <el-button type="primary" @click="confirmImg(formRef)">确认</el-button>
      </div>
    </template>
  </el-dialog>


  <!-- 数据表格 -->
  <el-table :data="tableData.list"  style="width: 100%"  @selection-change="handleSelectionChange" >
    <el-table-column type="selection" width="55" />
    <!-- 表格列示例 -->
     <el-table-column prop="id" label="id" />
    <el-table-column prop="name" label="昵称" />
    <el-table-column prop="mobile" label="手机号" />
    <el-table-column prop="create_time" label="创建时间" >
      <template #default="scoped">
        <div class="flex-box">
          <el-icon><Clock /></el-icon>
          <span style="margin-left: 10px;">{{ scoped.row.create_time }}</span>
        </div>
      </template>
    </el-table-column>
    <el-table-column prop="sex" label="性别" >
      <template #default="scoped">
        {{ scoped.row.sex === '1' ?  '男' : '女' }}
      </template>
    </el-table-column>
     <el-table-column prop="avatar" label="头像" width="120">
      <template #default="scoped">
        <el-image 
          style="width: 50px; height: 50px;"
          :src="scoped.row.avatar" 
        />
      </template>
     </el-table-column>
     <el-table-column prop="active" label="状态" >
      <template #default="scoped">
        <el-tag :type="scoped.row.active ? 'success' : 'danger'">{{scoped.row.active ? '有效' : '无效'}}</el-tag>
      </template>
    </el-table-column>
    <el-table-column prop="active" label="操作" >
      <template #default="scoped">
        <el-button type="primary" @click="open(scoped.row)">编辑</el-button>
      </template>
    </el-table-column>
  </el-table>

      <!-- 分页组件 -->
  <el-pagination
      v-model:current-page="paginationData.pageNum"
      v-model:page-size="paginationData.pageSize"
      size="small"
      :background="false"
      layout="total,prev, pager, next, jumper"
      :total="tableData.total"
      @size-change="handleSizeChange"
      @current-change="handleCurrentChange"
    />

</template>

<script setup>
import { ref,reactive, onMounted,computed, nextTick } from 'vue'
import { companion,photoList,companionList,deleteCompanion} from '../../../api'
import { Check, Clock, Plus ,Delete ,InfoFilled} from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import dayjs from 'dayjs'
import {useRoute} from 'vue-router'


const route = useRoute()

const dialogFormVisible = ref(false)

//表单数据
const form = reactive({
  id:'',
  mobile:'',
  active: 1,
  age:18,
  avatar:'',
  name: '',
  sex:''
})

//表单实例
const formRef = ref();


//表单校验
const rules = reactive({
  name:   [{required:true , message:'请输入昵称',trigger:'blur'}],
  avatar: [{required:true, message:'请上传头像'}],
  sex:    [{required:true,message:'请选择性别',trigger:'change'}],
  mobile: [{required:true,message:'请输入手机号',trigger:'blur'}],
})

//选择头像弹窗
const dialogImgVisible = ref(false)
const fileList = ref([])
//头像图片选择
const selectIndex = ref(0)
//头像确认
const confirmImg = () => {
  form.avatar = fileList.value[selectIndex.value].url
  dialogImgVisible.value = false
}

//接口挂载
onMounted(() => {
  getListData()
  photoList().then(({data})=> {
    fileList.value = data.data
  })
  
})

//分页数据
const paginationData = reactive({
  pageNum:1,
  pageSize:10
})
const handleSizeChange = (val) => {
  paginationData.pageSize = val
  getListData()
}
const handleCurrentChange = (val) => {
  paginationData.pageNum = val
  getListData()
}

//勾选数据
const selectTableData = ref([])
//勾选框
const handleSelectionChange = (val) => {
  selectTableData.value = val.map(item => ({id:item.id}))
}

//列表数据
const tableData = reactive({
  list: [],
  total: 0
})

//删除列表
const confirmEvent = () => {
  if (!selectTableData.value.length) {
    ElMessage({
    message: '至少选择一个数据删除。',
    type: 'warning',
  })
  }
   deleteCompanion({ id: selectTableData.value }).then(({data}) => {
    if(data.code === 10000) {
      ElMessage.success('删除成功')
      getListData()
      selectTableData.value = []  // 清空选择
    }
    
  })
}

const getListData = () => {
  companionList(paginationData).then(({data}) => {
    const {list ,total} = data.data
     list.forEach(item => {
      item.create_time = dayjs(item.create_time).format('YYYY-MM-DD')
     })
     tableData.list = list
     tableData.total = total
  })
}



//表单打开
const open = (rowData = {}) => {
  dialogFormVisible.value = true
  nextTick(() => {
    if(rowData){
      Object.assign(form,rowData)
    }
  })
}


//关闭表单弹窗
const beforeClose = () => {
  dialogFormVisible.value = false
  formRef.value.resetFields()
}

//关闭头像弹窗
const  beforeCloseImg = () => {
  dialogImgVisible.value = false
}
//表单提交
const confirm = async(formEl) => {
  if(!formEl) return
  await formEl.validate((valid, fields) => {
    if(valid){
      companion(form).then(({data}) => {
        if(data.code === 10000){
          ElMessage.success('成功')
          beforeClose()
          getListData()

        }else{
          ElMessage.error(data.message)
        }
      })
    }else {
    console.log('校验失败', fields)
    }
  })
}

</script>

<style scoped>
.btns {
  padding: 10px 0 10px 10px;
  background-color: #fff;
}
.image-list{
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  .img-box {
    position: relative;
    .select {
      display: flex;
      position: absolute;
      left:0px;
      top:0px;
      width: 24px;
      height: 24px;
      background-color: #67c23a;
      z-index: 999;
      justify-content: center;
      align-items: center;
    }
  }
   .el-image {
    margin-right: 10px;
    margin-bottom: 10px;
  }

}
.flex-box {
    display: flex;
    align-items: center;
}
</style>

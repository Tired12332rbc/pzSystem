<template>
  <panel-head :route="route"/>
  <div class="form">
    <el-form :inline="true" :model="searchForm">
      <el-form-item prop="out_trade_no">
        <el-input v-model="searchForm.out_trade_no" placeholder="订单号"/>
      </el-form-item>
      <el-form-item >
       <el-button type="primary" @click="onSubmit">查询</el-button>
      </el-form-item>
    </el-form>
  </div>
  <el-table :data="tableData.list">
    <el-table-column prop="out_trade_no" label="订单号" width="150" fixed="left"></el-table-column>
    <el-table-column prop="hospital_name" label="就诊医院"></el-table-column>
    <el-table-column prop="service_name" label="陪护服务"></el-table-column>
    <el-table-column  label="陪护师头像">
      <template #default="scope">
        <el-image style="width: 40px;height: 40px;" :src="scope.row.companion.avatar" />
      </template>
    </el-table-column>
    <el-table-column  label="陪护师手机号" width="120">
      <template #default="scope">
        {{scope.row.companion.mobile}}
      </template>
    </el-table-column>
    <el-table-column prop="price" label="总价"></el-table-column>
    <el-table-column prop="paidPrice" label="已付"></el-table-column>
    <el-table-column  label="下单时间" width="120">
      <template #default="scope">
        {{dayjs(order_start_time).format('YYYY-MM-DD')}}
      </template>
    </el-table-column>
    <el-table-column  label="订单状态">
      <template #default="scope">
        <el-tag :type="statusMap(scope.row.trade_state)">{{ scope.row.trade_state }}</el-tag>
      </template>
    </el-table-column>
    <el-table-column prop="service_state" label="接单状态"></el-table-column>
    <el-table-column prop="tel" label="联系人手机号" width="120"></el-table-column>
     <el-table-column  label="操作" fixed="right">
      <template #default="scope">
        <el-popconfirm
        v-if="scope.row.trade_state === '待服务'"
        :icon="InfoFilled"
        confirm-button-text="是"
        cancel-button-text="否"
        title="是否确认完成?"
        @confirm="confirmEvent(scope.row.out_trade_no)"
      >
      <template #reference>
        <el-button link type="primary"  size="small">服务完成</el-button>
      </template>
  </el-popconfirm>
  <el-button v-else type="primary" link disabled>暂无服务</el-button>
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
import {reactive, onMounted } from 'vue';
import {useRoute } from 'vue-router';
import {adminOrder,updateOrder} from '../../../api'
import dayjs from 'dayjs'
import {Delete ,InfoFilled, Search} from '@element-plus/icons-vue'

const route = useRoute()

//分页数据
const paginationData = reactive({
  pageNum:1,
  pageSize:10
})

//列表数据
const tableData = reactive({
  list: [],
  total: 0
})

//表单搜索
const searchForm = reactive({
  out_trade_no:''
})

const handleSizeChange = (val) => {
  paginationData.pageSize = val
  getListData()
}
const handleCurrentChange = (val) => {
  paginationData.pageNum = val
  getListData()
}

onMounted(()=> {
  getListData()
})

const getListData = (params = {}) => {
  adminOrder({...paginationData,...params}).then(({data})=> {
    const {list,total} = data.data
    tableData.list = list
    tableData.total = total
  })
}

const statusMap = (key) => {
  const obj = {
    '已取消':'info',
    '待支付':'warning',
    '已完成':'success'
  }
  return obj[key]
}

const confirmEvent = (id) => {
  updateOrder({id}).then(({data}) => {
    if(data.code === 10000){
      getListData()
    }
  })
}

//搜索查询
const onSubmit = () => {
  getListData(searchForm)
}
</script>

<style lang="less" scoped>
.form{
  display: flex;
  justify-content: flex-end;
  padding: 10px 0 10px 10px ;
  background-color: #fff;
}

</style>

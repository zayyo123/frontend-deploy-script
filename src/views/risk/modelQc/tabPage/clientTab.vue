<template>
  <div>
    <el-form inline label-width="100px" :class="{ 'form-h50': !showSearch }" ref="queryRef">
      <el-form-item prop="" label="模型名称">
        <el-input v-model="queryParams.aa" style="width:240px" placeholder="请输入模型名称" />
      </el-form-item>
      <el-form-item prop="" label="标签">
        <el-input v-model="queryParams.aa" style="width:240px" placeholder="请输入标签" />
      </el-form-item>
      <el-form-item prop="" label="邮箱">
        <el-input v-model="queryParams.aa" style="width:240px" placeholder="请输入邮箱" />
      </el-form-item>
    </el-form>
    <div class="text-center">
      <el-button @click="antiShake(resetQuery)">重置</el-button>
      <el-button type="primary" @click="antiShake(handleQuery)">搜索</el-button>
    </div>
    <div class="operation-revealing-area mb20">
      <el-button type="warning" @click="update()">添加</el-button>
      <right-toolbar v-model:showSearch="showSearch" :columns="columns" @queryTable="getList" />
    </div>
    <div class="table-box">
      <el-table :data="dataList" :loading="loading">
        <el-table-column v-if="columns[0].visible" align="center" width="120" prop="id" sortable label="模型ID" />
        <el-table-column v-if="columns[1].visible" align="center" width="180" prop="modleName" sortable label="模型名称" />
        <el-table-column v-if="columns[2].visible" align="center" prop="email" sortable width="180" label="预警邮箱" />
        <el-table-column v-if="columns[3].visible" align="center" prop="label" sortable label="标签">
          <template #default="{ row }">
            <Tooltip :content="row.label" :length="35" />
          </template>
        </el-table-column>
        <el-table-column v-if="columns[4].visible" align="center" width="200" prop="" sortable label="更新人/时间">
          <template #default="{ row }">
            <div>{{ `${row.createBy}/${row.createTime}` }}</div>
          </template>
        </el-table-column>
        <el-table-column v-if="columns[5].visible" align="center" prop="status" sortable
          :formatter="row => switchStatusEnum[row.status]" width="100" label="状态" />
        <el-table-column fixed="right" width="140" label="操作">
          <template #default="{ row }">
            <div>
              <el-button type="text" @click="update(row)">编辑</el-button>
              <el-button type="text" @click="remove(row)">删除</el-button>
            </div>
          </template>
        </el-table-column>
      </el-table>
      <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum"
        v-model:limit="queryParams.pageSize" @pagination="getList" />
    </div>
    <updateInfo ref="updateInfoRef" :getList="getList" />
  </div>
</template>

<script setup>
import updateInfo from '../dialog/updateInfo';
import {switchStatusEnum} from '@/utils/enum.js'
const { proxy } = getCurrentInstance()
const data = reactive({
  queryParams: {
    pageNum: 1,
    pageSize: 10,
  }
})
const dataList = ref([
  { "createBy": "admin", "createTime": "2024-01-01 00:00:00", "id": 15, "modleName": "表示要投诉（有投诉风险）", "label": "你去告我,起诉我,法律途径解决,投诉,举报,骂人,烦死了,垃圾电话,举报电话,我要找警察,电台,110,告你,媒体,投诉你,报警,新闻,曝光,记者,骚扰电话,通管局,工信部,有病,操你,操你妈,流氓,无赖,傻逼,白痴,混蛋,TMD,tmd,神经病,我操,别再打,别再给我打,天天给我打烦不烦,怎么又打,神经,是不是有病,你有病吧,别再给我打电话了,你们烦不烦,银监局,12345,新闻媒体,哪里能投诉,我要投诉你们,怎么投诉,再打就报警,12315,幺二三幺五,一二三幺五,一二三一五,公安局,工商局,我要投诉,告你骚扰,再打投诉你", "status": 0, "delFlag": 0, "type": 1, },
  { "createBy": "admin", "createTime": "2024-01-01 00:00:00", "id": 14, "modleName": "辱骂工作人员", "label": "老赖,操你妈,傻逼,傻子,不要脸,有病,玩意,草包,怂货,垃圾,辣鸡,“生殖器官”,蠢蛋,傻蛋,傻B,2B,智障,禽兽,低能,无赖,白痴,三八,脑残,蠢货,笨蛋,贱人,败类,畜生,人渣,扑街,娘娘腔,装B,舔着个B脸,神经病,穷逼,老赖,傻屌,鸡婆,弱智,孙子,贱货,骚货,妓女,死/臭不要脸,狗东西,狗日的,操你妈逼,操你大爷,变态,死女人,渣男,渣女,死全家,缩头乌龟,烂人,全家都有病,去卖身啊,她妈的,他妈的,你大爷,您大爷,催债狗", "status": 0, "delFlag": 0, "type": 1, }
])
const loading = ref(false)
const showSearch = ref(false)
const total = ref(2)
const { queryParams } = toRefs(data)
const columns = ref([
  { "key": 0, "label": "模型ID", "visible": true },
  { "key": 1, "label": "模型名称", "visible": true },
  { "key": 2, "label": "预警邮箱", "visible": true },
  { "key": 3, "label": "标签", "visible": true },
  { "key": 4, "label": "更新人/时间", "visible": true },
  { "key": 5, "label": "状态", "visible": true }
])

function getList() {

}
function resetQuery() {
  queryParams.value = { pageNum: 1, pageSize: 10 }
  getList()
}
function handleQuery() {
  queryParams.value.pageNum = 1
  getList()
}
function update(row) {
  const title = row ? '编辑模型库' : '添加模型库'
  proxy.$refs['updateInfoRef'].openDialog({ title, row })
}

function remove(row) {

}
</script>

<style lang="scss" scoped></style>
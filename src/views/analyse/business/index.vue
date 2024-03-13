<template>
  <div class="app-container">
    <el-row :gutter="20">
      <el-col :span="4" :xs="24">
        <div class="head-container tree-height">
          <div class="home-style mb10" @click="clickAll">
            <el-icon>
              <home-filled />
            </el-icon>
            <span class="ml5">机构</span>
          </div>
          <el-tree
            :data="treeList"
            :props="{ label: 'cname', children: 'creates' }"
            :expand-on-click-node="false"
            ref="treeRef"
            default-expand-alls
            show-checkbox
            @check="nodeCheck"
          >
            <template #default="{ node }">
              <el-tooltip effect="light" :content="node.label" placement="right-start">
                <span class="el-tree-node__label">{{ node.label }}</span>
              </el-tooltip>
            </template>
          </el-tree>
        </div>
      </el-col>
      <el-col :span="20" :xs="24">
        <el-row class="query-box">
          <div class="mr20" style="display:inline-block">
            <el-radio-group v-model="queryParams.period" @change="changeData">
              <el-radio-button label="本周" />
              <el-radio-button label="本月" />
              <el-radio-button label="今年" />
            </el-radio-group>
          </div>
          <div style="display:inline-block">
            <el-date-picker
              v-model="queryParams.clientOverdueStart"
              value-format="YYYY-MM-DD HH:mm:ss"
              type="daterange"
              range-separator="-"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
              style="width: 300px"
              @change="changeData"
            ></el-date-picker>
          </div>
        </el-row>
        <el-row class="curve-box">
          <curve v-if="queryParams.checkNodeList.length > 0" :num="0" :dataList="queryParams.checkNodeList"  :query="queryParams" ref="curveAllRef" />
          <curve  v-for="(item,index) in queryParams.checkNodeList" :key="index" :num="index + 1" :dataList="item.creates" :type="item.cname" :query="queryParams" :ref="`curveRef${index}`" />
        </el-row>
      </el-col>
    </el-row>
  </div>
</template>
<script setup name="Business">
import { organizationList } from "@/api/analyse/business";
import curve from "./components/curve.vue";
//全局属性
const { proxy } = getCurrentInstance();
const router = useRouter();
//树形结构
const treeList = ref([]);
//参数
const data = reactive({
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    period: "本月",
    clientOverdueStart: [],
    checkNodeList:[],
  },
});
const { queryParams } = toRefs(data);

//获取权限菜单
function getList() {
  queryParams.value.checkNodeList = [];
  organizationList()
    .then((res) => {
      res.data.forEach((item,index) =>{
        let obj = {
          cname:item.cname,
          creates :item.creates,
          cheched:true
        }
        treeList.value.push(obj);
      })
      treeList.value.forEach((item) => {
        nextTick(() => {
          proxy.$refs["treeRef"].setChecked(item, true,false);
          item.creates.forEach((v) =>{
            proxy.$refs["treeRef"].setChecked(v, true,false);
          })
        });
        let obj = {
          cname:item.cname,
          creates:item.creates,
          cheched:true
        }
        queryParams.value.checkNodeList.push(obj)
      });
    })
    .catch(() => {});
}
getList()

//节点切换
function nodeCheck(data,node){
  queryParams.value.checkNodeList.forEach((item) => {
    item.creates = [];
    item.cheched = false
  })
  node.checkedNodes.forEach((item,index) =>{
    queryParams.value.checkNodeList.forEach((v) =>{
      if(item.cname == v.cname){
        v.creates = item.creates
      }
    })
  })
  changeData()
}

//刷新数据
function refreshData(){
    proxy.$refs['curveAllRef'].getList()
    queryParams.value.checkNodeList.forEach((item,index) =>{
      proxy.$refs[`curveRef${index}`][0].getList(item.creates);
    })
}

//切换数据
function changeData(){
  if(queryParams.value.clientOverdueStart == null){
    queryParams.value.clientOverdueStart = []
  }
   refreshData()
}


</script>
<style lang="scss" scoped></style>

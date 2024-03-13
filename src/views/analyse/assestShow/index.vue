<template>
  <div class="app-container">
    <el-row :gutter="20">
      <el-col :span="4" :xs="24">
        <div class="head-container tree-height">
          <div class="home-style mb10" @click="clickAll">
            <el-icon>
              <home-filled/>
            </el-icon>
            <span class="ml5">机构</span>
          </div>
          <el-tree
              :data="treeList"
              :props="{ label: 'ownName', children: 'list' }"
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
        <div>
          <el-tabs
              v-model="activeTab"
              type="card"
              class="demo-tabs mt20"
              @tab-click="handleClick"
          >
            <el-tab-pane label="资产表现数据" name="0" v-if="checkPermi(['analyse:assestShow:showData'])"></el-tab-pane>
            <el-tab-pane label="报表明细" name="1" v-if="checkPermi(['analyse:assestShow:table'])"></el-tab-pane>
          </el-tabs>
          <div class="title" v-if="activeTab">金额区间分布</div>
          <div class="query-box" v-if="activeTab">
            <div class="mr20 " style="display:inline-block">
              <el-radio-group v-model="queryParams.period" @change="changeData">
                <el-radio-button label="本周"/>
                <el-radio-button label="本月"/>
                <el-radio-button label="今年"/>
              </el-radio-group>
            </div>
            <div style="display:inline-block;float:right">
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
          </div>
          <div v-if="activeTab == '0'" class="assest-box">
            <monTable :query="queryParams" ref="monTableRef"/>
            <assectTable :query="queryParams" ref="assectTableRef"/>
          </div>
          <div v-if="activeTab == '1'">
            <column :num="0" :type="0" :query="queryParams" ref="columnRef1"/>
            <column :num="1" :type="1" :query="queryParams" ref="columnRef2"/>
          </div>
        </div>
      </el-col>
    </el-row>
  </div>
</template>
<script setup name="AssestShow">
import column from "./components/column.vue";
import monTable from "./components/monTable.vue";
import assectTable from "./components/assectTable.vue";
import {transferorQuery} from "@/api/analyse/business";
import {checkPermi} from "@/utils/permission";
//全局属性
const {proxy} = getCurrentInstance();
const router = useRouter();
//树形结构
const treeList = ref([]);
const activeTab = ref("0");
//参数
const data = reactive({
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    period: "本月",
    clientOverdueStart: [],
    checkNodeList: []
  },
});
const {queryParams} = toRefs(data);

//获取权限菜单
function getList() {
  queryParams.value.checkNodeList = [];
  transferorQuery()
      .then((res) => {
        res.data.forEach((item, index) => {
          let obj = {
            id: item.ownId,
            ownName: item.ownName,
            cheched: true,
            list: []
          }
          let banNum = JSON.parse(JSON.stringify(item.list))
          banNum.forEach(v => {
            let banList = {
              id: v,
              ownName: v,
              category: item.ownName
            };
            obj.list.push(banList)
          })
          treeList.value.push(obj);
        })
        treeList.value.forEach((item) => {
          nextTick(() => {
            proxy.$refs["treeRef"].setChecked(item, true, false);
            item.list.forEach((v) => {
              proxy.$refs["treeRef"].setChecked(v, true, false);
            })
          });
          let obj = {
            id: item.id,
            ownName: item.ownName,
            cheched: true,
            list: []
          }
          let banNum = JSON.parse(JSON.stringify(item.list))
          banNum.forEach(v => {
            let banList = {
              id: v.id,
              ownName: v.id,
              category: item.ownName
            };
            obj.list.push(banList)
          })
          queryParams.value.checkNodeList.push(obj)
        });
        refreshData()
      })
      .catch(() => {
      })
}
getList()

//节点选择方法
function nodeCheck(data, node) {
  queryParams.value.checkNodeList.forEach((item) => {
    item.list = [];
    item.cheched = false
  })
  node.checkedNodes.forEach((item, index) => {
    queryParams.value.checkNodeList.forEach((v) => {
      if (item.category == v.ownName) {
        v.list.push(item)
        v.cheched = true
      }
    })
  })
  changeData()
}

//刷新数据
function refreshData() {
  if (activeTab.value == '0') {
    proxy.$refs['monTableRef'].getList();
    proxy.$refs['assectTableRef'].getList()
  } else {
    proxy.$refs['columnRef1'].getList();
    proxy.$refs['columnRef2'].getList()
  }
}

//切换数据
function changeData() {
  if (queryParams.value.clientOverdueStart == null) {
    queryParams.value.clientOverdueStart = []
  }
  refreshData()
}

//检测权限
function checkPower() {
  if (checkPermi(['analyse:assestShow:showData'])) {
    activeTab.value = "0";
  } else if (checkPermi(['analyse:assestShow:table'])) {
    activeTab.value = "1";
  } else {
    activeTab.value = undefined;
  }
}
checkPower()

</script>
<style lang="scss" scoped>
.title {
  display: inline-block;
  font-size: 18px;
  font-weight: 700;
  margin: 20px 0px;
  border-left: 4px solid var(--theme);
  padding-left: 20px;
}

.query-box {
  display: inline-block;
  vertical-align: top;
  float: right;
  margin-top: 20px;
  margin-bottom: 20px
}
</style>

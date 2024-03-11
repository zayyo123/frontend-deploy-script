<template>
  <div class="app-container">
    <el-row :gutter="20"  style="min-width:1200px">
      <el-col :span="5" :xs="24" style="min-width:250px">
        <div class="head-container">
          <div class="home-style" style="cursor: pointer;" @click="clickAll">
            <el-icon>
              <home-filled />
            </el-icon>
           <span class="ml5">全部</span>
          </div>
          <div class="home-file mt10">
            <el-tree
              ref="treeRef"
              class="filter-tree"
              :data="tree"
              :props="defaultProps"
              :expand-on-click-node="false"
              check-on-click-node
              :render-after-expand="false"
              node-key="id"
              @node-click="getNode"
            >
              <template #default="{ data }">
                <span class="custom-tree-node">
                  <span class="el-tree-node__label">{{ data.name }}</span>
                  <span class="btn-group">
                    <el-tooltip content="查看" v-if="checkPermi(['assessment:assess:check'])" placement="top">
                      <el-button type="text" icon="View"  @click="checkTemplate(data.templateType,0,data.templateName)"></el-button>
                    </el-tooltip>
                    <el-tooltip content="编辑" v-if="checkPermi(['assessment:assess:edit'])" placement="top">
                      <el-button type="text" icon="Edit"  @click="checkTemplate(data.templateType,1,data.templateName)"></el-button>
                    </el-tooltip>
                    <el-tooltip content="下载" v-if="checkPermi(['assessment:assess:down'])" placement="top" >
                      <el-button type="text" icon="Download"  @click="downloadTpl(data.templateType,data.name)"></el-button>
                    </el-tooltip>
                  </span>
                </span>
              </template>
            </el-tree>
          </div>
        </div>
      </el-col>
       <el-col :span="19" :xs="24">
           <el-row style=" border-bottom: 1px solid #ddd;padding-bottom:10px">
            <el-button
               v-hasPermi="['assessment:assessment:import']"
                plain
                type="primary"
                @click="importData"
                >导入数据</el-button
            >
           </el-row>
           <el-row class="assessment-card">
               <assestmentCard  v-for="(item,index) in caseList" :key="index" :caseItem="item" @getList="getList" @downloadEva="downloadEva" />
           </el-row>
            <pagination
              v-show="total > 0"
              :total="total"
              v-model:page="queryParams.pageNum"
              v-model:limit="queryParams.pageSize"
              @pagination="getList"
            />
       </el-col>
    </el-row>
    <!-- 导入数据 -->
    <importDataBox ref="importDataRef" @getList="getList" />
    <!-- 下载评估表 -->
    <exportDialog ref="exportDialogRef" />
    <!-- 编辑模板 -->
    <editDialog ref="editRef" @getTree="getTree" />
  </div>
</template>
<script setup name="Assessment">
import assestmentCard from "@/components/AssestmentCard/index.vue";
import importDataBox from "./dialog/importData.vue";
import exportDialog from "./dialog/exportDialog.vue";
import editDialog from "./dialog/editDialog.vue";
import { selectAppraiser,selectEvaluationRecord} from "@/api/assessment/assessment";
import { checkPermi } from "@/utils/permission";

//全局数据
const { proxy } = getCurrentInstance();
//表格查询参数
const data = reactive({
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    appraiserId:undefined,
  }
});
const { queryParams } = toRefs(data);
//树结构
const tree = ref([]);
const defaultProps = {
  children: "children",
  label: "name",
};
//加载
const fullscreenLoading = ref(false)

//表格数据
const caseList = ref([]);
const total = ref(0);
const loading = ref(false);

//获取列表
function getList(){
   selectEvaluationRecord(queryParams.value)
    .then((res) => {
      caseList.value = res.rows;
      total.value = res.total;
      loading.value = false;
    })
    .catch(() => {
      loading.value = false;
    });
}
provide("getList", Function, true);
getList();

//查看模板

//获取转让方信息
function getTree(){
  tree.value.length = 0;
   selectAppraiser()
    .then((res) => {
      res.data.forEach((item,index) => {
        let obj = {};
        obj.id = item.id;
        obj.name = `资产评估（${item.name}）`;
        obj.templateType = item.templateType;
        obj.children = [];
        obj.templateName = item.name;
        tree.value.push(obj)
      });
    })
    .catch(() => {
      loading.value = false;
    });
}
provide("getTree", Function, true);
getTree();

function checkTemplate(templateType,opera,templateName){
  let type = templateType;
  proxy.$refs['editRef'].opendialog(type,opera,templateName);
}

//下载模板
function downloadTpl(type,name){
  let req = {
    templateType:type
  }
  proxy.download("/caseManage/appraisal/selectTemplate",req , `tpl_${name}模板.xlsx`);
}

//树节点点击
function getNode(node, details){
  queryParams.value.appraiserId = node.id;
  getList()
}

//选择全部
function clickAll() {
  queryParams.value.appraiserId = undefined;
  getList()
}

//导入案件
function importData(){
    proxy.$refs['importDataRef'].opendialog()
}

//下载评估表
function downloadEva(req){
    proxy.$refs['exportDialogRef'].opendialog(req.id,req.appraiserId)
}
provide("downloadEva", Function, true);
</script>
<style lang="scss" scoped>
.assessment-card{
    display: flex;
    flex: 3;
}
</style>

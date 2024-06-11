<template>
  <el-dialog
    title="户籍地法院检索表"
    append-to-body
    width="900px"
    v-model="open"
    @before-close="cancel"
  >
    <el-form :model="queryParams" label-width="100px" ref="formRef">
      <el-form-item label="户籍地" prop="clientCensusRegister">
        <el-select
          v-model="queryParams.clientCensusRegister"
          placeholder="请输入或选择地区"
          clearable
          filterable
          :reserve-keyword="false"
          @focus="CensusRegisters"
          style="width: 240px"
        >
          <el-option
            v-for="item in areas"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
      </el-form-item>
    </el-form>
    <el-row class="mt10 mb10">
      <el-table v-loading="loading" :data="dataList" ref="multipleTableRef">
        <el-table-column label="序号" type="index" width="50" align="center">
          <template #default="scope">
            <span>{{
              (queryParams.pageNum - 1) * queryParams.pageSize + scope.$index + 1
            }}</span>
          </template>
        </el-table-column>
        <el-table-column label="省份/直辖市" align="center" prop="provinces" />
        <el-table-column label="城市" align="center" prop="city" />
        <el-table-column
          label="区县镇"
          align="center"
          key="districts"
          prop="districts"
          show-overflow-tooltip
        />
        <el-table-column
          label="对应法院"
          align="center"
          key="court"
          prop="court"
          show-overflow-tooltip
        />
      </el-table>
      <pagination
        v-show="total > 0"
        :total="total"
        v-model:page="queryParams.pageNum"
        v-model:limit="queryParams.pageSize"
        @pagination="getList"
      />
    </el-row>
    <template>
      <div class="text-right">
        <el-button @click="cancel">取消</el-button>
        <el-button type="primary" @click="submit">确认</el-button>
      </div>
    </template>
  </el-dialog>
</template>
<script setup>
import { getCensusRegisters } from "@/api/assets/casemanage.js";
const { proxy } = getCurrentInstance();
const open = ref(false);
const loading = ref(false);
const dataList = ref([]);
const total = ref(0);
const multipleSelection = ref([]);
const areas = ref([]); //户籍地
const data = reactive({
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    clientCensusRegister: undefined,
  },
});
const { queryParams } = toRefs(data);
function submit() {
  cancel();
}

// 打开
function openDialog(data) {
  open.value = true;
  getList();
}

//获取列表数据
function getList() {
  //   loading.value = true;
  let req = JSON.parse(JSON.stringify(queryParams.value));
  dataList.value = [];
  total.value = 0;
  loading.value = false;
}
getList();

//获取户籍地下拉
function CensusRegisters() {
  getCensusRegisters().then((res) => {
    areas.value = res.data;
  });
}

// 关闭
function cancel() {
  open.value = false;
  proxy.resetForm("formRef");
  queryParams.value = {
    clientCensusRegister: undefined,
  };
}

defineExpose({ openDialog });
</script>

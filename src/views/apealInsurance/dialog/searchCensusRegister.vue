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
        <el-cascader
          :options="areas"
          filterable
          ref="clientCensusRegisterRef"
          v-model="clientCensusRegisterList"
          collapse-tags-tooltip
          collapse-tags
          @change="changeOption"
          :reserve-keyword="false"
          placeholder="请输入或选择地区"
          clearable
          @focus="CensusRegisters"
          style="width: 240px"
          :props="{ multiple: true, value: 'label' }"
        />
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
        <el-table-column label="省份/直辖市" align="center" prop="provinces"/>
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
const clientCensusRegisterList = ref([]);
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
  dataList.value = [
    {
      provinces: "北京市",
      city: "北京市",
      districts: "朝阳区",
      court: "朝阳区人民法院",
    },
    {
      provinces: "湖南省",
      city: "长沙市",
      districts: "雨花区",
      court: "雨花区人民法院",
    },
    {
      provinces: "广东省",
      city: "广州市",
      districts: "天河区",
      court: "天河区人民法院",
    },
    {
      provinces: "上海市",
      city: "上海市",
      districts: "浦东新区",
      court: "浦东新区人民法院",
    }
  ];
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

//拼接字段
function changeOption() {
  if (clientCensusRegisterList.value?.length > 0) {
    let checkedMap = proxy.$refs["clientCensusRegisterRef"].getCheckedNodes();
    let checkedMapLabel = checkedMap.map((item) => item.label);
    let provinceList = clientCensusRegisterList.value.map((item, index) => {
      let prolabel = "";
      if (checkedMapLabel.includes(item?.[0])) {
        prolabel = item?.[0];
      }
      return prolabel;
    });
    let clientCensusRegisterFormat = Array.from(
      new Set(provinceList.filter((item) => item?.length > 0))
    ).toString();
    clientCensusRegisterList.value.forEach((item, index) => {
      if (provinceList.includes(item?.[0])) {
        return true;
      } else {
        let text = "";
        item.forEach((v, h) => {
          text = text + v;
        });
        clientCensusRegisterFormat =
          clientCensusRegisterFormat +
          `${
            index == 0 && clientCensusRegisterFormat.length == 0
              ? ""
              : text.length > 0
              ? ","
              : ""
          }${text}`;
      }
    });
    queryParams.value.clientCensusRegister = clientCensusRegisterFormat;
  } else {
    queryParams.value.clientCensusRegister = undefined;
  }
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

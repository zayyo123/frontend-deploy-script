<template>
  <div>
    <div class="title mb20" v-if="!isOtherClick">
      <span>开启后,系统中相关字段信息将强制脱敏</span>
      <el-switch
        class="myswitch ml20"
        v-model="mainSwitch.state"
        active-color="#2ECC71"
        :active-value="0"
        :inactive-value="1"
        active-text="开"
        inactive-text="关"
        @change="mainSwitchchange"
        v-if="checkPermi(['system:infoSafe:allStatus'])"
      ></el-switch>
    </div>
    <div class="flex-span mb20" v-else>
      <span class="blue-text" @click="openDialog"
        >已选择{{ selectNum }}个账号</span
      >
    </div>
    <div class="flex-span mb20"></div>
    <el-table :data="dataList" v-show="mainSwitch.state === 0">
      <el-table-column
        label="字段"
        :prop="isOrgList ? 'fieldname' : 'legalName'"
        align="center"
        width="150"
      ></el-table-column>
      <el-table-column
        label="状态"
        prop="status"
        align="center"
        width="150"
        v-if="isOrgList"
      >
        <template #default="{ row }">
          <el-switch
            class="myswitch"
            v-model="row.status"
            active-color="#2ECC71"
            :active-value="1"
            :inactive-value="0"
            active-text="开"
            inactive-text="关"
            :disabled="mainSwitch.status === 1"
            v-if="checkPermi(['system:infoSafe:status'])"
            @change="itemChange(row)"
          ></el-switch>
        </template>
      </el-table-column>
      <el-table-column
        v-else
        label="状态"
        prop="state"
        align="center"
        width="150"
      >
        <template #default="{ row }">
          <el-switch
            class="myswitch"
            v-model="row.state"
            active-color="#2ECC71"
            :active-value="0"
            :inactive-value="1"
            active-text="开"
            inactive-text="关"
            :disabled="mainSwitch.state === 1"
            v-if="checkPermi(['system:infoSafe:status'])"
            @change="itemChange(row)"
          />
        </template>
      </el-table-column>
      <el-table-column
        label="脱敏规则"
        :prop="isOrgList ? 'rules' : 'remark'"
        align="center"
        show-overflow-tooltip
      ></el-table-column>
    </el-table>
    <p class="ps-red" v-if="!isOtherClick">
      PS:
      此处的操作对所有的账号统一设置生效，若员工管理处单独对某些账号设置后，这里将不会体现
    </p>
    <selected ref="selectedRef" />
  </div>
</template>

<script setup>
import {
  getInfoSecurity,
  updaetInfoSecurityState,
  initSelectedAccount,
} from "@/api/system/legal/infoSafe";
import selected from "../dialog/selected";
import { checkPermi } from "@/utils/permission";
import { useRoute } from "vue-router";
const { proxy } = getCurrentInstance();
import { data } from "../data/index";
import { time } from "echarts";
import { nextTick } from "vue";
const mainSwitch = ref({
  state: 1,
});
const dataList = ref([]);
const route = useRoute();

const isInit = ref(true);

const props = defineProps({
  isOtherClick: {
    required: true,
  },
  selectNum: {
    required: true,
  },
  selectId: {
    default: [],
  },
});

const isOrgList = ref(false);

/** 将 selectId 规范为一维 ID 数组，避免 teamIdList/userIdList 出现嵌套数组 */
function getSelectIdList() {
  const id = props.selectId;
  if (!id || !id.length) return [];
  const arr = Array.isArray(id) ? id : [id];
  return arr.flat().filter((v) => v != null && v !== "");
}

// //确保dom更新后再执行其他操作,避免数据未渲染,判断表格使用默认数据还是返回数据
const updateIsOrgList = () => {
  isOrgList.value = route.query.title === "已选机构列表";
};

onActivated(() => {
  updateIsOrgList();
  if (route.query.isOther) {
    const time = sessionStorage.getItem("newData") || undefined;
    if (!time || (route.query.newData !== time && route.query.newData)) {
      sessionStorage.setItem("newData", route.query.newData);
    }
    const idList = getSelectIdList();
    if (route.query.title == "已选账号列表") {
      var req = {
        userIdList: idList,
        pageSource: 2,
      };
    } else {
      var req = {
        teamIdList: idList,
        pageSource: 3,
      };
    }
    if (route.query.title) {
      isInit.value = true;
      if (route.query.newData !== time) {
        initSelectedAccount(req)
          .then((res) => {
            mainSwitch.value.state = 0;
            dataList.value =
              route.query.title == "已选账号列表"
                ? res.data.item || []
                : JSON.parse(JSON.stringify(data));
          })
          .finally(() => {
            nextTick(() => {
              isInit.value = false;
            });
          });
      } else {
        mainSwitch.value.state = 0;
        isInit.value = false;
      }
    }
  }
});

watch(
  () => route.query,
  () => {
    getList();
  },
  { deep: true }
);

//提取机构 字段与对应的开关信息
function getDesensitizationStatusMap() {
  const map = {};
  dataList.value.forEach((item) => {
    map[item.filed] = item.status;
  });
  return map;
}

function nativePlace() {
  if (route.query.title == "已选机构列表") {
    mainSwitch.value.state = 0;
    dataList.value = JSON.parse(JSON.stringify(data));
  } else if (route.query.title == "已选账号列表") {
    let req = {
      userIdList: getSelectIdList(),
      pageSource: 2,
    };
   
    initSelectedAccount(req).then((res) => {
      mainSwitch.value.state = 0;
      dataList.value = res.data.item || [];
    });
  }
}
nativePlace();

//初始化批量脱敏的已选择账号
// watch(
//   () => props.isOtherClick,
//   (newVal) => {
//     const time = sessionStorage.getItem("newData") || undefined;
//     if (!time || (route.query.newData !== time && route.query.newData)) {
//       sessionStorage.setItem("newData", route.query.newData);
//     }
//     if (newVal) {
//     } else {
//       mainSwitch.value.state = 1;
//       getList();
//     }
//   },
//   { immediate: true }
// );
//获取列表
function getList() {
  if (route.path == "/system/legal" && !route.query.title) {
    // dataList.value = [];
    getInfoSecurity().then((res) => {
      mainSwitch.value.state = res.data.mainSwitch.state;
      dataList.value = res.data.item;
      nextTick(() => {
        isInit.value=false
      });
    });
  }
}
getList();

//主开关
function mainSwitchchange() {
  console.log("接口1111");
  updaetInfoSecurityState({
    ...mainSwitch.value,
    pageSource: 1,
    legalKey: "main_switch",
  })
    .then(() => {})
    .catch(() => {
      getList();
    });
}

function itemChange(row) {
  if (isInit.value) return;
  let requestData;
  if (props.isOtherClick) {
    if (route.query.title === "已选账号列表") {
      requestData = { ...row, pageSource: 2, userIdList: getSelectIdList() };
    } else if (route.query.title === "已选机构列表") {
      const statusMap = getDesensitizationStatusMap();
      requestData = {
        ...statusMap,
        pageSource: 3,
        teamIdList: getSelectIdList(),
      };
    }
  } else {
    requestData = { ...row, pageSource: 1 };
  }

  updaetInfoSecurityState(requestData)
    .then(() => {
    })
    .catch((err) => {
      console.error(err);
    });
}

//打开已选择员工弹窗
function openDialog() {
  proxy.$refs["selectedRef"].open();
}
</script>

<style scoped>
.title {
  display: flex;
  justify-content: flex-start;
  align-items: center;
}

.flex-span {
  display: flex;
  justify-content: end;
  align-items: center;
}

.blue-text {
  color: #409eff;
  cursor: pointer;
  user-select: none;
  text-decoration: underline;
}

.ps-red {
  margin-top: 10px;
  color: red;
}
</style>

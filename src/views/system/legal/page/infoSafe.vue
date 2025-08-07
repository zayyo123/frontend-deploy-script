<template>
  <div>
    <div class="title mb20" v-if="!isOtherClick">
      <span>开启后,系统中相关字段信息将强制脱敏</span>
      <el-switch class="myswitch ml20" v-model="mainSwitch.state" active-color="#2ECC71" :active-value="0"
        :inactive-value="1" active-text="开" inactive-text="关" @change="mainSwitchchange"
        v-if="checkPermi(['system:infoSafe:allStatus'])"></el-switch>
    </div>
    <div class="flex-span mb20" v-else>
      <span class="blue-text" @click="openDialog">已选择{{ selectNum }}个账号</span>
    </div>
    <div class="flex-span mb20">
    </div>
    <el-table :data="dataList" v-show="mainSwitch.state === 0">
      <el-table-column label="字段" :prop="isOrgList ? 'fieldname' : 'legalName'" align="center"
        width="150"></el-table-column>
      <el-table-column label="状态" prop="status" align="center" width="150" v-if="isOrgList">
        <template #default="{ row }">
          <el-switch class="myswitch" v-model="row.status" active-color="#2ECC71" :active-value="0" :inactive-value="1"
            active-text="开" inactive-text="关" :disabled="mainSwitch.status === 1"
            v-if="checkPermi(['system:infoSafe:status'])" @change="itemChange(row)"></el-switch>
        </template>
      </el-table-column>
      <el-table-column v-else label="状态" prop="state" align="center" width="150">
        <template #default="{ row }">
          <el-switch class="myswitch" v-model="row.state" active-color="#2ECC71" :active-value="0" :inactive-value="1"
            active-text="开" inactive-text="关" :disabled="mainSwitch.state === 1"
            v-if="checkPermi(['system:infoSafe:status'])" @change="itemChange(row)" />
        </template>
      </el-table-column>
      <el-table-column label="脱敏规则" :prop="isOrgList ? 'rules' : 'remark'" align="center"
        show-overflow-tooltip></el-table-column>
    </el-table>
    <p class="ps-red" v-if="!isOtherClick">PS: 此处的操作对所有的账号统一设置生效，若员工管理处单独对某些账号设置后，这里将不会体现</p>
    <selected ref="selectedRef" />
  </div>
</template>

<script setup>
import { getInfoSecurity, updaetInfoSecurityState, initSelectedAccount } from "@/api/system/legal/infoSafe";
import selected from "../dialog/selected";
import { checkPermi } from "@/utils/permission";
import { useRoute } from "vue-router";
const { proxy } = getCurrentInstance();
import { data } from "../data/index";
import { time } from "echarts";
const mainSwitch = ref({
  state: 1,
});
const dataList = ref([]);
const route = useRoute();

const props =
  defineProps({
    isOtherClick: {
      required: true,
    },
    selectNum: {
      required: true,
    },
    selectId: {
      default: [],
    }
  });

const isOrgList = ref(false);

// //确保dom更新后再执行其他操作,避免数据未渲染,判断表格使用默认数据还是返回数据
const updateIsOrgList = async () => {
  setTimeout(() => {

    isOrgList.value = JSON.parse(sessionStorage.getItem("title")) === "已选机构列表";
    if (isOrgList.value) {
      if (route.query.newData !== sessionStorage.getItem("newData")) {
        console.log(1, route.query.newData, sessionStorage.getItem("newData"))

        dataList.value = JSON.parse(JSON.stringify(data));
      }

    }
  }, 0)
  await nextTick();
};

watch(()=> route, () => {
  updateIsOrgList();
}, { immediate: true }, { deep: true })

onActivated(() => {
  console.log(111111111)
  updateIsOrgList();
  if (!props.isOtherClick) {
    getList();
  }
})
//提取机构 字段与对应的开关信息
function getDesensitizationStatusMap() {
  const map = {};
  dataList.value.forEach(item => {
    map[item.filed] = item.status === 1 ? 0 : 1;
  });
  return map;
  
}

onMounted(()=>{
  console.log("onMounted")
  const title = JSON.parse(sessionStorage.getItem("title"));
  // if (title == '已选机构列表') {
    dataList.value = JSON.parse(JSON.stringify(data));

  // }
})

//初始化批量脱敏的已选择账号
watch(() => props.isOtherClick, (newVal) => {
  const time = sessionStorage.getItem("newData") || undefined;
  
  if (!time ||(route.query.newData !== time && route.query.newData)) {
    sessionStorage.setItem("newData", route.query.newData);
  }
  console.log(time,"time",route.query.newData)
  if (newVal) {
    const title = JSON.parse(sessionStorage.getItem("title"));
    if (title == '已选账号列表') {
      initSelectedAccount({ userIdList: props.selectId, pageSource: 2 }).then(res => {
        mainSwitch.value.state = 0;
        console.log(4)
        dataList.value = res.data.item || [];
      });
    }
    if (title == '已选机构列表') {
      initSelectedAccount({ teamIdList: props.selectId, pageSource: 3 }).then(res => {
        console.log(time,"time1",route.query.newData)
        if (route.query.newData !== time) {
          mainSwitch.value.state = 0;
          console.log(3)
          dataList.value = JSON.parse(JSON.stringify(data));
        }else{
          mainSwitch.value.state = 0;
        }

      });
    }
  } else {
    mainSwitch.value.state = 1;
    console.log(333333333333)
    getList();
  }
}, { immediate: true })
//获取列表
function getList() {
  if (props.isOtherClick) { return }
  const title = JSON.parse(sessionStorage.getItem("title"));
  if(title == "已选账号列表"){
    getInfoSecurity().then((res) => {
    mainSwitch.value.state = res.data.mainSwitch.state;
    console.log(2)
    dataList.value = res.data.item;
  });
  }
 
}
getList();

//主开关
function mainSwitchchange() {
  console.log("接口1111")
  updaetInfoSecurityState({ ...mainSwitch.value, pageSource: 1, legalKey: "main_switch" })
    .then(() => { })
    .catch(() => {
      getList();
    });
}

function itemChange(row) {
  let requestData;
  const title = JSON.parse(sessionStorage.getItem("title"));
  if (props.isOtherClick) {
    if (title === "已选账号列表") {
      requestData = { ...row, pageSource: 2, userIdList: props.selectId };
    } else if (title === "已选机构列表") {
      const statusMap = getDesensitizationStatusMap();
      requestData = {
        ...statusMap,
        pageSource: 3,
        teamIdList: props.selectId
      };
    }
  } else {
    requestData = { ...row, pageSource: 1 };
  };

  updaetInfoSecurityState(requestData)
    .then(() => { console.log("接口222")})
    .catch((err) => {
      console.error(err);
      console.log("接口222222")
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
  color: #409EFF;
  cursor: pointer;
  user-select: none;
  text-decoration: underline;
}

.ps-red {
  margin-top: 10px;
  color: red;
}
</style>

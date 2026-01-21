<template>
  <div>
    <div class="title mb20 flex-between">
      <div>
        <span>开启后，禁用复制系统所有页面</span>
        <el-switch
          class="myswitch ml20"
          v-model="mainSwitch.state"
          active-color="#2ECC71"
          :active-value="0"
          :inactive-value="1"
          active-text="开"
          inactive-text="关"
          @change="mainSwitchchange"
        ></el-switch>
      </div>
      <div>
        <span class="blue-text" @click="openDialog"
          >已选择{{ selectNum }}个账号</span
        >
      </div>
    </div>
    <div class="flex-span mb20"></div>

    <selected ref="selectedRef" />
  </div>
</template>

<script setup>
import { updatePageLimit } from "@/api/system/user";
import { initSelectedAccount } from "@/api/system/legal/infoSafe";
import selected from "../dialog/selected";
import { checkPermi } from "@/utils/permission";
import { useRoute } from "vue-router";
import { nextTick } from "vue";
const { proxy } = getCurrentInstance();
import { data } from "../data/index";

const mainSwitch = ref({
  state: 0,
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
  operationType: {
    default: '',
  },
});

const isOrgList = ref(false);

//确保dom更新后再执行其他操作,避免数据未渲染,判断表格使用默认数据还是返回数据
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
    if (route.query.title == "已选账号列表") {
      var req = {
        userIdList: props.selectId,
        pageSource: 2,
      };
      isInit.value = true;
      if (route.query.newData !== time) {
        initSelectedAccount(req)
          .then((res) => {
            mainSwitch.value.state = 0;
            dataList.value = res.data.item || [];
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

//主开关更改
function mainSwitchchange(val) {
  // 调用新的更新页面限制接口
  updatePageLimit({ 
    pageSource: 2, 
    state: val, 
    userIdList: props.selectId 
  }).then(() => {
    proxy.$modal.msgSuccess("操作成功");
  }).catch(() => {
    mainSwitch.value.state = val === 0 ? 1 : 0; // 恢复原状态
  });
}

function itemChange(row) {
  if (isInit.value) return;
  let requestData;
  if (props.isOtherClick) {
    if (route.query.title === "已选账号列表") {
      requestData = { ...row, pageSource: 2, userIdList: props.selectId };
    } else if (route.query.title === "已选机构列表") {
      requestData = {
        ...row,
        pageSource: 3,
        teamIdList: props.selectId,
      };
    }
  } else {
    requestData = { ...row, pageSource: 1 };
  }


}

//打开已选账号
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

.flex-between {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.flex-span {
  display: flex;
  justify-content: flex-start;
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

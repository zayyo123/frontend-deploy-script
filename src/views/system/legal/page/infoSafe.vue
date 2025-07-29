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
      <span class="blue-text" @click="openDialog">已选择{{selectNum}}个账号</span>
    </div>
    <div class="flex-span mb20">
    </div>
    <el-table :data="dataList">
      <el-table-column
        label="字段"
        prop="legalName"
        align="center"
        width="150"
      ></el-table-column>
      <el-table-column label="状态" prop="state" align="center" width="150">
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
          ></el-switch>
        </template>
      </el-table-column>
      <el-table-column
        label="脱敏规则"
        prop="remark"
        align="center"
        show-overflow-tooltip
      ></el-table-column>
    </el-table>
    <p class="ps-red" v-if="!isOtherClick">PS: 此处的操作对所有的账号统一设置生效，若员工管理处单独对某些账号设置后，这里将不会体现</p>
    <selected ref="selectedRef"/>
  </div>
</template>

<script setup>
import { getInfoSecurity, updaetInfoSecurityState ,initSelectedAccount} from "@/api/system/legal/infoSafe";
import selected from "../dialog/selected";
import { checkPermi } from "@/utils/permission";
import { useRoute } from "vue-router";
const { proxy } = getCurrentInstance();
const mainSwitch = ref({
  state: 1,
});
const dataList = ref([]);
const route =useRoute();
const props= 
  defineProps({
    isOtherClick: {
      required: true,
    },
    selectNum: {
      required: true,
    },
    selectId:{
      default: [],
    }
  });

//初始化
watch(() => props.isOtherClick, (newVal) => {  
  if (newVal) {
    const title = JSON.parse(sessionStorage.getItem("title"));
    if(title =='已选账号列表'){
    initSelectedAccount({userIdList: props.selectId, pageSource: 2}).then(res => { 
        mainSwitch.value.state = 0;
        dataList.value = res.data.item || [];
      // });
    });
    }
    if(title =='已选机构列表'){
    initSelectedAccount({teamIdList: props.selectId, pageSource: 3}).then(res => { 
        mainSwitch.value.state = 0;
        dataList.value = res.data.item || [];
    });
    }
  }
}, { immediate: true })
//获取列表
function getList() {
 if(props.isOtherClick){return}
 console.log(props.isOtherClick,"aaa")
  getInfoSecurity().then((res) => {
    mainSwitch.value = res.data.mainSwitch || {};
    dataList.value = res.data.item || [];
  });
}
getList();

//主开关
function mainSwitchchange() {
  updaetInfoSecurityState({...mainSwitch.value,pageSource:1,legalKey:"main_switch"})
    .then(() => {})
    .catch(() => {
      getList();
    });
}
function itemChange(row) {
  const title = JSON.parse(sessionStorage.getItem("title"));

  const requestData = title === "已选账号列表"
    ? { ...row, pageSource: 1, userIdList: props.selectId }
    : title === "已选机构列表"
      ? (() => {
          const { userIdList, ...rest } = row; // 移除 userIdList
          return {
            ...rest,
            pageSource: 3,
            teamIdList: props.selectId
          };
        })()
      : { ...row };

  updaetInfoSecurityState(requestData)
    .then(() => {})
    .catch((err) => {
      console.log(err);
    });
}


//打开已选择员工弹窗
function openDialog() {
  console.log("打开已选择员工弹窗");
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

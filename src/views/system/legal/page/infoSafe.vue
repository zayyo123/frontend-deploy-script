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
    <el-table :data="dataList" v-show="mainSwitch.state===0"> 
      <el-table-column
        label="字段"
        :prop="isOrgList ? 'fieldname' : 'legalName'"
        align="center"
        width="150"
      ></el-table-column>
      <el-table-column label="状态" prop="status" align="center" width="150" v-if="isOrgList">
        <template #default="{ row }">
          <el-switch
            class="myswitch"
            v-model="row.status"
            active-color="#2ECC71"
            :active-value="0"
            :inactive-value="1"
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
import {data} from "../data/index";
const mainSwitch = ref({
  state: 1,
});
const dataList = ref([]);
const route =useRoute();
const desensitization= ref([
    {
      filed: "dname",
      fieldname: "姓名",
      status: 1,
      rules: "只展示姓名第一个字，例：李**",
    },
    {
      filed: "numbers",
      fieldname: "手机号码",
      status: 1,
      rules: "脱敏中间四位数字，例:134****4532",
    },
    {
      filed: "cardId",
      fieldname: "证件号码",
      status: 1,
      rules: "前6位和后4位不脱敏，中间脱敏，例:333344********7232",
    },
    {
      filed: "bankCard",
      fieldname: "银行卡号",
      status: 1,
      rules: "除前6位和后4位不脱敏，中间脱敏，例：632243******6543",
    },
    {
      filed: "qq",
      fieldname: "QQ",
      status: 1,
      rules: "除前3位和后3位不脱敏，中间脱敏，例：442***789",
    },
    {
      filed: "weChat",
      fieldname: "微信",
      status: 1,
      rules: "除前3位和后3位不脱敏，中间脱敏，例：442***789",
    },
    {
      filed: "households",
      fieldname: "户籍地址",
      status: 1,
      rules: "从第4位开始脱敏,脱敏8位，例：湖南省花********六组",
    },
    {
      filed: "unitAddress",
      fieldname: "单位详细地址",
      status: 1,
      rules: "从第4位开始脱敏,脱敏8位，例：湖南省花********六组",
    },
    {
      filed: "residentialAddress",
      fieldname: "居住地址",
      status: 1,
      rules: "从第4位开始脱敏,脱敏8位，例：湖南省花********六组",
    },
    {
      filed: "homeAddress",
      fieldname: "家庭地址",
      status: 1,
      rules: "从第4位开始脱敏,脱敏8位，例：湖南省花********六组",
    },
    {
      filed: "entityName",
      fieldname: "单位名称",
      status: 1,
      rules: "从第4位开始脱敏,脱敏8位，例：湖南省花********六组",
    },
  ]);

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

const isOrgList = ref(false);

setTimeout(()=>{
  isOrgList.value =JSON.parse(sessionStorage.getItem("title")) == "已选机构列表";
  if(JSON.parse(sessionStorage.getItem("title")) == "已选账号列表"){
    desensitization.value = JSON.parse(JSON.stringify(data));
  }
},50)

onActivated(()=>{
  isOrgList.value =JSON.parse(sessionStorage.getItem("title")) == "已选机构列表";
  if(JSON.parse(sessionStorage.getItem("title")) == "已选账号列表"){
    desensitization.value = JSON.parse(JSON.stringify(data));
  }
  if (!props.isOtherClick) {
    // 重置 mainSwitch
    mainSwitch.value.state = 1;
    getList();
  }
})

onDeactivated(()=>{
  sessionStorage.removeItem('title')
})
// const isOrgList = ref(false);
// //确保dom更新后再执行其他操作
// const updateIsOrgList = async () => {
//   isOrgList.value = JSON.parse(sessionStorage.getItem("title")) === "已选机构列表";
//   await nextTick();
// };
// updateIsOrgList();
// onActivated(()=>{
//   updateIsOrgList()
//   if (!props.isOtherClick) {
//   // 重置 mainSwitch
//   mainSwitch.value.state = 1;
//   getList();
// }
// })

//提取机构字段与对应的开关信息
function getDesensitizationStatusMap() {
  const map = {};
  desensitization.value.forEach(item => {
    map[item.filed] = item.status;
  });
  return map;
}

//初始化批量脱敏的已选择账号
watch(() => props.isOtherClick, (newVal) => {  
  if (newVal) {
    const title = JSON.parse(sessionStorage.getItem("title"));
    const normalizedSelectId = Array.isArray(props.selectId) ? props.selectId : [props.selectId];
    if(title =='已选账号列表'){
    initSelectedAccount({userIdList: normalizedSelectId, pageSource: 2}).then(res => { 
        mainSwitch.value.state = 0;
        dataList.value = res.data.item || [];
    });
    }
    if(title =='已选机构列表'){
    initSelectedAccount({teamIdList: normalizedSelectId, pageSource: 3}).then(res => { 
        mainSwitch.value.state = 0;
        dataList.value = desensitization.value;
    });
    }
    nextTick(() => {
      isTableReady.value = true;
    });
  }else{
    mainSwitch.value.state = 1;
    getList();
  }
}, { immediate: true })
//获取列表
function getList() {
 if(props.isOtherClick){return}
  getInfoSecurity().then((res) => {
    console.log(res.data.item,"我睡觉😍");
    mainSwitch.value.state =1;
    dataList.value = res.data.item;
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

const isTableReady = ref(false);
function itemChange(row) {
  if (!isTableReady.value) return;
  const title = JSON.parse(sessionStorage.getItem("title"));
  const requestData = title === "已选账号列表" && props.isOtherClick
    ? { ...row, pageSource: 2, userIdList: props.selectId }
    : title === "已选机构列表"
      ? (() => {
          // const { userIdList, ...rest } = row; // 移除 userIdList
          const statusMap = getDesensitizationStatusMap();
          return {
            // ...rest,
            ...statusMap,
            pageSource: 3,
            teamIdList: props.selectId
          };
        })()
      : { ...row ,pageSource:1};

  updaetInfoSecurityState(requestData)
    .then(() => {})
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

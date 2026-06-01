<template>
  <div class="loading-box ">
    <img class="trams-route" src="@/assets/images/loading.svg" />
  </div>
  <div class="sub-progress">
    <div class="back-progress">
      <div class="color-progress" :style="`width:${schedule}%`"></div>
    </div>
    <span> {{ schedule }}%</span>
  </div>
  <div class="progress-tips">分案数据预览加载中，请勿关闭该页面！</div>
  <div class="progress-second-tips">如关闭当前页面则无法预览分案信息，需重新分案！</div>
</template>

<script setup>
import { scheduleAllocation } from "@/api/assets/casemanage.js"
import { ElMessageBox } from "element-plus"
import { useRouter } from "vue-router"
const schedule = ref(0) // 进度值
const timeId = ref(null) // 定时器
const remarks = ref(undefined) // 描述
const hasShowLawsuitConfigError = ref(false) // 诉讼配置缺失提示只弹一次
const lawsuitConfigErrorMessage = "即将委案调诉通机构的案件，所属的资产批次，暂未关联诉讼配置，请先前往关联诉讼配置。"
const router = useRouter()
const props = defineProps({
  getData: {
    type: Function
  },
  scheduleName: {
    type: String
  }
})
const normal = ref(true)
async function pollTime(scheduleNo, num) {
  normal.value = true
  // 每次开始新一轮轮询时，允许再次弹出“诉讼配置缺失”提示
  hasShowLawsuitConfigError.value = false
  if (num) {
    schedule.value = 0
  } else {
    schedule.value = sessionStorage.getItem(props.scheduleName)
  }
  while (true) {
    if (schedule.value == 100 || !normal.value) {
      return false
    }
    getSchedule(scheduleNo)
    await new Promise(resolve => timeId.value = setTimeout(resolve, 1000));
  }
}

function getSchedule(scheduleNo) {
  const reqForm = { scheduleNo }
  scheduleAllocation(reqForm).then(res => {
    if (res.code == 200) {
      if (res?.data?.tstLawsuitConfigError) {
        normal.value = false
        remarks.value = lawsuitConfigErrorMessage
        props.getData({
          ...res.data,
          normal: false,
          remarks: lawsuitConfigErrorMessage
        })
        if (!hasShowLawsuitConfigError.value) {
          hasShowLawsuitConfigError.value = true
          ElMessageBox.confirm(lawsuitConfigErrorMessage, "提示", {
            confirmButtonText: "立即前往",
            cancelButtonText: "知道了",
            showClose: false,
            closeOnClickModal: false,
            closeOnPressEscape: false,
            type: "warning"
          }).then(() => {
            router.push("/assetLitigationManagement/litigationConfig")
          }).catch(() => {})
        }
        return
      }
      if (res.data.normal) {
        sessionStorage.setItem(props.scheduleName, res.data.schedule)
        schedule.value = res.data.schedule
        remarks.value = res.data.remarks
      }
      normal.value = res.data.normal
      props.getData(res.data)
    }
  })
}

defineExpose({ pollTime })
</script>

<style lang="scss" scoped>
.loading-box {
  display: flex;
  justify-content: center;
  margin-top: 100px;
}

.sub-progress {
  display: flex;
  align-items: center;
  width: 310px;
  margin: 40px auto 20px;
  height: 8px;

  .back-progress {
    height: 8px;
    background-color: #cccccc;
    width: 95%;

    .color-progress {
      height: 8px;
      background-color: var(--theme);
    }
  }

  span {
    margin-left: 10px;
  }
}

.progress-tips,
.progress-second-tips {
  text-align: center;
  font-size: 18px;
  margin-top: 20px;
  color: var(--theme);
}

.progress-second-tips {
  font-size: 12px;
  margin-top: 10px;
}

.trams-route {
  transform: rotate;
  animation: rotate 2.5s linear infinite;
}

.rotate {
  animation: rotate 2s linear infinite;
}

@keyframes rotate {
  from {
    transform: rotate(0deg);
    /* 初始角度为0 */
  }

  to {
    transform: rotate(360deg);
    /* 最终角度为360度，即一周 */
  }
}
</style>

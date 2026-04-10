<template>
  <div class="top-right-btn">
    <el-row>
      <el-tooltip v-if="types.includes(1)" class="item" effect="dark" :content="showSearch ? '隐藏搜索' : '显示搜索'" placement="top">
        <el-button circle icon="Search" @click="toggleSearch()" />
      </el-tooltip>
      <el-tooltip v-if="types.includes(2)" class="item" effect="dark" content="刷新" placement="top">
        <el-button circle icon="Refresh" @click="refresh()" />
      </el-tooltip>
      <el-tooltip class="item" effect="dark" content="显隐列" placement="top" v-if="columns">
        <el-button circle icon="Menu" @click="showColumn()" />
      </el-tooltip>
    </el-row>
    <el-dialog :title="title" v-model="open" append-to-body>
      <el-transfer
        :titles="['显示', '隐藏']"
        v-model="value"
        :data="columns"
        @change="dataChange"
      ></el-transfer>
    </el-dialog>
  </div>
</template>

<script setup>
import {
  saveHideConfig,
} from '@/api/rightBtn'
const props = defineProps({
  showSearch: {
    type: Boolean,
    default: true,
  },
  columns: {
    type: Array,
  },
  types: {
    type: Array,
    default: [1,2,3]
  },
  tabTitle: {
    type: String,
    default: "",//发送到后端的对应页面列表
  }
})

const emits = defineEmits(['update:showSearch', 'queryTable']);

// 显隐数据
const value = ref([]);
// 弹出层标题
const title = ref("显示/隐藏");
// 是否显示弹出层
const open = ref(false);

// 搜索
function toggleSearch() {
  emits("update:showSearch", !props.showSearch);
}

// 刷新
function refresh() {
  emits("queryTable");
}
// 右侧列表元素变化
function dataChange(data) {
  console.log('发生了变化')
    for (let item in props.columns) {
    const key = props.columns[item].key;
    props.columns[item].visible = !data.includes(key);
  }

  if(props.tabTitle){
    saveHideConfig({//更新隐藏列配置
      tabTitle: props.tabTitle,
      valueList: props.columns
      .filter(item => !item.visible)
      .map(item => item.label),
    });
  }
}

// 打开显隐列dialog
function showColumn() {
  // 显隐列初始默认隐藏列:直接根据当前 columns 重新生成一次隐藏列列表，避免更改隐藏列表时需要第二次才生效
  value.value = props.columns
    .filter(item => item.visible === false)
    .map(item => item.key);
  open.value = true;
}


</script>

<style lang='scss' scoped>
:deep(.el-transfer__button) {
  display: block;
  margin-left: 0px;
}
:deep(.el-transfer__button:first-child) {
  margin-bottom: 10px;
}

.my-el-transfer {
  text-align: center;
}
</style>
<template>
  <div class="app-container">
     <el-row :gutter="20" style="height: 100%">
      <el-col :span="4" :xs="24">
        <div class="head-container tree-height">
          <div class="home-style" @click="clickAll">
            <el-icon>
              <home-filled />
            </el-icon>
            <span class="ml5">机构诉讼费排名</span>
          </div>
          <div class="home-box">
            <div class="home-item" v-for="item in assetsOptions" :key="item.name">
              <div class="home-item-title">
                <span>{{ item.name }}</span>
                <span class="home-item-count ml10">({{ item.count }})</span>
              </div>               
            </div>
          </div>
        </div>
      </el-col>
      <el-col :span="20" :xs="24">
        <lawsuit ref="lawsuitRef" />
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import lawsuit from './page/lawsuit';
const { proxy } = getCurrentInstance();
const router = useRouter();
const route = useRoute();
const store = useStore()
const assetsName = ref("");
console.log(route)

const assetsOptions = ref([
    {name:'芙蓉律所',count:'10800.00元'},
    {name:'恒天律所',count:'12000.00元'},
    {name:'海德律所',count:'8600.50元'},
    {name:'华泰律所',count:'10800.00元'},
]);

</script>

<style lang="scss" scoped>
.home-box{
    color:#666;
    min-height: 800px;
    border-right: 1px solid #f1f1f1;
    margin-top: 20px;
    .home-item{
        padding: 10px 20px;
        font-size: 15px;
        cursor: pointer;
    }
    .home-item:hover{
        background-color: #e6f7ff;
        border-right: 2px solid #1890ff;
    }
}
</style>
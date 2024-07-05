<template>
  <div class="app-container">
    <div class="img-box mb20">
      <img src="@/assets/images/lawyer.png" />
    </div>
    <!-- <el-row>
      <el-col :span="17">
        <div id="mapDom" style="height: 700px; width: 100%"></div>
      </el-col>
      <el-col style="box-shadow: 0px 2px 4px 1px rgba(171, 186, 223, 0.2)" :span="7">
        <div class="rankingInfo-box">
          <div class="box-top">
            <div class="top-title">律所排名</div>
            <div class="top-tab">
              <el-radio-group v-model="tabsValue">
                <el-radio-button :label="0">立案数量</el-radio-button>
                <el-radio-button :label="1">立案金额</el-radio-button>
              </el-radio-group>
            </div>
          </div>
          <hr style="background-color: #ebeef5" />
          <ul class="box-bottom">
            <li v-for="(item, index) in tabsInfoData" :key="index">
              <div>
                <span
                  :style="{ backgroundColor: index + 1 <= 3 ? '#F75A5B' : '#409EFF' }"
                  class="sequence-box"
                  >{{ index + 1 }}</span
                >
                <span>{{ item.title }}</span>
              </div>
              <span>{{ item.value }}/件</span>
            </li>
          </ul>

          <pagination
            v-show="tabsTotal > 0"
            :total="tabsTotal"
            layout="prev, pager, next"
            :background="false"
            v-model:page="tabsParams.pageNum"
            v-model:limit="tabsParams.pageSize"
            @pagination="getList"
          />
        </div>
      </el-col>
    </el-row> -->
    <el-form :model="queryParams" ref="queryRef" :inline="true" v-show="showSearch">
      <el-form-item label="律所名称" prop="courtName">
        <el-input
          v-model="queryParams.courtName"
          clearable
          @keyup.enter="handleQuery"
          placeholder="输入搜索关键词"
          style="width: 240px"
        />
      </el-form-item>
      <el-form-item label="时间范围" prop="timeRange">
        <el-date-picker
          style="width: 240px"
          v-model="queryParams.timeRange"
          value-format="YYYY-MM-DD"
          type="daterange"
          range-separator="-"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
        />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="Search" @click="antiShake(handleQuery)"
          >搜索</el-button
        >
        <el-button icon="Refresh" @click="antiShake(resetQuery)">重置</el-button>
      </el-form-item>
    </el-form>

    <el-row :gutter="10" class="mb10 height32">
      <el-col :span="2.5" class="mr10">
        <el-button
          v-hasPermi="['ranking:lawyerRank:batchexport']"
          type="primary"
          plain
          @click="handleBatchExport()"
          >批量导出</el-button
        >
      </el-col>

      <right-toolbar
        v-model:showSearch="showSearch"
        @queryTable="getList"
        :columns="columns"
      ></right-toolbar>
    </el-row>

    <el-table
      v-loading="loading"
      :data="dataList"
      ref="multipleTableRef"
      @selection-change="handleSelectionChange"
    >
      <el-table-column type="selection" width="44px" align="right" />
      <el-table-column
        label="综合排名"
        align="center"
        key="id"
        prop="id"
        v-if="columns[0].visible"
      />
      <el-table-column
        label="律所名称"
        align="center"
        key="courtName"
        prop="courtName"
        :width="250"
        v-if="columns[1].visible"
      />
      <el-table-column
        label="立案数量"
        align="center"
        key="liannum"
        prop="liannum"
        show-overflow-tooltip
        v-if="columns[2].visible"
      />
      <el-table-column
        label="立案金额"
        align="center"
        key="lianmoney"
        prop="lianmoney"
        show-overflow-tooltip
        v-if="columns[3].visible"
      />
      <el-table-column
        label="开庭数量"
        align="center"
        key="kaitingnum"
        prop="kaitingnum"
        show-overflow-tooltip
        v-if="columns[4].visible"
      />
      <el-table-column
        label="开庭金额"
        align="center"
        key="kaitingmoney"
        prop="kaitingmoney"
        show-overflow-tooltip
        v-if="columns[5].visible"
      />
      <el-table-column
        label="执行数量"
        align="center"
        key="zhixingnum"
        prop="zhixingnum"
        show-overflow-tooltip
        v-if="columns[6].visible"
      />
      <el-table-column
        label="执行金额"
        align="center"
        key="zhixingmoney"
        prop="zhixingmoney"
        show-overflow-tooltip
        v-if="columns[7].visible"
      />
      <el-table-column
        label="保全数量"
        align="center"
        key="baoquannum"
        prop="baoquannum"
        show-overflow-tooltip
        v-if="columns[8].visible"
      />
      <el-table-column
        label="保全金额"
        align="center"
        key="baoquanmoney"
        prop="baoquanmoney"
        show-overflow-tooltip
        v-if="columns[9].visible"
      />
      <el-table-column
        label="领款数量"
        align="center"
        key="lingkuannum"
        prop="lingkuannum"
        show-overflow-tooltip
        v-if="columns[10].visible"
      />
      <el-table-column
        label="领款金额"
        align="center"
        key="lingkuanmoney"
        prop="lingkuanmoney"
        show-overflow-tooltip
        v-if="columns[11].visible"
      />
    </el-table>

    <!-- <pagination
      v-show="total > 0"
      :total="total"
      v-model:page="queryParams.pageNum"
      v-model:limit="queryParams.pageSize"
      @pagination="getList"
    /> -->
  </div>
</template>

<script setup name="LawyerRank">
import * as echarts from "echarts";
import logoIcon from "@/assets/logo/logo.png";
import china from "../china.json";
import { getCityPositionByName } from "./data";
const { proxy } = getCurrentInstance();

const loading = ref(false);
const showSearch = ref(true);
const total = ref(0);

const tabsValue = ref(0);

const tabsInfoData = ref([
  { title: "北京市第一中级人民法院", value: "1866" },
  { title: "广东省广州市中级人民法院", value: "1562" },
  { title: "广东省高级人民法院", value: "1235" },
  { title: "山东省东营市中级人民法院", value: "985" },
  { title: "河南省商丘市中级人民法院", value: "866" },
  { title: "天津市第二中级人民法院", value: "848" },
  { title: "吉林省吉林市中级人民法院分院", value: "658" },
  { title: "浙江省绍兴市中级人民法院", value: "654" },
  { title: "福建省福州市中级人民法院", value: "555" },
  { title: "上海市高级人民法院", value: "534" },
]);

const dataList = ref([]);
const selectedArr = ref([]);
const queryParams = ref({
  pageNum: 1,
  pageSize: 10,
  courtName: undefined,
  timeRange: undefined,
});

const tabsParams = ref({
  pageNum: 1,
  pageSize: 10,
});

const tabsTotal = ref(0);

const rangFields = ["timeRange"]; //范围字段

// 列显隐信息
const columns = ref([
  { key: 0, label: `综合排名`, visible: true },
  { key: 1, label: `法院名称`, visible: true },
  { key: 2, label: `立案数量`, visible: true },
  { key: 3, label: `立案金额`, visible: true },
  { key: 4, label: `开庭数量`, visible: true },
  { key: 5, label: `开庭金额`, visible: true },
  { key: 6, label: `执行数量`, visible: true },
  { key: 7, label: `执行金额`, visible: true },
  { key: 8, label: `保全数量`, visible: true },
  { key: 9, label: `保全金额`, visible: true },
  { key: 10, label: `领款数量`, visible: true },
  { key: 11, label: `领款金额`, visible: true },
]);

//批量导出
function handleBatchExport() {}

// 列表数据选择
function handleSelectionChange(selection) {
  selectedArr.value = selection;
}

//获取列表
function getList() {
  loading.value = true;
  setTimeout(() => {
    total.value = 10;
    dataList.value = [
      {
        id: 1,
        courtName: "法德东恒律师事务所",
        liannum: 1524524.0,
        lianmoney: 1000000.0,
        lianfangnum: 45552,
        lianfangmoney: 1000000.0,
        kaitingnum: 100,
        kaitingmoney: 10000,
        zhixingnum: 100,
        zhixingmoney: 10000,
        baoquannum: 100,
        baoquanmoney: 10000,
        lingkuannum: 1205,
        lingkuanmoney: 100000.0,
      },
      {
        id: 2,
        courtName: "众成清泰律师事务所",
        liannum: 1024524.0,
        lianmoney: 1000000.0,
        lianfangnum: 35552,
        lianfangmoney: 1000000.0,
        kaitingnum: 100,
        kaitingmoney: 10000,
        zhixingnum: 100,
        zhixingmoney: 10000,
        baoquannum: 100,
        baoquanmoney: 10000,
        lingkuannum: 905,
        lingkuanmoney: 100000.0,
      },
      {
        id: 3,
        courtName: "求正沃德律师事务所",
        liannum: 924524.0,
        lianmoney: 1000000.0,
        lianfangnum: 25552,
        lianfangmoney: 1000000.0,
        kaitingnum: 100,
        kaitingmoney: 10000,
        zhixingnum: 100,
        zhixingmoney: 10000,
        baoquannum: 100,
        baoquanmoney: 10000,
        lingkuannum: 805,
        lingkuanmoney: 100000.0,
      },
      {
        id: 4,
        courtName: "广信君达律师事务所（广州）",
        liannum: 704524.0,
        lianmoney: 1000000.0,
        lianfangnum: 15552,
        lianfangmoney: 1000000.0,
        kaitingnum: 100,
        kaitingmoney: 10000,
        zhixingnum: 100,
        zhixingmoney: 10000,
        baoquannum: 100,
        baoquanmoney: 10000,
        lingkuannum: 705,
        lingkuanmoney: 100000.0,
      },
      {
        id: 5,
        courtName: "泰和泰律师事务所",
        liannum: 52828.0,
        lianmoney: 1000000.0,
        lianfangnum: 9552,
        lianfangmoney: 1000000.0,
        kaitingnum: 100,
        kaitingmoney: 10000,
        zhixingnum: 100,
        zhixingmoney: 10000,
        baoquannum: 100,
        baoquanmoney: 10000,
        lingkuannum: 605,
        lingkuanmoney: 100000.0,
      },
      {
        id: 6,
        courtName: "海普睿诚律师事务所",
        liannum: 50024.0,
        lianmoney: 1000000.0,
        lianfangnum: 8552,
        lianfangmoney: 1000000.0,
        kaitingnum: 100,
        kaitingmoney: 10000,
        zhixingnum: 100,
        zhixingmoney: 10000,
        baoquannum: 100,
        baoquanmoney: 10000,
        lingkuannum: 605,
        lingkuanmoney: 100000.0,
      },
      {
        id: 7,
        courtName: "珠穆朗玛律师事务所",
        liannum: 44524.0,
        lianmoney: 1000000.0,
        lianfangnum: 7552,
        lianfangmoney: 1000000.0,
        kaitingnum: 100,
        kaitingmoney: 10000,
        zhixingnum: 100,
        zhixingmoney: 10000,
        baoquannum: 100,
        baoquanmoney: 10000,
        lingkuannum: 1205,
        lingkuanmoney: 100000.0,
      },
      {
        id: 8,
        courtName: "元正盛业律师事务所",
        liannum: 44524.0,
        lianmoney: 1000000.0,
        lianfangnum: 452,
        lianfangmoney: 1000000.0,
        kaitingnum: 100,
        kaitingmoney: 10000,
        zhixingnum: 100,
        zhixingmoney: 10000,
        baoquannum: 100,
        baoquanmoney: 10000,
        lingkuannum: 45,
        lingkuanmoney: 100000.0,
      },
      {
        id: 9,
        courtName: "华人律师事务所",
        liannum: 524.0,
        lianmoney: 1000000.0,
        lianfangnum: 232,
        lianfangmoney: 1000000.0,
        kaitingnum: 100,
        kaitingmoney: 10000,
        zhixingnum: 100,
        zhixingmoney: 10000,
        baoquannum: 100,
        baoquanmoney: 10000,
        lingkuannum: 45,
        lingkuanmoney: 100000.0,
      },
      {
        id: 10,
        courtName: "珠穆朗玛律师事务所",
        liannum: 124.0,
        lianmoney: 1000000.0,
        lianfangnum: 452,
        lianfangmoney: 1000000.0,
        kaitingnum: 100,
        kaitingmoney: 10000,
        zhixingnum: 100,
        zhixingmoney: 10000,
        baoquannum: 100,
        baoquanmoney: 10000,
        lingkuannum: 45,
        lingkuanmoney: 100000.0,
      },
    ];
    loading.value = false;
  }, 500);
}
getList();

//搜索
function handleQuery() {
  queryParams.value.pageNum = 1;
  getList();
}

//重置搜索
function resetQuery() {
  proxy.resetForm("queryRef");
  handleQuery();
}

let mockData = ref([
  {
    name: "北京",
    value: "北京市第一中级人民法院",
    color: "#F75A5B",
    roundSize: 20,
    show: true,
  },
  {
    name: "广州",
    value: "广东省广州市中级人民法院",
    color: "#F75A5B",
    roundSize: 20,
    show: true,
  },
  {
    name: "天津",
    value: "天津中级人民法院",
    color: "#F75A5B",
    roundSize: 20,
    show: false,
  },
]);

const createMap = () => {
  let data = mockData.value.map((i) => {
    let cityPosition = getCityPositionByName(i.name).value;
    return {
      name: i.name,
      value: cityPosition.concat(i.value),
      color: i.color,
      roundSize: i.roundSize,
      show: i.show,
    };
  });

  nextTick(() => {
    let initMap = echarts.init(document.querySelector("#mapDom"));
    echarts.registerMap("china", china);
    initMap.setOption({
      backgroundColor: "transparent", // 设置背景色透明
      tooltip: {
        trigger: "item",
        show: true,
        triggerOn: "mousemove",
        borderColor: "#fff",
        backgroundColor: "#fff",
        formatter: (value) => {
          return value.data.value[2];
        },
      },
      title: {
        text:
          "{roundBox1|}{title|回款金额 > 5w}{roundBox2|}{title|回款金额 > 25w}{roundBox3|}{title|回款金额 > 50w}",
        textStyle: {
          rich: {
            title: {
              fontSize: 12,
              color: "#333",
              padding: [2, 20, 0, 5],
            },
            roundBox1: {
              width: 12,
              height: 12,
              backgroundColor: "#FED23D",
              borderRadius: 50,
            },
            roundBox2: {
              width: 12,
              height: 12,
              backgroundColor: "#FE993B",
              borderRadius: 50,
            },
            roundBox3: {
              width: 12,
              height: 12,
              backgroundColor: "#F75A5B",
              borderRadius: 50,
            },
          },
        },
      },
      // 必须设置
      // 地图阴影配置
      geo: {
        show: true,
        map: "china",
        tooltip: {
          trigger: "item",
          show: true,
          triggerOn: "mousemove",
          borderColor: "#fff",
          backgroundColor: "#fff",
          textStyle: {
            color: "#000",
            fontWeight: "bold",
          },
          formatter: (value) => {
            return value.data.value[2];
          },
        },
        label: {
          show: false,
        },
        zoom: 1.25,
        silent: true, // 不响应鼠标时间
        show: true,
        roam: false, // 地图缩放和平移
        aspectScale: 0.85, // scale 地图的长宽比
        itemStyle: {
          borderColor: "#0FA3F0",
          borderWidth: 1,
          areaColor: "#070f71",
          shadowColor: "rgba(1,34,73,0.48)",
          shadowBlur: 10,
          shadowOffsetX: -10,
          shadowOffsetY: 10,
        },
        select: {
          disabled: true,
        },
        emphasis: {
          disabled: true,
          areaColor: "#00F1FF",
        },
        // 地图区域的多边形 图形样式 阴影效果
        // z值小的图形会被z值大的图形覆盖
        top: "10%",
        left: "center",
        // 去除南海诸岛阴影 series map里面没有此属性
        regions: [
          {
            name: "南海诸岛",
            selected: false,
            emphasis: {
              disabled: true,
            },
            itemStyle: {
              areaColor: "#00000000",
              borderColor: "#00000000",
            },
          },
        ],
        z: 1,
      },
      series: [
        // 地图配置
        {
          type: "map",
          map: "china",
          zoom: 1.25,
          tooltip: {
            show: false,
          },
          label: {
            show: true, // 显示省份名称
            color: "#000",
            align: "center",
            // fontSize: 10,
          },
          top: "10%",
          left: "center",
          aspectScale: 0.85,
          roam: false, // 地图缩放和平移
          itemStyle: {
            borderColor: "#ffffff", // 省分界线颜色  阴影效果的
            borderWidth: 1,
            areaColor: "#6ec8f0",
            opacity: 1,
          },
          // 去除选中状态
          select: {
            disabled: true,
          },
          // 控制鼠标悬浮上去的效果
          emphasis: {
            // 聚焦后颜色
            disabled: false, // 开启高亮
            label: {
              align: "center",
              color: "#000",
            },
            itemStyle: {
              color: "#ffffff",
              areaColor: "#0075f4", // 阴影效果 鼠标移动上去的颜色
            },
          },
          z: 2,
          data: data,
        },
        {
          type: "scatter",
          coordinateSystem: "geo",
          symbol: "pin",
          symbolSize: (rawValue, params) => {
            return params.data.roundSize;
          },
          label: {
            normal: {
              formatter: (value) => {
                return "{title|" + value.data.value[2] + " }";
              },
              show: (rawValue, params) => {
                return params.data.show;
              },
              lineHeight: 20,
              backgroundColor: "#fff",
              padding: [5, 15, 4],
              fontSize: 14,
              position: "top",
              rich: {
                title: {
                  color: "#000",
                  fontWeight: "bold",
                  padding: [0, 0, 0, 10],
                },
                vIcon: {
                  name: "logoIcon",
                  width: 20,
                  height: 20,
                  align: "left",
                  backgroundColor: {
                    image: logoIcon,
                  },
                },
              },
            },
          },
          itemStyle: {
            //标志颜色
            color: function (value) {
              return value.data.color;
            },
          },
          z: 2,
          data: data,
        },
      ],
    });
    initMap.on("click", (params) => {
      console.log(params, "params");
    });
  });
};

onMounted(() => {
  createMap();
});
</script>

<style lang="scss" scoped>
.img-box {
  width: 100%;
  height: 684px;
  img {
    width: 100%;
    height: 100%;
  }
}

.rankingInfo-box {
  .box-top {
    padding: 18px 20px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    .top-title {
      position: relative;
      color: #333;
      font-size: 16px;

      &::before {
        content: "";
        position: absolute;
        left: -10px;
        top: 1px;
        width: 3px;
        height: 20px;
        background-color: #409eff;
        border-radius: 5px;
      }
    }
  }

  .box-bottom {
    padding: 20px;
    display: flex;
    flex-direction: column;
    gap: 30px;
    li {
      display: flex;
      justify-content: space-between;
      color: #333;
      list-style: none;

      .sequence-box {
        display: inline-block;
        text-align: center;
        line-height: 20px;
        font-size: 12px;
        width: 20px;
        height: 20px;
        color: #fff;
        border-radius: 5px;
        margin-right: 6px;
      }
    }
  }
}
</style>

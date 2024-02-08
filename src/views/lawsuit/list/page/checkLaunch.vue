<template>
  <div class="app-container">
    <el-row class="mt10 mb10">
      <el-button @click="toBack">返回</el-button>
      <span class="launch-title">诉讼进度</span>
    </el-row>
    <div class="launch">
      <el-table v-loading="loading" ref="multipleTableRef" :data="dataList">
        <el-table-column
          label="时间"
          align="center"
          key="startTime"
          prop="startTime"
          :show-overflow-tooltip="true"
        />
        <el-table-column
          label="诉讼状态"
          align="center"
          key="state"
          prop="state"
          :show-overflow-tooltip="true"
          :formatter="stateFor"
        />

        <el-table-column label="说明" prop="explain" key="explain" align="center" />
        <el-table-column label="附件" fixed="right">
          <template #default="{ row }">
            <span
              class="details-icon"
              v-for="(item, index) in row.fullFilePath.filter(
                (v) => v?.indexOf('.pdf') > -1
              )"
              :key="index"
              @click="openPdf(item)"
              ><svg
                t="1665018069324"
                class="icon"
                viewBox="0 0 1024 1024"
                version="1.1"
                xmlns="http://www.w3.org/2000/svg"
                p-id="2616"
                width="16"
                height="16"
              >
                <path
                  d="M854.6 288.7c6 6 9.4 14.1 9.4 22.6V928c0 17.7-14.3 32-32 32H192c-17.7 0-32-14.3-32-32V96c0-17.7 14.3-32 32-32h424.7c8.5 0 16.7 3.4 22.7 9.4l215.2 215.3zM790.2 326L602 137.8V326h188.2zM633.217 637.256c-15.174-0.489-31.314 0.67-49.65 2.964-24.298-14.987-40.654-35.582-52.274-65.827 0.28-1.152 0.86-3.538 1.063-4.38 0.474-1.958 0.867-3.594 1.243-5.185 4.293-18.13 6.615-31.358 7.3-44.695 0.518-10.074-0.04-19.368-1.827-27.976-3.298-18.584-16.454-29.453-33.021-30.126-15.446-0.627-29.649 7.993-33.281 21.373-5.913 21.612-2.45 50.07 10.08 98.582-15.964 38.056-37.052 82.661-51.203 107.539-18.885 9.74-33.604 18.605-45.953 28.427-16.303 12.966-26.48 26.29-29.286 40.306-1.355 6.48 0.692 14.966 5.36 21.912 5.296 7.879 13.282 12.991 22.855 13.735 24.152 1.877 53.83-23.024 86.59-79.258 3.295-1.09 6.78-2.257 11.026-3.69 2.323-0.783 10.464-3.538 11.91-4.026 7.521-2.54 12.98-4.36 18.376-6.116 23.396-7.612 41.096-12.429 57.21-15.163 27.973 14.973 60.316 24.796 82.098 24.796 17.979 0 30.126-9.319 34.515-23.985 3.857-12.886 0.794-27.824-7.473-36.084-8.56-8.41-24.3-12.434-45.658-13.123z m-247.985 128.42v-0.36l0.126-0.338c1.275-3.421 3.157-7.008 5.6-10.758 4.284-6.576 10.173-13.5 17.472-20.865 3.92-3.955 8.002-7.8 12.79-12.12 1.073-0.969 7.91-7.059 9.189-8.25l11.176-10.407-8.12 12.934c-12.326 19.638-23.46 33.78-33.013 43.004-3.507 3.387-6.6 5.9-9.091 7.505-1.027 0.662-1.916 1.144-2.613 1.424-0.409 0.163-0.771 0.268-1.13 0.302a2.202 2.202 0 0 1-1.117-0.16 2.068 2.068 0 0 1-1.269-1.911z m125.934-218.269l-2.26 4.007-1.39-4.385c-3.114-9.829-5.387-24.641-6.016-37.997-0.716-15.197 0.49-24.323 5.286-24.323 6.74 0 9.831 10.808 10.076 27.053 0.216 14.28-2.03 29.142-5.696 35.645z m-5.81 58.464l1.534-4.05 2.088 3.795c11.69 21.245 26.858 38.967 43.538 51.315l3.595 2.662-4.38 0.904c-16.328 3.372-31.544 8.457-52.34 16.842 2.174-0.876-21.623 8.863-27.638 11.169l-5.252 2.013 2.802-4.877c12.35-21.496 23.758-47.326 36.052-79.773z m157.626 76.261c-7.864 3.104-24.777 0.329-54.569-12.387l-7.561-3.227 8.199-0.607c23.295-1.724 39.807-0.44 49.422 3.08 4.09 1.498 6.824 3.388 8.037 5.553 1.31 2.336 0.71 4.81-1.362 6.31-0.448 0.427-1.155 0.88-2.166 1.278z"
                  p-id="2617"
                  fill="#f67035"
                  data-spm-anchor-id="a313x.7781069.0.i2"
                  class="selected"
                ></path></svg
            ></span>
            <span
              class="details-icon"
              v-for="(item, index) in row.fullFilePath.filter(
                (v) => v?.indexOf('.jpg') > -1 || v?.indexOf('.png') > -1
              )"
              :key="index"
              @click="openPdf(item)"
            >
              <img :src="item" />
            </span>
            <span
              class="details-icon"
              v-for="(item, index) in row.fullFilePath.filter(
                (v) => v?.indexOf('.doc') > -1 || v?.indexOf('.docx') > -1
              )"
              :key="index"
              @click="openPdf(item)"
              ><svg
                t="1665020682947"
                class="icon"
                viewBox="0 0 1024 1024"
                version="1.1"
                xmlns="http://www.w3.org/2000/svg"
                p-id="3091"
                width="16"
                height="16"
              >
                <path
                  d="M535.119473 0h69.599248v95.247413C729.226717 96.331138 853.614299 93.92286 977.881468 96.331138a40.459078 40.459078 0 0 1 44.914393 45.516463c2.047037 234.566322 0 469.614299 1.204139 703.819379-1.204139 24.082785 2.287865 50.694262-11.318909 72.248354-16.978363 12.041392-38.893697 10.837253-58.761994 12.041392h-349.200376V1023.518344h-72.248354C354.980245 990.886171 177.490122 960.541863 0 928.752587V95.488241C178.33302 63.578551 356.786453 32.511759 535.119473 0z"
                  fill="#2A5699"
                  p-id="3092"
                ></path>
                <path
                  d="M604.718721 131.010348H988.598307v761.979304H604.718721v-95.247413h302.479774v-48.165569H604.718721v-59.002822h302.479774v-48.16557H604.718721v-59.002822h302.479774v-48.165569H604.718721v-60.206961h302.479774V428.673565H604.718721v-60.206961h302.479774v-46.96143H604.718721v-59.604892h302.479774V214.336783H604.718721zM240.827846 341.373471c22.156162-1.324553 44.19191-2.287865 66.348071-3.492003 15.533396 80.4365 31.30762 160.632173 48.165569 240.827845 13.125118-82.724365 27.695202-165.087488 41.783632-247.571025 23.239887-0.842897 46.479774-2.167451 69.719661-3.612418-26.370649 115.356538-49.369708 231.796802-78.148636 346.430856-19.386642 10.355597-48.165569 0-71.52587 1.204139C301.034807 596.169332 283.093133 517.779868 269.245532 438.667921c-13.606773 76.944497-31.30762 153.16651-46.841016 229.508937-22.39699-1.204139-44.793979-2.528692-67.311383-4.094073-19.266228-104.760113-42.024459-208.918156-60.206962-313.919097 19.868297-0.963311 39.857008-1.806209 60.206962-2.528693 12.041392 75.860771 25.648166 151.360301 36.124177 227.341487 16.135466-77.907808 32.873001-155.695202 49.610536-233.603011z"
                  fill="#FFFFFF"
                  p-id="3093"
                ></path></svg
            ></span>
            <span
              class="details-icon"
              v-for="(item, index) in row.fullFilePath.filter(
                (v) => v?.indexOf('.xls') > -1 || v?.indexOf('.xlsx') > -1
              )"
              :key="index"
              @click="openPdf(item)"
            >
              <svg
                t="1665021030658"
                class="icon"
                viewBox="0 0 1024 1024"
                version="1.1"
                xmlns="http://www.w3.org/2000/svg"
                p-id="4783"
                width="16"
                height="16"
              >
                <path
                  d="M145.6 0C100.8 0 64 36.8 64 81.6v860.8C64 987.2 100.8 1024 145.6 1024h732.8c44.8 0 81.6-36.8 81.6-81.6V324.8L657.6 0h-512z"
                  fill="#45B058"
                  p-id="4784"
                ></path>
                <path
                  d="M374.4 862.4c-3.2 0-6.4-1.6-8-3.2l-59.2-80-60.8 80c-1.6 1.6-4.8 3.2-8 3.2-6.4 0-11.2-4.8-11.2-11.2 0-1.6 0-4.8 1.6-6.4l62.4-81.6-57.6-78.4c-1.6-1.6-3.2-3.2-3.2-6.4 0-4.8 4.8-11.2 11.2-11.2 4.8 0 8 1.6 9.6 4.8l56 73.6 54.4-73.6c1.6-3.2 4.8-4.8 8-4.8 6.4 0 12.8 4.8 12.8 11.2 0 3.2-1.6 4.8-1.6 6.4l-59.2 76.8 62.4 83.2c1.6 1.6 3.2 4.8 3.2 6.4 0 6.4-6.4 11.2-12.8 11.2z m160-1.6H448c-9.6 0-17.6-8-17.6-17.6V678.4c0-6.4 4.8-11.2 12.8-11.2 6.4 0 11.2 4.8 11.2 11.2v161.6h80c6.4 0 11.2 4.8 11.2 9.6 0 6.4-4.8 11.2-11.2 11.2z m112 3.2c-28.8 0-51.2-9.6-67.2-24-3.2-1.6-3.2-4.8-3.2-8 0-6.4 3.2-12.8 11.2-12.8 1.6 0 4.8 1.6 6.4 3.2 12.8 11.2 32 20.8 54.4 20.8 33.6 0 44.8-19.2 44.8-33.6 0-49.6-113.6-22.4-113.6-89.6 0-32 27.2-54.4 65.6-54.4 24 0 46.4 8 60.8 20.8 3.2 1.6 4.8 4.8 4.8 8 0 6.4-4.8 12.8-11.2 12.8-1.6 0-4.8-1.6-6.4-3.2-14.4-11.2-32-16-49.6-16-24 0-40 11.2-40 30.4 0 43.2 113.6 17.6 113.6 89.6 0 27.2-19.2 56-70.4 56z"
                  fill="#FFFFFF"
                  p-id="4785"
                ></path>
                <path
                  d="M960 326.4v16H755.2s-102.4-20.8-99.2-108.8c0 0 3.2 92.8 96 92.8h208z"
                  fill="#349C42"
                  p-id="4786"
                ></path>
                <path
                  d="M656 0v233.6c0 25.6 19.2 92.8 99.2 92.8H960L656 0z"
                  fill="#FFFFFF"
                  opacity=".5"
                  p-id="4787"
                ></path>
              </svg>
            </span>
            <span
              class="details-icon"
              v-for="(item, index) in row.fullFilePath.filter(
                (v) => v?.indexOf('.zip') > -1
              )"
              :key="index"
              @click="openPdf(item)"
            >
              <svg
                t="1665021241215"
                class="icon"
                viewBox="0 0 1024 1024"
                version="1.1"
                xmlns="http://www.w3.org/2000/svg"
                p-id="6206"
                width="16"
                height="16"
              >
                <path
                  d="M544 532v88c0 2.2-1.8 4-4 4h-56c-2.2 0-4-1.8-4-4v-88c0-2.2 1.8-4 4-4h56c2.2 0 4 1.8 4 4z"
                  p-id="6207"
                ></path>
                <path
                  d="M1024 64v896c0 35.3-28.7 64-64 64H64c-35.3 0-64-28.7-64-64V64C0 28.7 28.7 0 64 0h432c8.8 0 16 7.2 16 16v140c0 2.2-1.8 4-4 4h-56c-2.2 0-4 1.8-4 4v120c0 2.2 1.8 4 4 4h56c2.2 0 4 1.8 4 4v72c0 2.2-1.8 4-4 4h-56c-2.2 0-4 1.8-4 4v88c0 2.2-1.8 4-4.1 4-7.7 0-14.7 3.2-19.7 8.2-5.1 5.1-8.2 12.1-8.2 19.8v168c0 15.5 12.5 28 28 28h136c15.5 0 28-12.5 28-28V492c0-15.5-12.5-28-28-28h-64c-2.2 0-4-1.8-4-4v-56c0-2.2 1.8-4 4-4h56c2.2 0 4-1.8 4-4V260c0-2.2-1.8-4-4-4h-56c-2.2 0-4-1.8-4-4v-56c0-2.2 1.8-4 4-4h56c2.2 0 4-1.8 4-4V16c0-8.8 7.2-16 16-16h368c35.3 0 64 28.7 64 64z"
                  p-id="6208"
                ></path>
              </svg>
            </span>
            <el-button
              type="primary"
              v-if="row.fullFilePath.length > 0"
              link
              @click="downLoadData(row)"
              >批量下载</el-button
            >
            <span v-else>--</span>
          </template>
        </el-table-column>
      </el-table>
      <pagination
        v-show="total > 10"
        :total="total"
        v-model:page="queryParams.pageNum"
        v-model:limit="queryParams.pageSize"
        @pagination="getList"
      />
    </div>
  </div>
</template>
<script setup name="CheckLaunch">
import { selectDetailsByCaseId } from "@/api/lawsuit/launch";

//全局属性
const { proxy } = getCurrentInstance();
const router = useRouter();
const route = useRoute();
//表格属性
const loading = ref(false);
const total = ref(0);
const data = reactive({
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    caseId: undefined,
  },
});
const { queryParams } = toRefs(data);
//表格数据
const dataList = ref([]);
/**表格 */
//查询参数
function getList() {
  queryParams.value.caseId = route.params.caseId;
  loading.value = true;
  selectDetailsByCaseId(queryParams.value)
    .then((res) => {
      loading.value = false;
      total.value = res.total;
      dataList.value = res.rows;
    })
    .catch(() => {
      loading.value = false;
    });
}
provide("getList", Function, true);
getList();

//诉讼状态0诉讼中1已判决2执行中3终本4撤销
function stateFor(row) {
  return ["诉讼中", "已判决", "执行中", "终本", "已撤销"][row.state];
}

//批量下载
function downLoadData(row) {
  let dataList = row.fullFilePath;
  dataList.forEach((item, index) => {
    if (
      item.indexOf(".png") > -1 ||
      item.indexOf(".jpg") > -1 ||
      item.indexOf(".jpeg") > -1
    ) {
      let data = {
        url: item,
        type: "img",
        name: "图片",
      };
      downloadType(data);
    } else if (item.indexOf(".pdf") > -1) {
      let data = {
        url: item,
        type: "pdf",
        name: "pdf文件",
      };
      downloadType(data);
    } else if(item.indexOf(".doc") > -1 || item.indexOf(".docx") > -1){
       let data = {
        url: item,
        type: "word",
        name: "word文件",
      };
      downloadType(data);
    } else {
      window.open(item, "_blank");
      window.focus()
    }
  });
}

//判断下载类型
function downloadType(data) {
  switch (data.type) {
    case "img":
      return downloadImg(data);
    case "pdf":
    case "word":
      return downloadFile(data);
  }
}

function downloadFile(data) {
  fetch(data.url, {
    method: "get",
    mode: "cors",
  })
    .then((response) => response.blob())
    .then((res) => {
      const downloadUrl = window.URL.createObjectURL(
        //new Blob() 对后端返回文件流类型处理
        new Blob([res], {
          type:
            data.type == "pdf"
              ? "application/pdf"
              : data.type == "word"
              ? "application/msword"
              : data.type == "xlsx"
              ? "application/vnd.ms-excel"
              : "",
        })
      );
      //word文档为msword,pdf文档为pdf
      const link = document.createElement("a");
      link.href = downloadUrl;
      link.setAttribute("download", data.name);
      document.body.appendChild(link);
      link.click();
      link.remove();
    })
    .catch((error) => {
      window.open(url);
    });
}

//下载图片
function downloadImg(data) {
  pathToBase64(data.url)
    .then((res) => {
      const link = document.createElement("a");
      link.href = res;
      link.setAttribute("download", data.name);
      document.body.appendChild(link);
      link.click();
      link.remove();
    })
    .catch((err) => {
      console.log(err);
    });
}

//获取Base64
function pathToBase64(url) {
  return new Promise((resolve, reject) => {
    let image = new Image();
    image.onload = function () {
      let canvas = document.createElement("canvas");
      canvas.width = this.naturalWidth;
      canvas.height = this.naturalHeight;
      canvas.getContext("2d").drawImage(image, 0, 0);
      let result = canvas.toDataURL("image/png");
      resolve(result);
    };
    image.setAttribute("crossOrigin", "Anonymous");
    image.src = url;
    image.onerror = () => {
      reject(new Error("urlToBase64 error"));
    };
  });
}

function openPdf(url) {
  window.open(url, "_blank");
}

//返回转让方管理
const toBack = () => {
  const obj = { path: "/lawsuit/lawsuitList" };
  proxy.$tab.closeOpenPage(obj);
};
</script>
<style lang="scss" scoped>
.launch {
  margin-top: 40px;
  border: 1px solid #dedede;
  padding: 20px;
}
.launch-title {
  line-height: 30px;
  margin-left: 20px;
}
.launch-content {
  margin-top: 20px;
}
.details-icon {
  line-height: 20px;
  vertical-align: middle;
  margin-right: 5px;
  cursor: pointer;
  img {
    width: 16px;
    height: 16px;
  }
}
</style>

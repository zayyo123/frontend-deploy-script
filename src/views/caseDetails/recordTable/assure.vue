<template>
  <div>
    <el-table :data="dataList" v-loading="loading">
      <el-table-column label="记录时间" prop="updateTime" key="updateTime" align="center" />
      <el-table-column label="保全阶段" prop="saveStage" key="saveStage" align="center" />
      <el-table-column label="保全内容" prop="saveContent" key="saveContent" align="center">
        <template #default="scope">
          <div v-for="(item, index) in scope.row?.saveContent &&
            JSON?.parse(scope.row?.saveContent)" :key="index">
            <div>
              <span>{{ item.fieldName }}:</span>
              <span class="ml10" v-if="!isArray(item.labelName || item[item.receiveParam])">
                <span v-if="!item.fileUrl">
                  {{ item.labelName || item[item.receiveParam] }}
                </span>
                <Fragment type="text" v-else>
                  <el-button type="text">{{
                    item.labelName || item[item.receiveParam]
                  }}</el-button>
                  <el-button :loading="loading" type="text" @click="handlePreview(item.fileUrl)">预览</el-button>
                  <el-button :loading="loading" type="text" @click="
                    handleDownload(
                      item.fileUrl,
                      item.labelName || item[item.receiveParam]
                    )
                    ">下载</el-button>
                </Fragment>
              </span>
              <span class="ml10" v-else>
                <span>{{
                  isArray(item.labelName || item[item.receiveParam]).join("、") || "--"
                }}</span>
              </span>
            </div>
          </div>
        </template>
      </el-table-column>
      <el-table-column label="记录人员" prop="createBy" key="createBy" align="center" />
    </el-table>
    <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum"
      v-model:limit="queryParams.pageSize" @pagination="getList" />
    <previewFile ref="previewFileRef" />
  </div>
</template>

<script setup>
import previewFile from "@/components/previewFile";
import { registerRecordList } from "@/api/details/details.js";
const { proxy } = getCurrentInstance();
const props = defineProps({
  webSide: { type: [String, Number] }
})
const route = useRoute()
const data = reactive({
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    registerType: 3,
    caseId: route.params.caseId,
  },
});

const loading = ref(false);
const dataList = ref([])
const total = ref(0)
const { queryParams } = toRefs(data);
getList()
function getList() {
  loading.value = true;
  const reqFrom = JSON.parse(JSON.stringify(queryParams.value))
  reqFrom.webSide = props.webSide
  registerRecordList(reqFrom).then((res) => {
    dataList.vlaue = res.rows;
    total.value = res.total;
  }).finally(() => (loading.value = false));
}
// 预览
function handlePreview(url) {
  if (url) {
    const fileUrl = url;
    nextTick(() => {
      window.open(fileUrl);
      // proxy.$refs['previewFileRef'].opendialog(fileUrl)
    });
  }
}

//下载操作
function downloadFile(url, name) {
  fetch(url, {
    method: "get",
    mode: "cors",
  })
    .then((response) => response.blob())
    .then((res) => {
      const downloadUrl = window.URL.createObjectURL(
        //new Blob() 对后端返回文件流类型处理
        new Blob([res], {
          type: "application/pdf",
        })
      );
      //word文档为msword,pdf文档为pdf
      const link = document.createElement("a");
      link.href = downloadUrl;
      link.setAttribute("download", name);
      document.body.appendChild(link);
      link.click();
      link.remove();
    })
    .catch((error) => {
      window.open(url + `?attname=${name}`, "_blank");
    });
  // window.open(url)
}
// 判断是否数组
function isArray(content) {
  if (!Array.isArray(content)) {
    return false;
  }
  return content;
}
//下载
function handleDownload(fileUrl, fileName) {
  // fileUrl && window.open(fileUrl);
  // ie和浏览器兼容模式会有问题，可以用下面代码调试。
  try {
    exportFile(fileUrl, fileName); // 调用方式
  } catch (err) {
    // 兼容模式下，IE
    const exportBlob = new Blob([fileUrl]);
    if (navigator.userAgent.indexOf("Trident") > -1) {
      window.navigator.msSaveBlob(exportBlob, fileName);
    } else {
      exportFile(fileUrl, fileName); // 调用方式
    }
  }
}

function exportFile(fileUrl, fileName) {
  // 地址不存在时，禁止操作
  if (!fileUrl) return;
  // 可下载，名称也有效 -- 推荐
  proxy.$modal.notify("正在下载中...");
  const x = new window.XMLHttpRequest();
  x.open("GET", fileUrl, true);
  x.onload = () => {
    const url = window.URL.createObjectURL(x.response); //将后端返回的blob文件读取出url
    // url可以预览和下载
    const a = document.createElement("a");
    a.href = url;
    a.download = fileName;
    proxy.$modal.msgSuccess("操作成功！");
    a.click();
  };
  x.send();
}
</script>

<style scoped></style>

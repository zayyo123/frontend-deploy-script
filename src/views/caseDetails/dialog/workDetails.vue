<template>
  <el-dialog
    title="工单详情"
    v-model="open"
    width="750px"
    append-to-body
    :before-close="cancel"
  >
    <el-descriptions column="3">
      <el-descriptions-item label="处置人员：">{{ form.odvName }}</el-descriptions-item>
      <el-descriptions-item label="发起人：">{{ form.createBy }}</el-descriptions-item>
      <el-descriptions-item label="发起时间：">{{
        form.createTime
      }}</el-descriptions-item>
      <el-descriptions-item label="渠道来源："
        >{{ form.channelSource }}
      </el-descriptions-item>
      <el-descriptions-item label="问题类型：" :span="2">{{
        form.questionType
      }}</el-descriptions-item>
      <el-descriptions-item label="工单内容：" :span="3">{{
        form.questionContent
      }}</el-descriptions-item>
      <el-descriptions-item label="处理状态：" :span="3"
        >{{ form.orderStatus }}
      </el-descriptions-item>
    </el-descriptions>
    <div class="steps-area work-details">
      <div class="follow-warp">
        <div>跟进内容：</div>
        <div class="mt10 item-warp" v-for="(item, i) in againData" :key="item.id">
          <div
            class="time"
            v-if="
              i == 0 ||
              item.createdTime?.substring(0, 10) !=
                againData[i - 1]?.createdTime?.substring(0, 10)
            "
          >
            <span class="spot"></span>
            <div class="time-text">{{ item.createdTime?.substring(0, 10) }}</div>
          </div>
          <div class="content">
            <span class="circle">
              <span></span>
            </span>
            <div class="content-card">
              <div class="flex">
                <span>跟进人: {{ item.createdBy }}</span>
                <span>{{ item.createdTime }}</span>
              </div>
              <div class="text">跟进内容: {{ item.workFollowContent }}</div>
              <div class="file" v-if="item?.workAnnexs?.length > 0">
                <div class="file-span">附件:</div>
                <div class="file-list">
                  <div
                    class="file-item"
                    v-for="(v, index) in item.workAnnexs"
                    :key="index"
                  >
                    <div class="file-name">
                      <el-icon class="mt3" color="#909399" :size="16"
                        ><Tickets
                      /></el-icon>
                      <span class="name-span">{{ v.fileName }}</span>
                    </div>
                    <div class="file-down">
                      <el-button
                        type="text"
                        @click="handleDownload(v.fileName, v.fileUrl)"
                        >点击下载</el-button
                      >
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </el-dialog>
</template>

<script setup>
import { orderDetails } from "@/api/service/workorder";

const open = ref(false);
const form = ref({});

const againData = ref([]);

function openDialog(row) {
  open.value = true;
  form.value = row;
  getWorkDetails(row.id);
}

function getWorkDetails(id) {
  orderDetails(id).then((res) => {
    form.value = res.data;
    againData.value = res.data.followUpRecords || [];
    againData.value = againData.value.sort((a, b) => {
      return Date.parse(a.createdTime) - Date.parse(b.createdTime);
    });
  });
}
function cancel() {
  open.value = false;
  form.value = {};
}

//文件下载
function handleDownload(name, fileUrl) {
  if (
    fileUrl.indexOf(".png") > -1 ||
    fileUrl.indexOf(".jpg") > -1 ||
    fileUrl.indexOf(".jpeg") > -1
  ) {
    let data = {
      url: fileUrl,
      type: "img",
      name: name,
    };
    downloadType(data);
  } else if (fileUrl.indexOf(".pdf") > -1) {
    let data = {
      url: fileUrl,
      type: "pdf",
      name: name,
    };
    downloadType(data);
  } else {
    downOtherFile(name, fileUrl);
  }
}

function downOtherFile(name, fileUrl) {
  const url = fileUrl;
  let x = new XMLHttpRequest();
  x.open("GET", url, true);
  x.responseType = "blob";
  x.onload = function () {
    let url = window.URL.createObjectURL(x.response);
    let a = document.createElement("a");
    a.href = url;
    a.download = name;
    a.click();
  };
  x.send();
}

//判断下载类型
function downloadType(data) {
  const funcObj = { img: downloadImg(data), pdf: downloadFile(data) };
  funcObj[data.type](data);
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
defineExpose({ openDialog });
</script>

<style lang="scss" scoped>
.steps-title {
  font-weight: bold;
}

.time-content {
  padding: 10px 20px;
  border: 1px solid #409eff;
  background-color: #f5faff;
}

.df-jc-sb {
  display: flex;
  justify-content: space-between;
}

.el-timeline {
  max-height: 50vh;
  overflow: auto;
}

.el-timeline-item {
  padding-bottom: 20px;
}

.follow-warp {
  .item-warp {
    position: relative;
    &:after {
      content: "";
      display: block;
      position: absolute;
      left: 6px;
      top: 0px;
      width: 0px;
      border-left: 1px solid #dcdfe6;
      height: 100%;
      z-index: 1;
    }
  }
  .time {
    width: 100%;
    height: 42px;
    display: flex;
    justify-content: flex-start;
    position: relative;
    z-index: 2;
    .spot {
      width: 13px;
      height: 13px;
      background: var(--theme);
      border: 2px solid #ffffff;
      border-radius: 50%;
    }
    .time-text {
      margin-left: 20px;
      line-height: 1;
      font-size: 14px;
    }
  }
  .content {
    width: 100%;
    height: auto;
    display: flex;
    justify-content: flex-start;
    position: relative;
    z-index: 2;
    .circle {
      display: flex;
      align-items: center;
      justify-content: space-around;
      width: 13px;
      height: 13px;
      border-radius: 50%;
      background-color: #ffffff;
      margin-left: 0.5px;
      span {
        display: inline-block;
        width: 9px;
        height: 9px;
        border: 2px solid var(--theme);
        border-radius: 50%;
      }
    }
    .content-card {
      line-height: 1;
      margin-left: 20px;
      width: 100%;
      min-width: 500px;
      padding: 15px;
      background: rgba(64, 158, 255, 0.05);
      border-radius: 0px 0px 0px 0px;
      border: 1px solid var(--theme);
      margin-bottom: 20px;
      .text {
        margin-top: 16px;
      }
      .flex {
        width: 100%;
        display: flex;
        justify-content: space-between;
      }
      .file {
        margin-top: 10px;
        vertical-align: top;
        .file-span {
          width: 50px;
          display: inline-block;
          line-height: 20px;
          height: 100%;
          vertical-align: top;
          margin-top: 5px;
        }
        .file-list {
          display: inline-block;
          height: 100%;
          width: 600px;
        }
        .file-item {
          display: inline-block;
          .file-name {
            display: inline-block;
            width: 500px;
            line-height: 20px;
            vertical-align: top;
            margin-top: 5px;
            .name-span {
              vertical-align: top;
              margin-left: 10px;
              word-break: break-all;
            }
          }
          .file-down {
            display: inline-block;
            width: 100px;
            line-height: 20px;
            vertical-align: top;
          }
        }
      }
    }
  }
}
</style>
<style>
.steps-area.work-details .el-timeline-item__tail {
  display: block !important;
}
</style>

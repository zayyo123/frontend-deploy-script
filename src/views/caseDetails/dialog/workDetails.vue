<template>
    <el-dialog title="工单详情" v-model="open" width="750px" append-to-body :before-close="cancel">
        <el-descriptions column="3">
            <el-descriptions-item label="处置人员：">{{ form.employeeName }}</el-descriptions-item>
            <el-descriptions-item label="发起人：">{{ form.nickName }}</el-descriptions-item>
            <el-descriptions-item label="发起时间：">{{ form.createTime }}</el-descriptions-item>
            <el-descriptions-item label="渠道来源：">{{ form.channelSource }} </el-descriptions-item>
            <el-descriptions-item label="问题类型：" :span="2">{{ form.questionType }}</el-descriptions-item>
            <el-descriptions-item label="工单内容：" :span="3">{{ form.complaintLevel }}</el-descriptions-item>
            <el-descriptions-item label="处理状态：" :span="3">{{ form.questionContent }} </el-descriptions-item>
        </el-descriptions>
        <div class="steps-area work-details">
            <div class="steps-title mb10">跟进内容</div>
            <el-timeline>
                <el-timeline-item v-for="(item, index) in form.workFollowUp" :key="index" placement="top"
                    :timestamp="item.timestamp">
                    <div class="time-content">
                        <div class="df-jc-sb">
                            <span>跟进人：{{ form.createdBy }}</span>
                            <span>{{ item.createdTime }}</span>
                        </div>
                        <div class="mt10 mb10">跟进内容：{{ item.workFollowContent }}</div>
                        <div class="df-jc-sb">
                            <span>附件：{{ item.fileName }}</span>
                            <el-button type="text" @click="handleDownload(item.fileName, item.fileUrl)">点击下载</el-button>
                        </div>
                    </div>
                </el-timeline-item>
            </el-timeline>
        </div>
    </el-dialog>
</template>

<script setup>
import { orderDetails } from "@/api/service/workorder";

const open = ref(false)
const form = ref({})
function openDialog(row) {
    open.value = true
    form.value = row
    getWorkDetails(row.id)
}

function getWorkDetails(id) {
    orderDetails({ id }).then(res => {
        form.value = res.data
    })
}
function cancel() {
    open.value = false
    form.value = {}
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
        downOtherFile(name, fileUrl)
    }
}

function downOtherFile(name, fileUrl) {
    const url = fileUrl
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
    const funcObj = { "img": downloadImg(data), "pdf": downloadFile(data) }
    funcObj[data.type](data)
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
defineExpose({ openDialog })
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
</style>
<style>
.steps-area.work-details .el-timeline-item__tail {
    display: block !important;
}
</style>
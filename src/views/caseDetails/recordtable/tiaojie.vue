<template>
  <el-table :data="dataList" :loading="loading">
    <el-table-column label="记录时间" prop="createTime" key="createTime" align="center" :width="160"/>
    <el-table-column label="调诉阶段" prop="mediateStage" key="mediateStage" align="center"    :width="110"/>
    <el-table-column label="内容" prop="saveContent" key="saveContent" align="center" >
      <template #default="scope">
        <div v-for="(item,index) in JSON?.parse(scope.row?.mediateContent)" :key="index">
          <!-- <div v-if="item.type == 'file'">
            <span>{{item.key}}:</span>
            <span style="text-blue ml10" @click="downloadFile(item.fileUrl,item.value)">{{item.value}}</span>
          </div> -->
          <div>
            <span>{{item.fieldName}}:</span>
            <span class="ml10">{{item[item.receiveParam]}}</span>
          </div>
        </div>
      </template>
    </el-table-column>
    <el-table-column
      label="操作员"
      prop="createBy"
      key="createBy"
      align="center"
      :width="110"
    />

  </el-table>
</template>

<script setup>
const { proxy } = getCurrentInstance();
const props = defineProps({
  loading: {
    type: Boolean,
    default: false,
  },
  dataList: {
    type: Array,
    default: [],
  },
});


//下载操作
function downloadFile(url,name){
  fetch(url, {
    method: "get",
    mode: "cors",
  })
    .then((response) => response.blob())
    .then((res) => {
      const downloadUrl = window.URL.createObjectURL(
        //new Blob() 对后端返回文件流类型处理
        new Blob([res], {
          type:"application/pdf"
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
      window.open(url+`?attname=${name}`, "_blank");
    });
  // window.open(url)
}
</script>

<style scoped></style>

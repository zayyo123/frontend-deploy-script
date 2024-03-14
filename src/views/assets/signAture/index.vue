<template>
  <div class="app-container">
    <el-row :gutter="20">
      <el-col :span="4" :xs="24">
        <el-tree
          :data="treeOptions"
          :props="{ label: 'name', children: 'children' }"
          :expand-on-click-node="false"
          ref="treeRef"
          default-expand-all
          @node-click="handleNodeClick"
        >
          <template #default="{ node }">
            <el-tooltip effect="light" :content="node.label" placement="right-start">
              <span class="el-tree-node__label">{{ node.label }}</span>
            </el-tooltip>
          </template>
        </el-tree>
      </el-col>
      <el-col :span="20" :xs="24">
        <h4
          class="text-center mb20"
          :class="{ 'text-warning': title == '请选择左侧转让方' }"
        >
          {{ title }}
        </h4>
        <el-form :model="form" :rules="rules" ref="formRef">
          <el-form-item label="签章上传" prop="file" v-hasPermi="['assets:signature:upload']">
            <el-input v-show="false" v-model="form.file" />
            <el-upload
              ref="uploadRef"
              list-type="picture-card"
              accept=".png"
              :data="form"
              :action="upload.url"
              :headers="upload.headers"
              :limit="1"
              :disabled="form.ownerId === undefined ? true : false"
              :auto-upload="true"
              :on-exceed="uploadExceed"
              :on-success="uploadSuccess"
              :file-list="fileList"
            >
              <el-icon><Plus /></el-icon>
              <template #file="{ file }">
                <img class="el-upload-list__item-thumbnail" :src="file.url" alt="" />
                <span class="el-upload-list__item-actions" v-hasPermi="['assets:signature:del']">
                  <span class="el-upload-list__item-delete"  @click="handleRemove(file)">
                    <el-icon><Delete /></el-icon>
                  </span>
                </span>
              </template>
              <template #tip>
                <div class="el-upload__tip">
                  <span class="mr10">图片仅支持PNG 上传</span>
                </div>
              </template>
            </el-upload>
          </el-form-item>
        </el-form>
      </el-col>
    </el-row>
  </div>
</template>

<script setup name="Signature">
import { getToken } from "@/utils/auth";
import { assetOwnerList } from "@/api/assets/assetside";
import { getByOwner, delSignature } from "@/api/assets/signature";
const { proxy } = getCurrentInstance();

const title = ref("请选择左侧转让方");
const treeOptions = ref([]); //树结构
const data = reactive({
  form: {
    ownerId: undefined,
  },
  rules: {
    file: [{ required: true, message: proxy.pleaseUpload('签章文件'), trigger: "blur" }],
  },
});
const { form, rules } = toRefs(data);

const upload = reactive({
  // 设置上传的请求头部
  headers: { Authorization: "Bearer " + getToken() },
  // 上传的地址
  url: import.meta.env.VITE_APP_BASE_API + "/caseManage/asset/signature/uploadSignature",
});
const fileList = ref([]);

//获取左侧树
assetOwnerList().then((res) => {
  treeOptions.value = res.data;
});
/** 节点单击事件 */
function handleNodeClick(data) {
  title.value = data.name;
  form.value.ownerId = data.id;
  getByOwner(data.id).then((res) => {
    if (res.data) {
      form.value.id = res.data.id;
      let obj = { name: data.label, url: res.data.signatureUrl };
      fileList.value = [Object.assign(res.data, obj)];
    } else {
      delete form.value.id;
      fileList.value = [];
    }
  });
}

//超出限制时
function uploadExceed(files, uploadFiles) {
  proxy.$modal.msgWarning("签章图片只允许上传一张哦～");
  return false;
}

//上传成功
function uploadSuccess(file, fileList) {
  if (file.code === 200) {
    proxy.$modal.msgSuccess("签章文件上传成功！");
  } else {
    proxy.$refs["uploadRef"].handleRemove(file);
    proxy.$modal.msgError("文件上传失败～");
  }
}

//删除上传文件
async function handleRemove(file) {
  if (file.status == "success" && file.url) {
    let fileId = undefined;
    if (file.id) {
      fileId = file.id;
    } else {
      await getByOwner(form.value.ownerId).then((res) => {
        fileId = res.data.id;
      });
    }
    return proxy.$modal
      .confirm(`是否删除当前签章文件？`)
      .then(function () {
        return delSignature(fileId);
      })
      .then(() => {
        proxy.$modal.msgSuccess("删除成功！");
        proxy.$refs["uploadRef"].handleRemove(file);
      })
      .catch((err) => {
        return false;
      });
  }
}
</script>

<style lang="scss" scoped>
:deep(.el-tree-node__label) {
  width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>

<template>
  <el-dialog title="自动发送配置" v-model="open" width="550px" :before-close="cancel" append-to-body>
    <el-form :model="form" class="mt10" label-width="120px" :rules="rules" ref="formRef">
      <el-form-item class="mar0" label="选择产品" prop="assetProductIds">
        <el-cascader :options="aassetProductOption" v-model="form.assetProductIds" placeholder="请选择产品" collapse-tags
          collapse-tags-tooltip clearable style="width: 360px" :props="{ multiple: true, value: 'id' }" />
      </el-form-item>
      <el-form-item class="mar0" label="实际逾期天数" prop="overDueDay">
        <el-input
          style="width: 360px"
          v-model="form.overDueDay"
          placeholder="请输入实际逾期天数"
        />
      </el-form-item>
      <el-form-item class="mar0" label="模板类型" prop="smsType" v-if="exType == 0">
        <el-select v-model="form.smsType" placeholder="请选择模板类型" clearable filterable :reserve-keyword="false"
          style="width: 360px" @change="getTemplate()">
          <el-option label="轻催模板" :value="0" />
          <el-option label="重催模板" :value="1" />
          <el-option label="通知模板" :value="2" />
        </el-select>
      </el-form-item>
      <el-form-item class="mar0" label="选择模板" prop="smsTemplateId">
        <el-select v-model="form.smsTemplateId" placeholder="请选择选择模板" clearable filterable :reserve-keyword="false"
          style="width: 360px" @change="smsTemplateContentSet()">
          <el-option v-for="item in templateList" :key="item.code" :label="item.info" :value="item.code">
            <el-tooltip placement="top" v-if="item.info?.length >= 25">
              <template #content>
                <p style="max-width: 300px">{{ item.info }}</p>
              </template>
              <div>
                <span>{{ item.info?.length >= 25 ? `${item.info.substring(0, 25)}...` : item.info }}</span>
              </div>
            </el-tooltip>
            <span v-else>{{ item.info?.length >= 25 ? `${item.info.substring(0, 25)}...` : item.info }}</span>
          </el-option>
        </el-select>
      </el-form-item>
      <el-form-item class="mar0" label="每天发送时间" prop="sendTime">
        <el-time-picker v-model="form.sendTime" clearable type="datetime" filterable format="HH:mm" value-format="HH:mm"
          style="width: 360px" placeholder="请选择每天发送时间"></el-time-picker>
      </el-form-item>
      <el-form-item label="状态" prop="status">
        <el-switch class="myswitch" v-model="form.status" active-value="0" inactive-value="1" active-text="开"
          inactive-text="关"></el-switch>
      </el-form-item>
    </el-form>
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="cancel">取 消</el-button>
        <el-button type="primary" :loading="loading" @click="submit">确定</el-button>
      </div>
    </template>
  </el-dialog>
</template>
<script setup>
import { assetOwnerTree } from "@/api/assets/assetside";
import { addSend, editSend, getTemplateOption } from "@/api/note/automatic";
//全局配置
const { proxy } = getCurrentInstance();
const emit = defineEmits(["getList"]);
//枚举数组
const templateList = ref([]);
const aassetProductOption = ref([]);
//表单属性
const open = ref(false);
const loading = ref(false);
const exType = ref(0);
const reqId = ref(undefined);
//表单参数
const data = reactive({
  form: {
    smsTemplateId: undefined,
    overDueDay: undefined,
    sendTime: undefined,
    assetProductIds: undefined,
    smsTemplateContent: undefined,
    status: "0",
    smsType: undefined
  },
  rules: {
    assetProductIds: [{ required: true, message: proxy.pleaseSelect('产品'), trigger: "blur" }],
    smsType: [{ required: true, message: proxy.pleaseSelect('模板类型'), trigger: "change" }],
    smsTemplateId: [{ required: true, message:proxy.pleaseSelect('消息类型模板'), trigger: "change" }],
    overDueDay: [
      { required: true, message: proxy.pleaseSelect('实际逾期天数'), trigger: "blur" },
      { pattern: /^([1-9][0-9]*)$/, message: proxy.pleaseInput('正整数'), trigger: "blur" }
    ],
    sendTime: [{ required: true, message: proxy.pleaseSelect('发送时间'), trigger: "blur" }],
    status: [{ required: true, message: proxy.pleaseSelect('状态'), trigger: "change" }],
  },
});
const { form, rules } = toRefs(data);
const typeInfo = ref([addSend, editSend]);

function opendialog(row) {
  reset()
  open.value = true;
  exType.value = row ? 1 : 0;
  if (row) {
    form.value = row;
    if (row.assetProductIds) {
      const assetProductIds = row.assetProductIds.split(',')
      form.value.assetProductIds = getProductAll().filter(item => assetProductIds.includes(item[1].split(':')[1]))
    }
    reqId.value = row ? row.id : undefined;
  }
  getAssetOwnerTree()
}

// 获取产品下拉
getAssetOwnerTree()
function getAssetOwnerTree() {
  assetOwnerTree().then(res => {
    aassetProductOption.value = res.data
  })
}

//重置表单
function reset() {
  form.value = {
    smsTemplateId: undefined,
    smsTemplateContent: undefined,
    overDueDay: undefined,
    sendTime: undefined,
    status: "0",
    smsType: undefined
  };
  proxy.resetForm("formRef");
}

//获取模板信息
function smsTemplateContentSet() {
  templateList.value?.forEach((item, index) => {
    if (item.code == form.value.smsTemplateId) {
      form.value.smsTemplateContent = item.info;
    }
  });
}

//取消
function cancel() {
  reset();
  open.value = false;
}

//获取模板枚举
function getTemplate() {
  form.value.smsTemplateId = undefined;
  form.value.smsTemplateContent = undefined;
  let req = {
    smsType: form.value.smsType
  }
  getTemplateOption(req).then((res) => {
    templateList.value = res.data;
  });
}
getTemplate()

//提交
function submit() {
  proxy.$refs["formRef"].validate((valid) => {
    if (valid) {
      loading.value = true;
      let req = JSON.parse(JSON.stringify(form.value));
      req.smsType = undefined;
      let assetProductIds = []
      if (req.assetProductIds) {
        req.assetProductIds.forEach(item => {
          if (item[1]) {
            const id = item[1].split(':')[1]
            assetProductIds = [...new Set([...assetProductIds, id])]
          }
        })
      }
      typeInfo.value[exType.value]({ ...req, assetProductIds: String(assetProductIds) })
        .then((res) => {
          loading.value = false;
          proxy.$modal.msgSuccess("操作成功");
          cancel();
          emit("getList");
        })
        .catch(() => {
          loading.value = false;
        });
    } else {
      loading.value = false;
    }
  });
}

// 获取产品所有选中的数据
function getProductAll() {
  const allArr = []
  aassetProductOption.value.forEach(item => {
    if (item.children && item.children.length > 0) {
      item.children.forEach(item2 => {
        allArr.push([item.id, item2.id])
      })
    }
  })
  console.log(194, allArr);
  return allArr
}

defineExpose({
  opendialog,
});
</script>
<style lang="scss" scoped></style>

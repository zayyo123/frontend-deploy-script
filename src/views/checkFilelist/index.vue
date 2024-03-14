<template>
  <div class="app-container">
    <div class="check-form" :style="`${isPhone?'':'width: 600px'}`" v-if="!checkCase">
      <div v-if="!checkExpire"></div>
      <div v-else class="case-form">
        <div class="case-form">
          <el-form :model="form" :rules="rules" ref="formRef" @submit.native.prevent>
            <el-form-item prop="ckeckId" v-if="!isPhone">
              <el-input
                v-model="form.checkId"
                placeholder="请输入证件号后6位查看资料"
                maxlength="6"
                style="width:400px"
                show-word-limit
              ></el-input>
            </el-form-item>
             <el-form-item prop="ckeckId" v-else>
              <el-input
                v-model="form.checkId"
                placeholder="请输入证件号后6位查看资料"
                maxlength="6"
                style="width:350px"
                show-word-limit
              ></el-input>
            </el-form-item>
          </el-form>
        </div>
        <div class="case-submit-button"  v-if="!isPhone">
          <el-button type="primary" @click="submit">查看</el-button>
        </div>
        <div class="case-phone-button" v-else>
          <el-button type="primary" @click="submit">查看</el-button>
        </div>
      </div>
    </div>
    <div v-else class="check-data">
      <div  v-if="imgSrc && imgSrc.length > 0" :loading="!imgSrc"  :class="`${isPhone?'check-phone-img':'check-img'}`">
        <img :src="imgSrc"  />
      </div>
      <!-- <div v-if="pdfSrc && pdfSrc.length > 0" class="check-pdf">
        <previewPdf v-if="pdfSrc && pdfSrc.length > 0" :pdfSrc="pdfSrc" :total="total" />
      </div> -->
    </div>
  </div>
</template>

<script setup>
import { validationExpired ,certificateVerification ,downloadFilesBase64 } from "@/api/assets/checkFile";
const baseURL = import.meta.env.VITE_APP_BASE_API
// import previewPdf from "@/components/PreviewPdf/previewPdf.vue";
//全局数据
document.title = '文档管理'; 
const { proxy } = getCurrentInstance();
const router = useRouter();
//表格配置数据
const loading = ref(false);
const checkCase = ref(false);
const checkExpire = ref(false);
const applyId = ref(undefined);
//图片和pdf链接
const imgSrc = ref(undefined);
const isPhone = ref(false);
// const pdfSrc = ref(undefined);
//提交数据
const data = reactive({
  form: {
    checkId: undefined,
  },
  rules: {
    checkId: [{ required: true, message: proxy.pleaseInput('证件号后6位查看资料'), trigger: "blur" }],
  },
});
const { form, rules } = toRefs(data);

function IsPC() {
    var userAgentInfo = navigator.userAgent;
    var Agents = ["Android", "iPhone",
        "SymbianOS", "Windows Phone",
        "iPad", "iPod"];
    var flagPc = true;
    for (var v = 0; v < Agents.length; v++) {
        if (userAgentInfo.indexOf(Agents[v]) > 0) {
            flagPc = false;
            break;
        }
    }
    if(flagPc){
      //pc端
      isPhone.value = false;
    }else{
      isPhone.value = true;
    }
    getValidation()
}
IsPC()

//验证是否有权限
function getValidation(){
   let location  = window.location.href;
    let text = '/case/checkFilelist/';
    let index = location.indexOf(text);
    if(location.length > (index + text.length)){
        applyId.value = location.substring((index + text.length),location.length);
    }
    if(applyId.value){
      let req = {
        id:applyId.value
      }
      validationExpired(req).then((res) =>{
        if(res.data.state == 1){
          checkCase.value = false;
          checkExpire.value = true;
        }else{
          checkCase.value = false;
          proxy.$modal.msgWarning(res.data.information);
        }
      }).catch((err) =>{
        checkCase.value = false;
        proxy.$modal.msgWarning('未找到案件资料，请前往资料管理页面进行上传处理；');
      })
    }else{
      checkExpire.value = false;
      proxy.$modal.msgWarning('未找到案件资料，请前往资料管理页面进行上传处理；');
    }
}


//提交数据
function submit() {
  let req = {
    id:applyId.value,
    lastSix:form.value.checkId
  }
  if(!isWeixinBrowser()){
    certificateVerification(req).then((res) =>{
      checkCase.value = true;
      downLoadCaseFile(res.data);
    })
  }else{
    proxy.$modal.msgWarning('微信浏览器无法下载，请复制链接到其他浏览器下载。');
  }
}

//下载资料
function downLoadCaseFile(fileData){
  let fileType = fileData.fileExtension;
  let caseId = fileData.caseId;
  let name = fileData.name;
  //随机字符串
  let exist = fileData.exist;
  if(['jpg','png','jpeg'].includes(fileType)){
    proxy.$modal.msgSuccess("提交成功，文件加载中，请稍等！");
    previewBase64(fileType,caseId)
  }else{
    downLoadIO(caseId,name,exist)
  }
}

//预览base64
function previewBase64(fileType,id){
  let req = {
    caseId:id,
    id:applyId.value
  }
  downloadFilesBase64(req).then((res) =>{
    if(fileType == "pdf"){
      pdfSrc.value = res.data
    }else{
      imgSrc.value = res.data
    }
  })
}

//下载IO流
function downLoadIO(caseId,name,exist){
  // let req = {
  //   caseId,
  //   id:applyId.value
  // }
  if(isPC()){
    proxy.$modal.msgSuccess("提交成功，下载中！");
  }else{
    proxy.$modal.msgSuccess("提交成功!");
  }
  window.location.href = baseURL + `/caseManage/management/retrieval/downloadFilesIo?caseId=${caseId}&id=${applyId.value}&exist=${exist}`;
  // proxy.download("/caseManage/management/retrieval/downloadFilesIo",req , name);
}

// 判断是否为微信浏览器
function isWeixinBrowser() {
	let ua = navigator.userAgent.toLowerCase();
	return /micromessenger/.test(ua) ? true : false;
}

//判断是否手机
function isPC() {
    var userAgentInfo = navigator.userAgent;
    var Agents = ["Android", "iPhone",
        "SymbianOS", "Windows Phone",
        "iPad", "iPod"];
    var flagPc = true;
    for (var v = 0; v < Agents.length; v++) {
        if (userAgentInfo.indexOf(Agents[v]) > 0) {
            flagPc = false;
            break;
        }
    }
    return flagPc;
}

</script>

<style lang="scss" scoped>
.check-form {
  height: 300px;
  margin: 300px auto;
}

.case-form {
  display:inline-block;
}
.case-submit-button {
  display:inline-block;
  margin-left:20px;
  width:100px;
  button:hover {
    background-color: #4c7fe4;
  }
}
.case-phone-button{
  text-align: center;
}

.check-data {
  width: 100%;
  height: 100%;
  .check-img {
    width: 1000px;
    min-height: 600px;
    margin:100px auto;
    img {
      width: 100%;
      height: 100%;
    }
  }
  .check-phone-img{
    width: 350px;
    min-height: 200px;
    img {
      width: 100%;
      height: 100%;
    }
  }
}
</style>

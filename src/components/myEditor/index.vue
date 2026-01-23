<template>
  <div class="my-tinymce">
    <Editor @focus="handleFocus" v-model="contentValue" :init="myInit" />
  </div>
</template>

<script>
import { onMounted, reactive, toRefs, watch } from "vue";
import axios from "axios";
// 引入tinymce编辑器
import Editor from "@tinymce/tinymce-vue";
import tinymce from "tinymce/tinymce"; // tinymce默认hidden，不引入则不显示编辑器
// 导入配置文件
import "./js/importTinymce";
import { init } from "./js/config";

import { getToken } from "@/utils/auth";

export default {
  name: "myEditor",
  components: {
    Editor,
  },
  props: {
    // 绑定文本值
    modelValue: {
      type: String,
      default: "",
    },
    // placeholder
    placeholder: {
      type: String,
      default: "请输入内容",
    },
    // 默认样式
    style: {
      type: Object,
      default: () => {
        return { width: "100%", heigth: "400" };
      },
    },
    // 图片上传服务器地址
    imgUploadUrl: {
      type: String,
      default: "",
    },
    // tinymce 配置项
    tinymceOptions: {
      type: Object,
      default: () => {
        return {};
      },
    },
    myEditorFocus: {
      type: Function,
    },
  },
  setup(props, { emit }) {
    const state = reactive({
      myInit: customer({ ...init }), // 使用浅拷贝，避免污染原始配置
      contentValue: props.modelValue, // 绑定文本
      timeout: null,
    });

    onMounted(() => {
      // 移除冗余的 tinymce.init({})，由 @tinymce/tinymce-vue 组件自行管理
    });

    // 侦听文本变化并传给外界
    watch(
      () => state.contentValue,
      (n) => {
        debounce(() => {
          // 后处理：将 <p>&nbsp;</p> 替换为 <br />，并移除多余的 <p> 标签包裹
          let processedContent = n || "";
          processedContent = processedContent.replace(/<p>&nbsp;<\/p>/g, "<br />");
          processedContent = processedContent.replace(/<p>(.*?)<\/p>/g, "$1<br />");
          
          emit("update:modelValue", processedContent);
        });
      }
    );
    // 侦听默认值 外界第一次传进来一个 v-model 就赋值给 contentValue
    watch(
      () => props.modelValue,
      (n) => {
        if (n && n !== state.contentValue) {
          state.contentValue = n;
        }
      }
    );

    function debounce(fn, wait = 400) {
      // console.log('进到了防抖', wait)
      if (state.timeout !== null) {
        clearTimeout(state.timeout);
      }
      state.timeout = setTimeout(fn, wait);
    }

    // 参数自定义初始化
    function customer(init) {
      // 允许外界传进来高度和placeholder
      init.height = props.style.heigth;
      init.placeholder = props.placeholder;

      // 合并外部传入的 tinymce 配置，确保覆盖默认值
      if (props.tinymceOptions && Object.keys(props.tinymceOptions).length > 0) {
        Object.assign(init, props.tinymceOptions);
      }

      // 强制拦截回车键，插入 <br />
      init.setup = (editor) => {
        editor.on('keydown', (e) => {
          if (e.keyCode === 13) { // Enter key
            editor.insertContent('<br />');
            e.preventDefault();
            return false;
          }
        });
      };

      // 粘贴图片 自动处理 base64
      init.urlconverter_callback = (url, node, onSave, name) => {
        if (node === "img" && url.startsWith("blob:")) {
          tinymce.activeEditor && tinymce.activeEditor.uploadImages();
        }
        return url;
      };
      // 图片上传
      init.images_upload_handler = (blobInfo, success, failure) => {
        imgUploadFn(blobInfo, success, failure);
      };
      return init;
    }

    function imgUploadFn(blobInfo, success, failure) {
      // 可以限制图片大小
      const params = new FormData();
      params.append("file", blobInfo.blob());
      const config = {
        headers: {
          "Content-Type": "multipart/form-data",
          Authorization: "Bearer " + getToken(),
        },
      };
      // 图片上传
      axios
        .post(props.imgUploadUrl, params, config)
        .then((res) => {
          console.log(res, "res");
          if (res.data.code == 200) {
            success(res.data.data.url); // 上传成功，在成功函数里填入图片路径
          } else {
            failure("上传失败");
          }
        })
        .catch(() => {
          failure("上传出错，服务器开小差了呢");
        });
    }

    function getBookMark(text) {
      tinymce.activeEditor.selection.setContent(text);
      let content = tinymce.activeEditor.getContent();
      state.contentValue = content;
    }
    function handleFocus() {
      if (typeof props.myEditorFocus == "function") {
        props.myEditorFocus();
      }
    }

    return {
      ...toRefs(state),
      customer,
      debounce,
      getBookMark,
      handleFocus,
    };
  },
};
</script>

<style></style>

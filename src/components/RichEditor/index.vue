<template>
  <div ref="divRef" :style="`height: ${height}px`" />
</template>

<script setup>
import { getToken } from "@/utils/auth";
import { AiEditor } from "aieditor";
import "aieditor/dist/style.css"
const emits = defineEmits(['update:modelValue'])
const props = defineProps({
  modelValue: { type: String, default: '' },
  height: { type: Number, default: 500 },
  imgUploadUrl: { type: String, default: '/message/upload' }
})
const divRef = ref();
let aiEditor = null;
const toolbarKeys = ["undo", "redo", "brush", "eraser",
  "|", "heading", "font-family", "font-size",
  "|", "bold", "italic", "underline", "strike", "link", "code", "subscript", "superscript", "hr", "emoji",
  "|", "highlight", "font-color",
  "|", "align", "line-height",
  "|", "bullet-list", "ordered-list", "indent-decrease", "indent-increase", "break",
  "|", "image", "quote", "code-block", "table",
  "|", "printer", "fullscreen",
]
function insertText(text) {
  aiEditor.insert(text)
}

/** 判断当前选区/光标是否在表格内（td/th 中） */
function isSelectionInTable() {
  const sel = document.getSelection()
  if (!sel || sel.rangeCount === 0) return false
  let node = sel.anchorNode
  if (!node) return false
  const el = node.nodeType === Node.TEXT_NODE ? node.parentElement : node
  if (!el || typeof el.closest !== 'function') return false
  return !!(el.closest('td') || el.closest('th'))
}
onMounted(() => {
  aiEditor = new AiEditor({
    toolbarKeys,
    defaultSize: 400,
    element: divRef.value,
    placeholder: "请输入内容...",
    content: props.modelValue,
    // content: props.modelValue.replace(/\n/g,'<br/>'),
    fieldName: "file",
    onChange: (aiEditor) => {
      // 将图片的样式去掉
      let htmlContent = aiEditor.getHtml()
      const imgTagArr1 = htmlContent.match(/<img[^>]*>/g)
      const imgTagArr2 = imgTagArr1?.map(item => item.match(/src="([^"]+)"/)[1])
      imgTagArr1 && imgTagArr1.forEach((item, index) => {
        const newImg = `<img src="${imgTagArr2[index]}" />`
        htmlContent = htmlContent.replace(item, newImg)
      });
      if (htmlContent && htmlContent.includes('<br>')) {
        htmlContent = htmlContent.replaceAll('<br>', '<br/>')
      }
      // if(htmlContent.includes(' ')){
      //   htmlContent = htmlContent.replaceAll('\t', '&nbsp;')
      // }
      function replaceTextInHtml(html) {
          // 使用正则表达式匹配标签内的文本
          return html.replace(/>([^<]+)</g, (match, p1) => {
              // 替换空格为 &sbnp;
              const replacedText = p1.replace(/ /g, '&nbsp;');
              return '>' + replacedText + '<';
          });
      }
      htmlContent = replaceTextInHtml(htmlContent);
      emits('update:modelValue', htmlContent)
    },
    image: {
      uploadUrl: import.meta.env.VITE_APP_BASE_API + props.imgUploadUrl,
      uploadHeaders: {
        ContentType: "multipart/form-data",
        Authorization: "Bearer " + getToken(),
      },
      uploader: (file, uploadUrl, headers, formName) => {
        const formData = new FormData();
        formData.append("file", file);
        return new Promise((resolve, reject) => {
          fetch(uploadUrl, {
            method: "post",
            headers: { 'Accept': 'application/json', ...headers },
            body: formData,
          }).then((resp) => resp.json())
            .then(json => {
              resolve(json);
            }).catch((error) => {
              reject(error);
            })
        });
      },
      uploaderEvent: {
        onUploadBefore: (file, uploadUrl, headers) => {
          //Listen for the image upload before it happens. This method can be left without returning any content, but if it returns false, the upload will be aborted.
        },
        onSuccess: (file, res) => {
          if (res.code == 200) {
            // 上传成功，在成功函数里填入图片路径
            const { url, fileUrl } = res.data
            aiEditor.insert(`<img class="rich-editor-img" src="${url || fileUrl}" style="width:auto;" />`)
          } else {
            // failure("上传失败");
          }
          console.log(file, res);
        },
        onFailed: (file, response) => {
          //Listen for Image Upload Failure, or if the returned JSON information is incorrect.
        },
        onError: (file, error) => {
          //Listen for Image Upload Errors, such as network timeouts, etc.
        },
      },
      bubbleMenuItems: ["AlignLeft", "AlignCenter", "AlignRight", "delete"]
    },
  })
})

onUnmounted(() => {
  aiEditor && aiEditor.destroy();
})
defineExpose({ insertText, isSelectionInTable })
</script>
<style>
.aie-container img {
  width: auto !important;
}
</style>
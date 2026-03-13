<template>
  <div ref="divRef" :style="`height: ${height}px`" />
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue';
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
/**
 * @param {string} text 要插入的内容
 * @param {object} [options]
 * @param {boolean} [options.restrictOnePerCell] 为 true 时，若当前单元格已有变量则拒绝插入
 * @returns {boolean} 是否成功插入
 */
function insertText(text, options = {}) {
  if (options.restrictOnePerCell && isSelectionInTable() && currentCellHasVariable()) {
    return false
  }
  aiEditor.insert(text)
  return true
}

/** 为表格表头添加内联样式，确保在预览、邮件等场景下样式不丢失 */
function ensureTableHeaderStyles(html) {
  if (!html || !html.includes('<table')) return html
  const headerStyle = 'background-color:#e4e7ed;font-weight:bold;text-align:center;border:1px solid #dcdfe6;'
  return html.replace(/<th(\s[^>]*)?>/gi, (match) => {
    const hasStyle = /style\s*=/i.test(match)
    if (hasStyle) {
      return match.replace(/style\s*=\s*["']([^"']*)["']/i, (_, s) =>
        `style="${s};${headerStyle}"`)
    }
    const beforeClose = match.replace(/>$/, '')
    return `${beforeClose} style="${headerStyle}">`
  })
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

/** 变量匹配正则：支持 [xxx]、【xxx】、{{xxx}}、${xxx} 等常见格式（不使用 g 以免 test 的 lastIndex 影响） */
const VARIABLE_REG = /\[[^\]]+\]|【[^】]+】|\{\{[^}]+\}\}|\$\{[^}]+\}/

/** 判断当前单元格内是否已包含变量（每个单元格只允许插入一个变量） */
function currentCellHasVariable() {
  const sel = document.getSelection()
  if (!sel || sel.rangeCount === 0) return false
  let node = sel.anchorNode
  if (!node) return false
  const el = node.nodeType === Node.TEXT_NODE ? node.parentElement : node
  const cell = el?.closest?.('td') || el?.closest?.('th')
  if (!cell) return false
  // 用 textContent 获取纯文本；富文本内变量通常以原文存在，此处已足够
  const text = (cell.textContent || cell.innerText || '')
  return VARIABLE_REG.test(text)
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
              // 替换空格为 &nbsp;
              const replacedText = p1.replace(/ /g, '&nbsp;');
              return '>' + replacedText + '<';
          });
      }
      htmlContent = replaceTextInHtml(htmlContent);

      // 为表格表头添加内联样式，确保在预览、邮件等场景下不丢失样式
      htmlContent = ensureTableHeaderStyles(htmlContent);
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
defineExpose({ insertText, isSelectionInTable, currentCellHasVariable })
</script>
<style>
.aie-container img {
  width: auto !important;
}
</style>
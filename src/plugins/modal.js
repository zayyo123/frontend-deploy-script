import { ElMessage, ElMessageBox, ElNotification, ElLoading } from 'element-plus'

let loadingInstance;

let messageDom = null
const resetMessage = (options) => {
  if (messageDom) messageDom.close() // 判断弹窗是否已存在,若存在则关闭
  messageDom = ElMessage(options)
}
const typeArr = ['success', 'error', 'warning', 'info']
typeArr.forEach(type => {
  resetMessage[type] = options => {
    if (typeof options === 'string') options = {
      message: options,
      duration: 2000
    }
    options.type = type
    return resetMessage(options)
  }
})
const mymessage = resetMessage;

export default {
  // 消息提示
  msg(content) {
    mymessage.info(content)
  },
  // 错误消息
  msgError(content) {
    mymessage.error(content)
  },
  // 成功消息
  msgSuccess(content) {
    mymessage.success(content)
  },
  // 警告消息
  msgWarning(content) {
    mymessage.warning(content)
  },
  // 弹出提示
  alert(content) {
    ElMessageBox.alert(content, "系统提示")
  },
  // 错误提示
  alertError(content) {
    ElMessageBox.alert(content, "系统提示", { type: 'error' })
  },
  // 成功提示
  alertSuccess(content) {
    ElMessageBox.alert(content, "系统提示", { type: 'success' })
  },
  // 警告提示
  alertWarning(content) {
    ElMessageBox.alert(content, "系统提示", { type: 'warning' })
  },
  // 通知提示
  notify(content) {
    ElNotification.info(content)
  },
  // 错误通知
  notifyError(content) {
    ElNotification.error(content);
  },
  // 成功通知
  notifySuccess(content) {
    ElNotification.success(content)
  },
  // 警告通知
  notifyWarning(content) {
    ElNotification.warning(content)
  },
  // 确认窗体
  confirm(content, title = "系统提示", options = {}) {
    // 默认配置
    const defaultOptions = {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: "warning",
      dangerouslyUseHTMLString: true,
      closeOnClickModal: false,
      beforeClose: (action, instance, done) => {
        if (action === 'confirm') {
          instance.confirmButtonLoading = true
          instance.confirmButtonText = '提交中...'
          setTimeout(() => {
            done();
            setTimeout(() => {
              instance.confirmButtonLoading = false
            }, 1000)
          }, 500)
        } else {
          done()
        }
      },
    };
    
    // 合并自定义配置，自定义配置会覆盖默认配置
    const finalOptions = { ...defaultOptions, ...options };
    
    // 如果用户指定了 showCancelButton: false，则移除 beforeClose 中的加载逻辑
    if (options.showCancelButton === false) {
      delete finalOptions.beforeClose;
    }
    
    return ElMessageBox.confirm(content, title, finalOptions)
  },
  // 提交内容
  prompt(content) {
    return ElMessageBox.prompt(content, "系统提示", {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: "warning",
    })
  },
  // 打开遮罩层
  loading(content) {
    loadingInstance = ElLoading.service({
      lock: true,
      text: content,
      background: "rgba(0, 0, 0, 0.7)",
    })
  },
  // 关闭遮罩层
  closeLoading() {
    loadingInstance.close();
  },
  // 关闭提示
  ClosePrompt(){
    ElMessage.closeAll()
  }
}

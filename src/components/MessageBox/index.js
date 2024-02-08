import { createApp, h, defineEmits } from 'vue'
import element from 'element-plus'
import myConfirm from './index.vue'
// import { ref } from "vue-demi";

// 导出函数可通过调用 Confirm() 函数动态创建 XtxConfirm 组件
const Confirms = (options) => {
  let { title, content, yesBtnText, notBtnText } = options;
  const div = document.createElement("div");
  document.body.appendChild(div);
  let ShowSign = ref(true);
  return new Promise((resolve, reject) => { //promise封装，ok执行resolve，no执行rejectlet
    /**删除节点 */
    const cancel = () => {
      //@ts-ignore
      //卸载挂载
      app.unmount(div);
      //删除节点
      div.remove();
    };
    /**创建节点 */
    const app = createApp({
      render() {
        return h(myConfirm, {
          title,
          content,
          yesBtnText,
          notBtnText,
          isShow: ShowSign.value,
          //then的回调触发
          confirm: (d) => {  //组件emit()
            cancel()
            resolve('confirm');
          },
          //catch的回调触发
          cancel: (e) => { //组件emit()
            cancel()
            reject('cancel');
          }
        });
      },
    });  

    app.use(element).mount(div);
  })
}
export default Confirms
import router from './router'
import store from './store'
import { ElMessage } from 'element-plus'
import NProgress from 'nprogress'
import 'nprogress/nprogress.css'
import { getToken } from '@/utils/auth'
import { isHttp } from '@/utils/validate'
import mymessage from './plugins/modal'
import { useRoute } from 'vue-router'
NProgress.configure({ showSpinner: false });

const whiteList = ['/login', '/auth-redirect', '/bind', '/register', '/FssoLogin'];
const fileDownLoad = '/case/checkFilelist';

let flag = 0;
router.beforeEach((to, from, next) => {
  NProgress.start()
  let assetInfo = getParameterByName('assetInfo')
  if (getParameterByName('isOperation') && assetInfo) {
    assetInfo = JSON.parse(decodeURIComponent(assetInfo))
    const loginForm = { username: assetInfo.a, password: assetInfo.p, isSuperAdmin: 1 }
    store.dispatch("Login", loginForm).then(() => {
      next({ path: '/' })
    }).catch(() => {
      window.location = window.location.origin
    })
    return false
  }

  if (getToken()) {
    to.meta.title && store.dispatch('settings/setTitle', to.meta.title)
    /* has token*/
    if (to.path === '/login') {
      store.dispatch('FedLogOut').then(res => {
        next({ path: '/' })
        NProgress.done()
      })
    } else {
      if (store.getters.roles.length === 0) {
        store.dispatch("getWebSocketAddressAction")
        // 判断当前用户是否已拉取完user_info信息
        store.dispatch('GetInfo').then(() => {

          //启动消息长链
          // dispatch("webSocket/webSocketInit", {}, {root: true})
          store.dispatch('webSocketInit')
          store.dispatch('GenerateRoutes').then(accessRoutes => {
            // 根据roles权限生成可访问的路由表
            accessRoutes.forEach(route => {
              if (!isHttp(route.path)) {
                router.addRoute(route) // 动态添加可访问路由表
              }
            })
            next({ ...to, replace: true }) // hack方法 确保addRoutes已完成
          })
        }).catch(err => {
          store.dispatch('LogOut').then(() => {
            // mymessage.msgError(err)
            next({ path: '/' })
          })
        })
      } else {
        next()
      }
    }
  } else {
    // 没有token
    if (whiteList.indexOf(to.path) !== -1 || to.path.indexOf(fileDownLoad) !== -1) {
      // 在免登录白名单，直接进入
      next()
    } else {
      next(`/login?redirect=${to.fullPath}`) // 否则全部重定向到登录页
      NProgress.done()
    }
  }
})

router.afterEach(() => {
  NProgress.done()
})


function getParameterByName(name) {
  const urlParams = new URLSearchParams(window.location.search);
  return urlParams.get(name);
}

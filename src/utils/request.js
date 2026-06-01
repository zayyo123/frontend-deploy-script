import axios from 'axios'
import { ElNotification, ElMessageBox, ElMessage, ElLoading } from 'element-plus'
import store from '@/store'
import { getToken, removeToken } from '@/utils/auth'
import errorCode from '@/utils/errorCode'
import { tansParams, blobValidate } from '@/utils/ruoyi'
import { saveAs } from 'file-saver'
import cryptoJs from 'crypto-js'
import { encrypt, decrypt, decryptResponse } from "@/utils/jsencrypt";

import mymessage from '../plugins/modal'

let arr = ['/caseManage/case/download/casesSource']

let downloadLoadingInstance;

// 加密开关：false = 加密（默认），true = 不加密
const DISABLE_ENCRYPTION = true;

axios.defaults.headers['Content-Type'] = 'application/json;charset=utf-8'
// 创建axios实例
const service = axios.create({
  // axios中请求配置有baseURL选项，表示请求URL公共部分
  baseURL: import.meta.env.VITE_APP_BASE_API,
  // 超时
  timeout: 300000
})

function isNumeric(value) {
  return /^[+-]?\d+(\.\d+)?$/.test(value);
}

function changeEncryption(data, status) {
  var jsonStr = status ? JSON.stringify(data) : data;
  const key = cryptoJs.lib.WordArray.random(32);
  const iv = cryptoJs.lib.WordArray.random(16);
  const keys = cryptoJs.enc.Base64.stringify(key)
  const ivs = cryptoJs.enc.Base64.stringify(iv)
  let req = {
    key: keys,
    ivs: ivs,
    time: +new Date(),
    userId: store.state.user.userId
  }
  const encryptedData = cryptoJs.AES.encrypt(jsonStr, key, {
    iv: iv,
    mode: cryptoJs.mode.CBC,
    padding: cryptoJs.pad.Pkcs7
  }).toString();
  const en2 = encrypt(JSON.stringify(req), true);
  return { encryptedData: encryptedData, en2: en2 }
}

// request拦截器
service.interceptors.request.use(config => {
  console.log('🚀 完整请求配置:', {
    接口: config.url,
    参数: config.params,
    响应: config.data,
  });
  
  const formStatus = config.data instanceof FormData;

  // 是否需要设置 token
  const isToken = (config.headers || {}).isToken === false
  if (getToken() && !isToken) {
    config.headers['Authorization'] = 'Bearer ' + getToken() // 让每个请求携带自定义token 请根据实际情况自行修改
  }


  // 获取当前环境
  const env = import.meta.env.VITE_APP_ENV;

  // 仅在非本地和非生产环境下执行加密
  // if (env !== 'development' && env !== 'production') {
  if (import.meta.env.VITE_APP_ENCRYPT === 'true') {
    const key = cryptoJs.lib.WordArray.random(32);
    const iv = cryptoJs.lib.WordArray.random(16);
    const keys = cryptoJs.enc.Base64.stringify(key)
    const ivs = cryptoJs.enc.Base64.stringify(iv)
    let req = {
      key: keys,
      ivs: ivs,
      time: +new Date(),
      userId: store.state.user.userId
    }

    // 对POST/PUT/DELETE请求进行加密
    if (['post', 'put', 'delete'].includes(config.method) && !arr.includes(config.url) && (config.responseType !== 'blob') && !formStatus) {
      let urlReq = changeEncryption(config.data, true);
      config.data = urlReq.encryptedData;
      config.headers['X-Encrypted-Key'] = urlReq.en2;
    }

    // 对GET请求中的数字参数进行加密
    let urlSlash = config.url;
    var index = urlSlash.lastIndexOf("\/");
    const numberParams = urlSlash.substring(index + 1, urlSlash.length);
    if (config.method === 'get' && numberParams) {
      if (isNumeric(numberParams)) {
        let encryptedData2 = cryptoJs.AES.encrypt(numberParams, key, {
          iv: iv,
          mode: cryptoJs.mode.CBC,
          padding: cryptoJs.pad.Pkcs7
        }).toString();
        if (encryptedData2.includes('/')) {
          encryptedData2 = encryptedData2.replace(/\//g, "*");
        }
        const en2 = encrypt(JSON.stringify(req), true);
        config.url = config.url.replace(numberParams, encryptedData2);
        config.headers['paramsFlag'] = true;
        config.headers['X-Encrypted-Key'] = en2;
      }
    }

    // 对GET请求的params参数进行加密
    if (config.method === 'get' && !['/sign/letter/message/verifyFile'].some(item => config.url.includes(item))) {
      if (config.params) {
        let jsonStr = tansParams(config.params).slice(0, -1);
        const encryptedData = cryptoJs.AES.encrypt(jsonStr, key, {
          iv: iv,
          mode: cryptoJs.mode.CBC,
          padding: cryptoJs.pad.Pkcs7
        }).toString();


        let url = config.url + '?' + `data=${encodeURIComponent(encryptedData)}`;
        config.url = url;
        config.params = {};
      }
      const en2 = encrypt(JSON.stringify(req), true);
      config.headers['X-Encrypted-Key'] = en2;

    }
  }


  return config
}, error => {
  console.log(error)
  Promise.reject(error)
})

// 响应拦截器
service.interceptors.response.use(res => {
    const encryptedHeader = res.headers['x-encrypted-key']

  // decrypt(res.data)
  if (encryptedHeader && res.data) {
    // 注意：axios可能已经将响应体解析为对象，需要转回字符串
    const encryptedBodyBase64 = typeof res.data === 'string'
      ? res.data
      : JSON.stringify(res.data)

    // 解密
    const decryptedData = decryptResponse(encryptedBodyBase64, encryptedHeader)

    if (decryptedData) {
      res.data = decryptedData
      console.log('🔓 响应解密完成:', {
        接口: res.config.url,
        解密后数据: decryptedData
      });
    } else {
      return Promise.reject(new Error('响应解密失败'))
    }
  }

  // 未设置状态码则默认成功状态
  const code = res.data?.code;
  // 获取错误信息  
  const msg = errorCode[code] || res.data.msg || errorCode['default']
  // 二进制数据则直接返回
  if (res.request.responseType === 'blob' || res.request.responseType === 'arraybuffer') {
    return res.data
  }
  if (code === 401 || code === 403) {
    if (res.config.url !== '/caseManage/logout') {
      ElMessageBox.confirm('登录状态已过期，您可以继续留在该页面，或者重新登录', '系统提示', {
        confirmButtonText: '重新登录',
        cancelButtonText: '取消',
        type: 'warning'
      }
      ).finally(() => {
        store.dispatch('LogOut').then(() => {
          location.href = '/login';
        })
      })
    }
    return true;
    // return Promise.reject('无效的会话，或者会话已过期，请重新登录。')
  } else if (code === 413) {
    mymessage.msgError({
      message: '查询内容太多，请减少查询内容或分多次查询！',
      //type: 'error'
    })
    return Promise.reject(new Error('查询内容太多，请减少查询内容或分多次查询！'))
  } else if (code === 414) {
    mymessage.msgError({
      message: '查询内容太多，请减少查询内容或分多次查询！',
      //type: 'error'
    })
    return Promise.reject(new Error('查询内容太多，请减少查询内容或分多次查询！'))
  } else if (code === 500) {
    mymessage.msgError({
      message: msg,
      //type: 'error'
    })
    return Promise.reject(new Error(msg))
  } else if (code === 9000) {
    mymessage.msgWarning({
      message: msg
    })
    return Promise.reject(new Error(msg))
  } else if (code !== 200) {
    mymessage.msgWarning({
      message: msg
    })
    return Promise.reject('error')
  } else {
    return Promise.resolve(res.data)
  }
},
  error => {
    console.log('err' + error)
    // 如果是请求被取消（AbortError），静默处理，不显示错误提示
    if (error.name === 'AbortError' || error.code === 'ERR_CANCELED' || error.message === 'canceled') {
      return Promise.reject(error)
    }

    let { message } = error;
    if (message == "Network Error") {
      message = "网络异常，请检测网络设置！";
    }
    else if (message.includes('504')) {
      message = '查询内容太多，请减少查询内容或分多次查询！'
    }
    else if (message.includes("timeout")) {
      message = "您的网络太慢，建议切换网络后操作！";
      mymessage.msgWarning({
        message: message,
        //type: 'error',
        duration: 5 * 1000
      })
      return Promise.reject(error)
    }
    else if (message.includes("Request failed with status code")) {
      message = "系统接口" + message.substr(message.length - 3) + "异常";
    }
    mymessage.msgError({
      message: message,
      //type: 'error',
      duration: 5 * 1000
    })
    return Promise.reject(error)
  }
)

// 通用下载方法
export function download(url, params, filename) {
  downloadLoadingInstance = ElLoading.service({ text: "正在下载数据，请稍候", background: "rgba(0, 0, 0, 0.7)", })

  let requestData = params;
  let requestHeaders = { 'Content-Type': 'application/x-www-form-urlencoded' };
  let transformRequest = [(params) => { return tansParams(params) }];

  // if (import.meta.env.VITE_APP_ENV !== 'development') {
  //   let urlReq = changeEncryption(params, true);
  //   requestData = urlReq.encryptedData;
  //   requestHeaders['X-Encrypted-Key'] = urlReq.en2;
  //   requestHeaders['Content-Type'] = 'application/json;charset=utf-8';
  //   transformRequest = [];
  // }

  return service.post(url, requestData, {
    transformRequest: transformRequest,
    headers: requestHeaders,
    responseType: 'blob',
    timeout: 30 * 60 * 1000
  }).then(async (data) => {
    
    const isLogin = await blobValidate(data);
    if (isLogin) {
      const blob = new Blob([data])
      saveAs(blob, filename)
    } else {
      const resText = await data.text();
      const rspObj = JSON.parse(resText);
      const errMsg = errorCode[rspObj.code] || rspObj.msg || errorCode['default']
      if (rspObj.code != 200) {
        mymessage.msgWarning(errMsg)
      }
    }
    downloadLoadingInstance.close();
    return data; // 显式返回结果
  }).catch((r) => {
    console.error(r)
    mymessage.msgWarning('下载文件出现错误，请联系管理员！')
    downloadLoadingInstance.close();
  })
}

// 通用下载方法（GET）
export function downloadGet(url, params, filename) {
  downloadLoadingInstance = ElLoading.service({ text: "正在下载数据，请稍候", background: "rgba(0, 0, 0, 0.7)", })

  return service.get(url, {
    params: params,
    responseType: 'blob',
    timeout: 30 * 60 * 1000
  }).then(async (data) => {
    const isLogin = await blobValidate(data);
    if (isLogin) {
      const blob = new Blob([data])
      saveAs(blob, filename)
    } else {
      const resText = await data.text();
      const rspObj = JSON.parse(resText);
      const errMsg = errorCode[rspObj.code] || rspObj.msg || errorCode['default']
      if (rspObj.code != 200) {
        mymessage.msgWarning(errMsg)
      }
    }
    downloadLoadingInstance.close();
    return data;
  }).catch((r) => {
    console.error(r)
    mymessage.msgWarning('下载文件出现错误，请联系管理员！')
    downloadLoadingInstance.close();
  })
}

//下载方法，json传参
export function downloadforjson(url, data, filename) {
  downloadLoadingInstance = ElLoading.service({ text: "正在下载数据，请稍候", background: "rgba(0, 0, 0, 0.7)", })
  return service.post(url, data, {
    transformRequest: [(data) => { return JSON.stringify(data) }],
    headers: { 'Content-Type': 'application/json;charset=utf-8' },
    responseType: 'blob',
    timeout: 30 * 60 * 1000
  }).then(async (res) => {
    const isLogin = await blobValidate(res);
    if (isLogin) {
      const blob = new Blob([res])
      saveAs(blob, filename)
    } else {
      const resText = await res.text();
      const rspObj = JSON.parse(resText);
      const errMsg = errorCode[rspObj.code] || rspObj.msg || errorCode['default']
      if (rspObj.code != 200) {
        mymessage.msgWarning(errMsg)
      }
    }
    downloadLoadingInstance.close();
    return res; // 显式返回结果
  }).catch((r) => {
    console.error(r)
    mymessage.msgWarning('下载文件出现错误，请联系管理员！')
    downloadLoadingInstance.close();
  })
}

//post传递form-data数据
export function myAxios(url, data) {
  var req = new FormData();
  Object.keys(data).forEach((item) => {
    if (data[item] === 0) {
      req.append(item, data[item]);
    } else if (data[item] && data[item] != '') {
      req.append(item, data[item]);
    }
  });
  return service.post(url, req, {
    data: req,
    headers: { 'Content-Type': 'multipart/form-data' }
  })
}

export default service

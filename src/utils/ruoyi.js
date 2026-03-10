
import { ElMessage } from 'element-plus'
/**
 * 通用js方法封装处理
 * Copyright (c) 2019 ruoyi
 */

// 日期格式化
export function parseTime(time, pattern) {
  if (arguments.length === 0 || !time) {
    return null
  }
  const format = pattern || '{y}-{m}-{d} {h}:{i}:{s}'
  let date
  if (typeof time === 'object') {
    date = time
  } else {
    if ((typeof time === 'string') && (/^[0-9]+$/.test(time))) {
      time = parseInt(time)
    } else if (typeof time === 'string') {
      time = time.replace(new RegExp(/-/gm), '/').replace('T', ' ').replace(new RegExp(/\.[\d]{3}/gm), '');
    }
    if ((typeof time === 'number') && (time.toString().length === 10)) {
      time = time * 1000
    }
    date = new Date(time)
  }
  const formatObj = {
    y: date.getFullYear(),
    m: date.getMonth() + 1,
    d: date.getDate(),
    h: date.getHours(),
    i: date.getMinutes(),
    s: date.getSeconds(),
    a: date.getDay()
  }
  const time_str = format.replace(/{(y|m|d|h|i|s|a)+}/g, (result, key) => {
    let value = formatObj[key]
    // Note: getDay() returns 0 on Sunday
    if (key === 'a') { return ['日', '一', '二', '三', '四', '五', '六'][value] }
    if (result.length > 0 && value < 10) {
      value = '0' + value
    }
    return value || 0
  })
  return time_str
}

// 表单重置
export function resetForm(refName) {
  if (this.$refs[refName]) {
    this.$refs[refName].resetFields();
  }
}

// 添加日期范围
export function addDateRange(params, dateRange, propName) {
  let search = params;
  search.params = typeof (search.params) === 'object' && search.params !== null && !Array.isArray(search.params) ? search.params : {};
  dateRange = Array.isArray(dateRange) ? dateRange : [];
  if (typeof (propName) === 'undefined') {
    search.params['beginTime'] = dateRange[0];
    search.params['endTime'] = dateRange[1];
  } else {
    search.params['begin' + propName] = dateRange[0];
    search.params['end' + propName] = dateRange[1];
  }
  return search;
}
// 添加日期范围
export function addDateRangeNew(params, dateRange, propName) {
  let search = params;
  search.params = typeof (search.params) === 'object' && search.params !== null && !Array.isArray(search.params) ? search.params : {};
  dateRange = Array.isArray(dateRange) ? dateRange : [];
  if (typeof (propName) === 'undefined') {
    search['beginTime'] = dateRange[0];
    search['endTime'] = dateRange[1];
  } else {
    search['begin' + propName] = dateRange[0];
    search['end' + propName] = dateRange[1];
  }
  return search;
}

// 添加搜索字段范围
export function addFieldsRange(params, filedsarr) {
  let search = JSON.parse(JSON.stringify(params));
  filedsarr.map(item => {
    if (Array.isArray(search[item])) {
      search[item + 1] = search[item][0];
      search[item + 2] = search[item][1];
      search[item] = undefined;
      if (search[item] && search[item].length === 0) {
        search[item] = undefined
      }
    }
  })
  return search
}
// 添加搜索字段范围2
export function newAddFieldsRange(params, filedsarr) {
  let search = JSON.parse(JSON.stringify(params));
  filedsarr.map(item => {
    if (Array.isArray(search[item])) {
      search[item + 1] = search[item][0] && `${search[item][0]} 00:00:00`;
      search[item + 2] = search[item][1] && `${search[item][1]} 23:59:59`;
      search[item] = undefined;
      if (search[item] && search[item].length === 0) {
        search[item] = undefined
      }
    }
  })
  return search
}

// 回显数据字典 
export function selectDictLabel(datas, value) {
  var actions = [];
  Object.keys(datas).some((key) => {
    if (datas[key].value == ('' + value)) {
      actions.push(datas[key].label);
      return true;
    }
  })
  return actions.join('');
}

// 回显数据字典（字符串数组）
export function selectDictLabels(datas, value, separator) {
  var actions = [];
  var currentSeparator = undefined === separator ? "," : separator;
  var temp = value.split(currentSeparator);
  Object.keys(value.split(currentSeparator)).some((val) => {
    Object.keys(datas).some((key) => {
      if (datas[key].value == ('' + temp[val])) {
        actions.push(datas[key].label + currentSeparator);
      }
    })
  })
  return actions.join('').substring(0, actions.join('').length - 1);
}

// 字符串格式化(%s )
export function sprintf(str) {
  var args = arguments, flag = true, i = 1;
  str = str.replace(/%s/g, function () {
    var arg = args[i++];
    if (typeof arg === 'undefined') {
      flag = false;
      return '';
    }
    return arg;
  });
  return flag ? str : '';
}

// 转换字符串，undefined,null等转化为""
export function praseStrEmpty(str) {
  if (!str || str == "undefined" || str == "null") {
    return "";
  }
  return str;
}

// 数据合并
export function mergeRecursive(source, target) {
  for (var p in target) {
    try {
      if (target[p].constructor == Object) {
        source[p] = mergeRecursive(source[p], target[p]);
      } else {
        source[p] = target[p];
      }
    } catch (e) {
      source[p] = target[p];
    }
  }
  return source;
};


//点击复制
export function copyUrl(val) {
  // 模拟 输入框
  var cInput = document.createElement("input");
  cInput.value = val;
  document.body.appendChild(cInput);
  cInput.select(); // 选取文本框内容

  // 执行浏览器复制命令
  // 复制命令会将当前选中的内容复制到剪切板中（这里就是创建的input标签）
  // Input要在正常的编辑状态下原生复制方法才会生效

  document.execCommand("copy");
  // 复制成功后再将构造的标签 移除
  document.body.removeChild(cInput);
}


/**
 * 构造树型结构数据
 * @param {*} data 数据源
 * @param {*} id id字段 默认 'id'
 * @param {*} parentId 父节点字段 默认 'parentId'
 * @param {*} children 孩子节点字段 默认 'children'
 */
export function handleTree(data, id, parentId, children) {
  let config = {
    id: id || 'id',
    parentId: parentId || 'parentId',
    childrenList: children || 'children'
  };

  var childrenListMap = {};
  var nodeIds = {};
  var tree = [];

  for (let d of data) {
    let parentId = d[config.parentId];
    if (childrenListMap[parentId] == null) {
      childrenListMap[parentId] = [];
    }
    nodeIds[d[config.id]] = d;
    childrenListMap[parentId].push(d);
  }

  for (let d of data) {
    let parentId = d[config.parentId];
    if (nodeIds[parentId] == null) {
      tree.push(d);
    }
  }

  for (let t of tree) {
    adaptToChildrenList(t);
  }

  function adaptToChildrenList(o) {
    if (childrenListMap[o[config.id]] !== null) {
      o[config.childrenList] = childrenListMap[o[config.id]];
    }
    if (o[config.childrenList]) {
      for (let c of o[config.childrenList]) {
        adaptToChildrenList(c);
      }
    }
  }
  return tree;
}

/**
* 参数处理
* @param {*} params  参数
*/
export function tansParams(params) {
  let result = ''
  for (const propName of Object.keys(params)) {
    const value = params[propName];
    var part = encodeURIComponent(propName) + "=";
    if (value !== null && typeof (value) !== "undefined") {
      if (typeof value === 'object') {
        for (const key of Object.keys(value)) {
          if (value[key] !== null && typeof (value[key]) !== 'undefined') {
            let params = propName + '[' + key + ']';
            var subPart = encodeURIComponent(params) + "=";
            result += subPart + encodeURIComponent(value[key]) + "&";
          }
        }
      } else {
        result += part + encodeURIComponent(value) + "&";
      }
    }
  }
  return result
}


// 返回项目路径
export function getNormalPath(p) {
  if (p.length === 0 || !p || p == 'undefined') {
    return p
  };
  let res = p.replace('//', '/')
  if (res[res.length - 1] === '/') {
    return res.slice(0, res.length - 1)
  }
  return res;
}

// 验证是否为blob格式
export async function blobValidate(data) {
  try {
    const text = await data.text();
    JSON.parse(text);
    return false;
  } catch (error) {
    return true;
  }
}

// 防抖
export async function antiShake(fn) {
  try {
    let timeout = localStorage.getItem('anti-shake') ?? null;
    console.log(localStorage.getItem('anti-shake'))
    if (timeout === null) {
      ElMessage.closeAll()
      localStorage.setItem('anti-shake', 500);
      fn()
      setTimeout(() => {
        localStorage.clear('anti-shake')
      }, 500);
    } else {
      ElMessage({
        message: '您点击的太频繁了，请休息一下再点！',
        type: 'warning',
        grouping: true,
        repeatNum: 1,
        duration: 1000
      })
    }
  } catch (error) {
    console.error(error);
    ElMessage.closeAll()
    ElMessage({
      message: '您点击的太频繁了，请休息一下再点！',
      type: 'warning',
      grouping: true,
      repeatNum: 1,
      duration: 500
    })
    localStorage.clear('anti-shake')
    return false;
  }
}

/**
 * 节流函数 - 在指定时间间隔内只执行一次函数
 * @param {Function} func 需要节流的函数
 * @param {number} wait 节流时间间隔(毫秒)，默认500ms
 * @param {Object} options 配置选项
 * @param {boolean} options.leading 是否在开始时立即执行，默认true
 * @param {boolean} options.trailing 是否在结束时执行，默认true
 * @param {boolean} options.showMessage 是否显示频繁操作提示，默认false
 * @param {string} options.message 自定义提示消息
 * @returns {Function} 节流后的函数
 */
export function throttle(func, wait = 500, options = {}) {
  // 参数验证
  if (typeof func !== 'function') {
    throw new TypeError('Expected a function')
  }
  
  if (typeof wait !== 'number' || wait < 0) {
    throw new TypeError('Expected wait to be a positive number')
  }

  // 默认配置
  const {
    leading = true,
    trailing = true,
    showMessage = false,
    message = '操作过于频繁，请稍后再试！'
  } = options

  // 内部状态
  let lastCallTime = 0
  let lastInvokeTime = 0
  let timerId = null
  let lastArgs = null
  let lastThis = null
  let result = null

  // 调用函数
  function invokeFunc(time) {
    const args = lastArgs
    const thisArg = lastThis
    
    lastArgs = lastThis = null
    lastInvokeTime = time
    
    try {
      result = func.apply(thisArg, args)
      return result
    } catch (error) {
      console.error('Throttled function execution error:', error)
      throw error
    }
  }

  // 开始时的调用
  function leadingEdge(time) {
    lastInvokeTime = time
    timerId = setTimeout(timerExpired, wait)
    return leading ? invokeFunc(time) : result
  }

  // 计算剩余等待时间
  function remainingWait(time) {
    const timeSinceLastCall = time - lastCallTime
    const timeSinceLastInvoke = time - lastInvokeTime
    const timeWaiting = wait - timeSinceLastCall
    
    return trailing ? Math.min(timeWaiting, wait - timeSinceLastInvoke) : timeWaiting
  }

  // 判断是否应该调用函数
  function shouldInvoke(time) {
    const timeSinceLastCall = time - lastCallTime
    const timeSinceLastInvoke = time - lastInvokeTime
    
    return (
      lastCallTime === 0 ||
      timeSinceLastCall >= wait ||
      timeSinceLastCall < 0 ||
      timeSinceLastInvoke >= wait
    )
  }

  // 定时器到期处理
  function timerExpired() {
    const time = Date.now()
    if (shouldInvoke(time)) {
      return trailingEdge(time)
    }
    timerId = setTimeout(timerExpired, remainingWait(time))
  }

  // 结束时的调用
  function trailingEdge(time) {
    timerId = null
    
    if (trailing && lastArgs) {
      return invokeFunc(time)
    }
    lastArgs = lastThis = null
    return result
  }

  // 取消节流
  function cancel() {
    if (timerId !== null) {
      clearTimeout(timerId)
      timerId = null
    }
    lastInvokeTime = 0
    lastArgs = lastCallTime = lastThis = null
  }

  // 立即执行
  function flush() {
    return timerId === null ? result : trailingEdge(Date.now())
  }

  // 检查是否处于等待状态
  function pending() {
    return timerId !== null
  }

  // 主函数
  function throttled(...args) {
    const time = Date.now()
    const isInvoking = shouldInvoke(time)
    
    lastArgs = args
    lastThis = this
    lastCallTime = time
    
    if (isInvoking) {
      if (timerId === null) {
        return leadingEdge(lastCallTime)
      }
      if (trailing) {
        timerId = setTimeout(timerExpired, wait)
        return invokeFunc(lastCallTime)
      }
    }
    
    if (timerId === null) {
      timerId = setTimeout(timerExpired, wait)
    }
    
    // 显示频繁操作提示
    if (showMessage && !isInvoking) {
      ElMessage({
        message,
        type: 'warning',
        grouping: true,
        repeatNum: 1,
        duration: 1000
      })
    }
    
    return result
  }

  // 添加辅助方法
  throttled.cancel = cancel
  throttled.flush = flush
  throttled.pending = pending

  return throttled
}


// 格式化多选字段
export function formatMultipleField(form, multipleField) {
  const reqForm = JSON.parse(JSON.stringify(form))
  if (multipleField.length == 0) {
    return reqForm
  }
  for (const key in reqForm) {
    if (Object.hasOwnProperty.call(reqForm, key) && multipleField.includes(key)) {
      reqForm[key] = String(reqForm[key])
    }
  }
  return reqForm
}

export function formatParamsArray(reqForm, rangFiles = []) {
  let newReqForm = JSON.parse(JSON.stringify(addFieldsRange(reqForm, rangFiles)))
  for (const key in newReqForm) {
    if (Object.prototype.hasOwnProperty.call(newReqForm, key) && Array.isArray(newReqForm[key])) {
      if (newReqForm[key].length > 0) {
        newReqForm[key] = String(newReqForm[key]);
      } else {
        delete newReqForm[key]
      }
    }
  }
  return newReqForm
}
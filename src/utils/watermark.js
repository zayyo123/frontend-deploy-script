/**
 * 解决: 给页面生成水印
 * 基本原理：给选择器添加背景图片
 * option:
 * @param {string} text 水印文字
 * @param {string} font 文字样式
 * @param {object} el 指定容器
 * @param {string} textColor 文字颜色
 */

//生成6位随机数
function getRandomSixNum() {
  let RandomSixStr = ''
  for(let i = 0;i < 6; i++) {
    RandomSixStr += String(Math.floor(Math.random()*10))
  }
  return RandomSixStr
}
let watermark = {}
let id = "waterMark" + getRandomSixNum();
let parentNode;

let setWatermark = (text, el, font, textColor) => {
  parentNode = el;
  var can = document.createElement('canvas')
  el.appendChild(can)
  can.width = 400
  can.height = 200
  can.style.display = 'none'
  var cans = can.getContext('2d')
  cans.rotate(-18 * Math.PI / 200)
  cans.font = font || '16px Microsoft JhengHei'
  cans.fillStyle = textColor || 'rgba(180, 180, 180, 0.8)'
  cans.textAlign = 'center'
  cans.textBaseline = 'top'
  cans.fillText(text, can.width / 2, can.height / 2)

  let div = document.createElement('div')
  div.id = id
  div.style.pointerEvents = 'none'
  div.style.top = '0px'
  div.style.right = '0px'
  div.style.position = 'fixed'
  div.style.zIndex = '100000'
  div.style.width = el.clientWidth  + 'px'
  div.style.height = el.clientHeight + 'px'
  div.style.background = 'url(' + can.toDataURL('image/png') + ') left top repeat'
  el.appendChild(div)

  setTimeout(() => {
    // 防止用户在控制台修改删除水印
    let options = {
      childList: true,
      attributes: true,
      characterData: true,
      subtree: true,
      attributeOldValue: true,
      characterDataOldValue: true
    }
    let observer = new MutationObserver(() => {
      div.id = id
      div.style.pointerEvents = 'none'
      div.style.top = '0px'
      div.style.right = '0px'
      div.style.position = 'fixed'
      div.style.zIndex = '100000'
      div.style.width = el.clientWidth  + 'px'
      div.style.height = el.clientHeight + 'px'
      div.style.background = 'url(' + can.toDataURL('image/png') + ') left top repeat'
      observer.observe(el, options)
      observer.disconnect();
      return false
    })
    observer.observe(el, options) // 监听水印父节点
  }, 1000);  // 防止在页面未渲染完成的时候找不到页面id
  return id
}

// 添加水印该方法只允许调用一次
watermark.set = (text, el, font, textColor) => {
  setWatermark(text, el, font, textColor);
}

const outWatermark = () => {
  if (document.getElementById(id) !== null && parentNode) {
    const div = document.getElementById(id)
    parentNode.removeChildren(div)
  }
}

watermark.out = () => {
  outWatermark()
  // 去除水印
}

export default watermark
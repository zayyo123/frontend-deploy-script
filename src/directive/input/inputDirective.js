/**
 * 输入框限制
 * Copyright (c) 2022 wcc
 */
export default {
    inputMoney: {  //金额限制
        updated(el, binding, vnode) {
            const ele = el.tagName === 'INPUT' ? el : el.querySelector('input');
            ele.addEventListener("input", function (e) {
                let val = ele.value;
                if (typeof val === 'string') {
                    val = val.replace(/^\./g, ""); // 清除开头"."
                    val = val.replace(/[^\d.]/g, ""); // 清除"数字"和"."以外的字符
                    val = val.replace(/^\./g, ""); // 验证第一个字符是数字
                    val = val.replace(/^0{2,}/g,"0"); //若0开头，只保留一个0
                    val = val.replace(/^0\d*/g,'0');  //若0开头，0后只能是 "."
                    val = val.replace(/\.{2,}/g, "."); // 只保留第一个, 清除多余的
                    val = val.replace(".", "$#$").replace(/\./g, "").replace("$#$", ".");
                    val = val.replace(/^(\-)*(\d+)\.(\d\d).*$/, '$1$2.$3'); // 只能输入2个小数
                    
                    // 更新DOM值
                    if (ele.value !== val) {
                        ele.value = val;
                        
                        // 触发Vue响应式更新
                        const event = new Event('input', { bubbles: true });
                        ele.dispatchEvent(event);
                    }
                }
            }, true)
            ele.onblur = function () {
                let val = ele.value;
                val = val.replace(/^\./g, ""); // 清除开头"."
                val = val.replace(/\.$/g, ".00"); //结尾小数点补全两个00
                
                // 更新DOM值
                if (ele.value !== val) {
                    ele.value = val;
                    
                    // 触发Vue响应式更新
                    const event = new Event('input', { bubbles: true });
                    ele.dispatchEvent(event);
                }
            }
        }
    }
        
}
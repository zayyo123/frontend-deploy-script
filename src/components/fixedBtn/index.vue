<template>
    <div class="fixed-btn" ref="fixedBtn">
        <slot />
    </div>
</template>
<script setup>
const { proxy } = getCurrentInstance()
function moveFixedBtn() {
    nextTick(() => {
        // 获取DOM元素
        const domBox = proxy.$refs['fixedBtn']
        domBox.addEventListener("mousedown", (event) => {
            let offsetY = domBox.offsetTop; // 获取盒子的y轴偏移量
            let innerY = event.clientY - offsetY; // 获取鼠标在方块内的y轴距
            // 鼠标移动的时候不停的修改div的left和top值
            document.onmousemove = function (event) {
                domBox.style.top = event.clientY - innerY + "px";
                // domBox 距离顶部的距离
                let dragDivTop = window.innerHeight - domBox.getBoundingClientRect().height;
                // 边界判断处理
                // 2、超出顶部处理
                if (domBox.getBoundingClientRect().top <= 0) {
                    domBox.style.top = `0px`;
                }
                // 3、超出底部处理
                if (domBox.getBoundingClientRect().top >= dragDivTop) {
                    domBox.style.top = dragDivTop + "px";
                }
            };
            // 鼠标抬起时，清除绑定在文档上的mousemove和mouseup事件；否则鼠标抬起后还可以继续拖拽方块
            document.onmouseup = function () {
                document.onmousemove = null;
                document.onmouseup = null;
            };
        },
            false
        );
    })
}
onMounted(() => {
    moveFixedBtn()
})
</script>
<style lang="scss" scoped>
.fixed-btn {
    position: fixed;
    right: 0;
    top: 50%;
    transform: translateY(-50%);
    z-index: 99;
    .el-button {
        width: 32px;
        height: auto;
        padding: 15px 8px;
        margin-left: 0;
        margin-bottom: 10px;
    }
}

:deep(.el-button > span) {
    text-align: center;
    writing-mode: vertical-rl;
}
</style>
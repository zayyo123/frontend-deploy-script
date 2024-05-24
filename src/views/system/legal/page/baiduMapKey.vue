<template>
    <div>
        <div class="baidu-map-key">
            <span>百度地图密钥</span>
            <el-input class="ml10 mr20" v-model="form.baiduMapKey" :maxlength="50" style="width:280px;"
                placeholder="请输入百度地图密钥" />
            <el-button type="primary" :loading="loading" @click="submit">保存</el-button>
        </div>
        <div>注：百度地图的密钥的设置是用用于系统的外访功能！</div>
    </div>
</template>
<script setup>
const loading = ref(false)
const form = ref({ baiduMapKey: undefined })
function submit() {

}
</script>
<style lang="scss" scoped>
.baidu-map-key {
    display: flex;
    align-items: center;
    margin-bottom: 20px;
}
</style>
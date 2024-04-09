<template>
    <div class="app-container">
        <div class="title mb20">
            <span>开启后，设置资料链接访问时效（建议设置3h有效期）。</span>
            <el-switch class="myswitch ml20" v-model="form.state" active-color="#2ECC71" :active-value="0"
                :inactive-value="1" active-text="开" inactive-text="关" @change="formchange" />
        </div>
        <div class="date-list">
            <el-radio-group :disabled="form.state == 1" v-model="form.indate">
                <el-radio v-for="item in indateOptions" :key="item.code" :label="item.code" :value="item.code">{{
                item.info }}</el-radio>
            </el-radio-group>
        </div>
        <div class="date-content mt20" v-if="form.indate == 5">
            <el-input :disabled="form.state == 1"  oninput="val=val.replace(/[~0-9]/g,'')" onkeyup="val=val.replace(/[~0-9]/g,'')" style="width:240px;" v-model="form.indateContent" placeholder="请输入" />&nbsp;h有效期
        </div>
    </div>
</template>
<script setup>
const form = ref({ state: 1, indate: 1, indateContent: undefined })
const indateOptions = ref([
    { code: 1, info: '3h有效期' },
    { code: 2, info: '6h有效期' },
    { code: 3, info: '12h有效期' },
    { code: 4, info: '24h有效期' },
    { code: 5, info: '自定义有效期' },
])
function formchange() {

}
</script>
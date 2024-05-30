<template>
  <div :class="classObj" class="app-wrapper" :style="{ '--current-color': theme }">
    <div v-if="device === 'mobile' && sidebar.opened" class="drawer-bg" @click="handleClickOutside" />
    <sidebar class="sidebar-container" />
    <div :class="{ hasTagsView: needTagsView }" class="main-container">
      <div :class="{ 'fixed-header': fixedHeader }">
        <navbar @setLayout="setLayout" />
        <tags-view v-if="needTagsView" />
      </div>
      <app-main />
      <settings ref="settingRef" />
    </div>
  </div>
</template>

<script setup>
import { useWindowSize } from "@vueuse/core";
import watermark from "@/utils/watermark";
import { getWatermark } from "@/api/system/legal/watermark";

import Sidebar from "./components/Sidebar/index.vue";
import { AppMain, Navbar, Settings, TagsView } from "./components";
import defaultSettings from "@/settings";

const store = useStore();
const theme = computed(() => store.state.settings.theme);
const sideTheme = computed(() => store.state.settings.sideTheme);
const sidebar = computed(() => store.state.app.sidebar);
const device = computed(() => store.state.app.device);
const needTagsView = computed(() => store.state.settings.tagsView);
const fixedHeader = computed(() => store.state.settings.fixedHeader);

const classObj = computed(() => ({
  hideSidebar: !sidebar.value.opened,
  openSidebar: sidebar.value.opened,
  withoutAnimation: sidebar.value.withoutAnimation,
  mobile: device.value === "mobile",
}));

const { width, height } = useWindowSize();
const WIDTH = 992; // refer to Bootstrap's responsive design

const username = computed(() => store.state.user.name);
const nickname = computed(() => store.state.user.nickname);

//获取水印信息
function filterWaterMarkInfo(arr, obj) {
  return new Promise((reslove) => {
    let str = "";
    for (let i = 1; i < arr.length; i++) {
      if (obj["watermarkClass" + i] != "无") {
        if (i === 1) {
          str += obj["watermarkClass" + i];
        } else {
          str += "-" + obj["watermarkClass" + i];
        }
      }
    }
    reslove(str);
  });
}
onMounted(() => {
  getWatermark().then((res) => {
    const { data } = res;
    //总开关
    if (data.watermarkSwitch != 1) {
      filterWaterMarkInfo(data.watermarkClassOptions, data).then((reslut) => {
        if (reslut && reslut != "") {
          let str = reslut.replace("账号名称", username.value);
          str = str.replace("账号姓名", nickname.value);
          if (str.indexOf("当前日期") != -1) {
            let now = new Date();
            let datetime = `${now.getFullYear()}/${now.getMonth() + 1}/${now.getDate()}`;
            str = str.replace("当前日期", datetime);
          }
          let el = document.getElementsByClassName("main-container");
          watermark.set(str, el[0]);
        } else {
          watermark.out();
        }
      });
    } else {
      watermark.out();
    }
  });
  store.dispatch("getWebSocketAddressAction")
});

onUnmounted(() => {
  watermark.out();
});

watchEffect(() => {
  if (device.value === "mobile" && sidebar.value.opened) {
    store.dispatch("app/closeSideBar", { withoutAnimation: false });
  }
  if (width.value - 1 < WIDTH) {
    store.dispatch("app/toggleDevice", "mobile");
    store.dispatch("app/closeSideBar", { withoutAnimation: true });
  } else {
    store.dispatch("app/toggleDevice", "desktop");
  }
});

function handleClickOutside() {
  store.dispatch("app/closeSideBar", { withoutAnimation: false });
}

const settingRef = ref(null);
function setLayout() {
  settingRef.value.openSetting();
}
</script>

<style lang="scss" scoped>
@import "@/assets/styles/mixin.scss";
@import "@/assets/styles/variables.module.scss";

.app-wrapper {
  @include clearfix;
  position: relative;
  height: 100%;
  width: 100%;

  &.mobile.openSidebar {
    position: fixed;
    top: 0;
  }
}

.drawer-bg {
  background: #000;
  opacity: 0.3;
  width: 100%;
  top: 0;
  height: 100%;
  position: absolute;
  z-index: 999;
}

.fixed-header {
  position: fixed;
  top: 0;
  right: 0;
  z-index: 9;
  width: calc(100% - #{$base-sidebar-width});
  transition: width 0.28s;
}

.hideSidebar .fixed-header {
  width: calc(100% - 54px);
}

.mobile .fixed-header {
  width: 100%;
}
</style>

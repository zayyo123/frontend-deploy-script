<template>
  <div class="navbar">
    <hamburger
      id="hamburger-container"
      :is-active="getters.sidebar.opened"
      class="hamburger-container"
      @toggleClick="toggleSideBar"
    />
    <breadcrumb
      id="breadcrumb-container"
      class="breadcrumb-container"
      v-if="!$store.state.settings.topNav"
    />
    <top-nav
      id="topmenu-container"
      class="topmenu-container"
      v-if="$store.state.settings.topNav"
    />

    <div class="right-menu">
      <template v-if="getters.device !== 'mobile'">
        <!-- <header-search id="header-search" class="right-menu-item" /> -->

        <!-- <el-tooltip content="源码地址" effect="dark" placement="bottom">
          <ruo-yi-git id="ruoyi-git" class="right-menu-item hover-effect" />
        </el-tooltip> -->
        <el-tooltip content="清除缓存并刷新" effect="dark" placement="bottom">
          <el-icon class="refresh-icon" @click="refreshWindow" color="#444" :size="22"><Refresh /></el-icon>
        </el-tooltip>
        <NavMessage />
        <el-tooltip content="官网" effect="dark" placement="bottom">
          <ruo-yi-doc id="ruoyi-doc" class="right-menu-item hover-effect" />
        </el-tooltip>

        <screenfull id="screenfull" class="right-menu-item hover-effect" />

        <el-tooltip content="布局大小" effect="dark" placement="bottom">
          <size-select id="size-select" class="right-menu-item hover-effect" />
        </el-tooltip>
      </template>
      <div class="avatar-container">
        <el-dropdown class="right-menu-item hover-effect" trigger="click">
          <div class="avatar-wrapper">
            <!-- <img :src="getters.avatar" class="user-avatar" /> -->
            <img :src="getters.avatar" alt="" class="user-avatar" />
            <div class="username">{{ getters.name }}</div>
            <el-icon>
              <caret-bottom />
            </el-icon>
          </div>
          <template #dropdown>
            <el-dropdown-menu>
              <router-link to="/user/profile">
                <el-dropdown-item>个人中心</el-dropdown-item>
              </router-link>
              <router-link to="/message/homeMessage">
                <el-dropdown-item>消息中心</el-dropdown-item>
              </router-link>
              <el-dropdown-item @click="setLayout">
                <span>布局设置</span>
              </el-dropdown-item>
              <el-dropdown-item divided @click="logout">
                <span>退出登录</span>
              </el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ElMessageBox } from "element-plus";
import Breadcrumb from "@/components/Breadcrumb";
import TopNav from "@/components/TopNav";
import Hamburger from "@/components/Hamburger";
import Screenfull from "@/components/Screenfull";
import SizeSelect from "@/components/SizeSelect";
import { getFingerprint, getIpAddress, findPrivateIP } from "@/utils/common";
// import HeaderSearch from "@/components/HeaderSearch";
// import RuoYiGit from "@/components/RuoYi/Git";
import RuoYiDoc from "@/components/RuoYi/Doc";
import NavMessage from "./NavMessage/index.vue";
import { getToken } from "@/utils/auth";

const { proxy } = getCurrentInstance();
const route = useRoute();
const router = useRouter();
const store = useStore();
const getters = computed(() => store.getters);
const loginForm = ref({
  browserFingerprint: "",
  internalIp: "",
});

function startWebSocket() {
  store.dispatch("webSocketInit");
}

const visitedViews = computed(() =>
  store.state.tagsView.visitedViews.filter((item) => {
    if (item.name.indexOf("CaseDetails") > -1) {
      item.title.indexOf(item.params.caseId) < 0 &&
        (item.title = `${item.title} ${item.params.caseId}`);
    }
    return true;
  })
);

onMounted(() => {
  // if (getToken()) {
  //   startWebSocket();
  // }
  getFingerprint().then((res) => {
    loginForm.value.browserFingerprint = res.murmur
  });
  getIpAddress().then((res) => {
    loginForm.value.internalIp =  findPrivateIP(res)
  });
});

function toggleSideBar() {
  store.dispatch("app/toggleSideBar");
}

function logout() {
  ElMessageBox.confirm("确定注销并退出系统吗？", "提示", {
    confirmButtonText: "确定",
    cancelButtonText: "取消",
    type: "warning",
  })
    .then(() => {
      store.dispatch("LogOut",loginForm.value).then(() => {
        location.href = "/index";
      });
    })
    .catch(() => {});
}

//刷新并清除缓存
function refreshWindow(){
  let pathView = visitedViews.value.filter(item => item.path !== route.path)
  let activePath = visitedViews.value.filter(item => item.path === route.path)
  pathView.forEach((item,index) => {
     proxy.$tab.refreshPage(item);
  });
  activePath.forEach((item,index) => {
     proxy.$tab.refreshPage(item);
  });
}

const emits = defineEmits(["setLayout"]);
function setLayout() {
  emits("setLayout");
}
</script>

<style lang="scss" scoped>
.navbar {
  height: 50px;
  overflow: hidden;
  position: relative;
  background: #fff;
  box-shadow: 0 1px 4px rgba(0, 21, 41, 0.08);

  .hamburger-container {
    line-height: 46px;
    height: 100%;
    float: left;
    cursor: pointer;
    transition: background 0.3s;
    -webkit-tap-highlight-color: transparent;

    &:hover {
      background: rgba(0, 0, 0, 0.025);
    }
  }

  .breadcrumb-container {
    float: left;
  }

  .topmenu-container {
    position: absolute;
    left: 50px;
  }

  .errLog-container {
    display: inline-block;
    vertical-align: top;
  }

  .right-menu {
    float: right;
    height: 100%;
    line-height: 50px;
    display: flex;

    &:focus {
      outline: none;
    }

    .right-menu-item {
      display: inline-block;
      padding: 0 8px;
      height: 100%;
      font-size: 18px;
      color: #5a5e66;
      vertical-align: text-bottom;

      &.hover-effect {
        cursor: pointer;
        transition: background 0.3s;

        &:hover {
          background: rgba(0, 0, 0, 0.025);
        }
      }
    }

    .avatar-container {
      margin-right: 20px;

      .avatar-wrapper {
        margin-top: 5px;
        position: relative;
        display: flex;
        align-items: center;
        justify-content: flex-start;
        .username {
          padding: 0 5px;
        }
        .user-avatar {
          cursor: pointer;
          width: 40px;
          height: 40px;
          border-radius: 10px;
        }

        i {
          cursor: pointer;
          // position: absolute;
          // right: -20px;
          // top: 25px;
          font-size: 12px;
        }
      }
    }
  }
}

.refresh-icon:hover{
  background-color: rgb(242 242 242);
}
.refresh-icon{
  padding: 22px 5px;
  margin: 0 5px;
  cursor: pointer;
  line-height: 40px;
  width: 32px;
}
</style>

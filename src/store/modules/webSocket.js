import { getToken } from '@/utils/auth'
import { getNavMessage } from "@/api/message/homeMessage"
import { getWebSocketAddress } from '@/api/system/legal/baiduMap'
const webSocket = {
  state: {
    ws: null, //建立的连接
    lockReconnect: false, //是否真正建立连接
    timeout: 15000, //15秒一次心跳
    timeoutObj: null, //心跳心跳倒计时
    serverTimeoutObj: null, //心跳倒计时
    timeoutnum: null, //断开 重连倒计时
    webSocketmsg: null, //接收到的信息,
    dotMsg: null, //红点
    popMsg: null, //弹窗
    headMsg: [], //头部消息
    WebSocketUrl: null,//WebSocket的路径
  },
  mutations: {
    SET_HEAD_MSG: (state, headMsg) => {
      state.headMsg = headMsg
    },
    SET_WEBSOCKET_MSG: (state, msg) => {
      state.webSocketmsg = msg
    },
    SET_DOT_MSG: (state, dotMsg) => {
      state.dotMsg = dotMsg
    },
    SET_POP_MSG: (state, popMsg) => {
      state.popMsg = popMsg
    },
    LOCK_RECONNECT: (state, value) => {
      state.lockReconnect = value
    },
    SET_TIMEOUT_OBJ: (state, value) => {
      state.timeoutObj = value
    },
    SET_SERVER_TIMEOUT_OBJ: (state, value) => {
      state.serverTimeoutObj = value
    },
    SET_TIMEOUT_NUM: (state, value) => {
      state.timeoutnum = value
    },
    SET_WEBSOCKETURL(state, value) {
      state.WebSocketUrl = value
    }
  },
  actions: {
    getWebSocketAddressAction({ commit, dispatch }) {
      console.log(11111111111);
      // getWebSocketAddress().then(res => {
        // commit('SET_WEBSOCKETURL', res.data)
      // })
    },
    webSocketInit({ dispatch, commit, state }) {
      const WebSocketUrl = state.WebSocketUrl ? state.WebSocketUrl : import.meta.env.VITE_APP_WEBSOCKET_URL
      state.ws = new WebSocket(WebSocketUrl + getToken());
      state.ws.onopen = function (res) {
        console.log("Connection success...");
        if (state.dotMsg != null && state.dotMsg.data.unreadNum == 1) {
          dispatch('getHeadMsgs')
        }
      }
      state.ws.onmessage = function (res) {
        let data = JSON.parse(res.data);
        if (data.reminderMode == 0) {
          commit("SET_DOT_MSG", data)
        } else {
          commit("SET_POP_MSG", data)
        }
        commit("SET_WEBSOCKET_MSG", data)
        //}
      }
      state.ws.onclose = function (res) {
        console.log("Connection closed...");
        //重连
        dispatch('reconnect');
      }
      state.ws.onerror = function (res) {
        console.log("Connection error...");
        //重连
        dispatch('reconnect');
      }

    },
    // 
    start({ commit, dispatch, state }) {
      //开启心跳
      //state.timeoutObj && clearTimeout(state.timeoutObj);
      if (state.timeoutObj) {
        clearTimeout(state.timeoutObj)
        commit("SET_TIMEOUT_OBJ", null)
      }

      //state.serverTimeoutObj && clearTimeout(state.serverTimeoutObj);
      if (state.serverTimeoutObj) {
        clearTimeout(state.serverTimeoutObj)
        commit("SET_SERVER_TIMEOUT_OBJ", null)
      }
      var timer = setTimeout(() => {
        //这里发送一个心跳，后端收到后，返回一个心跳消息，
        if (state.ws.readyState === 1) {
          //如果连接正常
          state.ws.send("heartCheck");
        } else {
          //否则重连
          dispatch('reconnect');
        }
        let serverTimer = setTimeout(function () {
          //超时关闭
          state.ws.close();
        }, state.timeout);
        commit("SET_SERVER_TIMEOUT_OBJ", serverTimer)
      }, state.timeout);
      commit("SET_TIMEOUT_OBJ", timer)
    },
    reconnect({ commit, dispatch, state }) {
      //重新连接
      if (state.lockReconnect) {
        return;
      }
      state.lockReconnect = true;
      commit("LOCK_RECONNECT", true);
      //没连接上会一直重连,30秒重试请求重连，设置延迟避免请求过多

      //state.timeoutnum && clearTimeout(state.timeoutnum);
      if (state.timeoutnum) {
        clearTimeout(state.timeoutnum);
        commit("SET_TIMEOUT_NUM", null)
      }
      let timeoutnum = setTimeout(() => {
        //新连接
        dispatch('webSocketInit')
        commit("LOCK_RECONNECT", false);
      }, 5000);
      commit("SET_TIMEOUT_NUM", timeoutnum)
    },
    reset({ commit, dispatch, state }) {
      //重置心跳
      //清除时间
      clearTimeout(state.timeoutObj);
      commit("SET_TIMEOUT_OBJ", null)
      clearTimeout(state.serverTimeoutObj);
      commit("SET_SERVER_TIMEOUT_OBJ", null)
      //重启心跳
      dispatch('start')
    },
    restart({ commit, dispatch, state }) {
      state.ws.close();
      //重启
      dispatch('webSocketInit');
      commit("LOCK_RECONNECT", false);
    },
    getHeadMsgs({ rootState, commit }) {
      getNavMessage({ userId: rootState.user.userId }).then(res => {
        //当头部消息没有数据时清空红点消息
        if (res.data.length === 0) {
          commit('SET_DOT_MSG', { reminderMode: 0, data: { unreadNum: 0 } })
        }
        commit('SET_HEAD_MSG', res.data)
      }).catch(() => {
        commit('SET_DOT_MSG', { reminderMode: 0, data: { unreadNum: 0 } })
        commit('SET_HEAD_MSG', [])
      })
    }
  }
}

export default webSocket
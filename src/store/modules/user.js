import { login, logout, getInfo, refreshToken, smsLogin,getIsCryptoApi } from '@/api/login'
import { getToken, setToken, setExpiresIn, removeToken } from '@/utils/auth'
import defAva from '@/assets/logo/logo.png'

const user = {
  state: {
    token: getToken(),
    userInfo: null,
    name: '',
    nickname: '',
    avatar: '',
    roles: [],
    permissions: [],
    userId: '',
    uuid: '',
    isCrypto: false,
  },

  mutations: {
    SET_TOKEN: (state, token) => {
      state.token = token
    },
    SET_EXPIRES_IN: (state, time) => {
      state.expires_in = time
    },
    SET_NAME: (state, name) => {
      state.name = name
    },
    SET_NICKNAME: (state, nickname) => {
      state.nickname = nickname
    },
     SET_ISCRYPTO: (state, isCrypto) => {
      state.isCrypto = isCrypto
    },
    SET_USERID: (state, userId) => {
      state.userId = userId
    },
    SET_AVATAR: (state, avatar) => {
      state.avatar = avatar
    },
    SET_ROLES: (state, roles) => {
      state.roles = roles
    },
    SET_PERMISSIONS: (state, permissions) => {
      state.permissions = permissions
    },
    SET_UUID: (state, uuid) => {
      state.uuid = uuid
    },
    SET_USERINFO: (state, userInfo) => {
      state.userInfo = userInfo
    },
  },

  actions: {
    // 登录
    Login({ commit }, userInfo) {
      const username = userInfo.username.trim()
      const uuid = userInfo.uuid
      commit('SET_UUID', uuid)

      return new Promise((resolve, reject) => {
        login({ ...userInfo, username }).then(res => {
          // res = {
          //   "code": 200,
          //   "msg": null,
          //   "data": {
          //     "access_token": "eyJhbGciOiJIUzUxMiJ9.eyJ1c2VyX2lkIjoxLCJ1c2VyX2tleSI6IjM1YTY2NTAzLTc3YTUtNGI2Zi1iOTNlLTEzYmMwMWI5ODkwZiIsInVzZXJuYW1lIjoiYWRtaW4ifQ.seWMyIIA7idrmlshlSD_-ryhI63BSFap7PqVqO4LdgystJbWhnHVDNFxtareHfEm-P-EUP2xTPA-bKwaVEXnIw",
          //     "expires_in": 1440
          //   }
          // }
          let data = res.data
          if (!data?.securityVerification && data?.access_token) {
            setToken(data.access_token)
            commit('SET_TOKEN', data.access_token)
            setExpiresIn(data.expires_in)
            commit('SET_EXPIRES_IN', data.expires_in)
          }
          resolve(data)
        }).catch(error => {
          reject(error)
        })
      })
    },
  // 获取是否加密
    async gitIsCrypto({ commit }) {
      if (getToken()) {
        return new Promise(async (resolve) => {
          const res = await getIsCryptoApi();
          commit('SET_USERID', res.data.userId);
          commit('SET_ISCRYPTO', res.data.isCrypto);
          resolve(res);
        })
      }
    },
    //验证码登录
    SmsLogin({ commit }, userInfo) {
      const uid = userInfo.uid
      const code = userInfo.smsCode
      return new Promise((resolve, reject) => {
        smsLogin({ code, uid }).then(res => {
          let data = res.data
          setToken(data.access_token)
          commit('SET_TOKEN', data.access_token)
          setExpiresIn(data.expires_in)
          commit('SET_EXPIRES_IN', data.expires_in)
          resolve(data)
        }).catch(error => {
          reject(error)
        })
      })
    },

    // 获取用户信息
    GetInfo({ commit, state }) {
      return new Promise((resolve, reject) => {
        getInfo().then(res => {
          const user = res.user
          const avatar = user.avatar == "" ? defAva : user.avatar;

          if (res.roles && res.roles.length > 0) { // 验证返回的roles是否是一个非空数组
            commit('SET_ROLES', res.roles)
            commit('SET_PERMISSIONS', res.permissions)
          } else {
            commit('SET_ROLES', ['ROLE_DEFAULT'])
          }
          commit('SET_NAME', user.userName)
          commit('SET_NICKNAME', user.nickName)
          commit('SET_USERID', user.userId)
          commit('SET_USERINFO', user)
          commit('SET_AVATAR', avatar)
          resolve(res)
        }).catch(error => {
          reject(error)
        })
      })
    },

    // 刷新token
    RefreshToken({ commit, state }) {
      return new Promise((resolve, reject) => {
        refreshToken(state.token).then(res => {
          setExpiresIn(res.data)
          commit('SET_EXPIRES_IN', res.data)
          resolve()
        }).catch(error => {
          reject(error)
        })
      })
    },

    // 退出系统
    LogOut({ commit, state }, loginForm) {
      return new Promise((resolve, reject) => {
        logout({ token: state.token, ...loginForm }).then(() => {
          commit('SET_TOKEN', '')
          commit('SET_ROLES', [])
          commit('SET_PERMISSIONS', [])
          removeToken()
          resolve()
        }).catch(error => {
          commit('SET_TOKEN', '')
          commit('SET_ROLES', [])
          commit('SET_PERMISSIONS', [])
          removeToken()
          resolve()
          //reject(error)
        })
      })
    },

    // 前端 登出
    FedLogOut({ commit }) {
      return new Promise(resolve => {
        commit('SET_TOKEN', '')
        removeToken()
        resolve()
      })
    }
  }
}

export default user

import { createStore } from 'vuex'
import app from './modules/app'
import user from './modules/user'
import tagsView from './modules/tagsView'
import permission from './modules/permission'
import settings from './modules/settings'
import webSocket from './modules/webSocket'
import addTeamDraft from './modules/addTeamDraft'
import getters from './getters'

const store = createStore({
  modules: {
    app,
    user,
    tagsView,
    permission,
    settings,
    webSocket,
    addTeamDraft
  },
  getters
});


export default store
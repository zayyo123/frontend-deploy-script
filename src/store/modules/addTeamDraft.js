const state = () => ({
  step0: null, // 机构资产（teaminfo）
  step1: null, // 合同信息
  step2: null, // 保证金信息
});

const mutations = {
  SET_STEP0(state, payload) {
    state.step0 = payload ? { ...payload } : null;
  },
  SET_STEP1(state, payload) {
    state.step1 = payload ? { ...payload } : null;
  },
  SET_STEP2(state, payload) {
    state.step2 = payload ? { ...payload } : null;
  },
  CLEAR_DRAFT(state) {
    state.step0 = null;
    state.step1 = null;
    state.step2 = null;
  },
};

export default {
  namespaced: true,
  state,
  mutations,
};


const state = {
  datas: [],
}

const mutations = {
  addDataSource: (state, data) => {
    state.datas.push(data)
  },
}

const actions = {
  setDataSource: ({ commit }, data) => commit("addDataSource", data),
}

const getters = {
  getDataSource: (state) => {
    return (path) => {
      state.datas.find((data) => data.path === path)
    }
  },

  getAllDataSource: (state) => state.datas,
}

export default {
  namespaced: true,
  state,
  mutations,
  actions,
  getters,
}

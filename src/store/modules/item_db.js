const state = {
  datas: [],
  cache_id: {},
  cache_aegis: {},
  cache_name: {},
}

const mutations = {
  addDataSource: (state, data) => {
    state.datas.push(data)
    data.data.forEach((item) => {
      let { Id, AegisName, Name, Slots, Type } = item
      state.cache_id[Id] = { Id, AegisName, Name, Slots, Type }
      state.cache_aegis[AegisName] = { Id, AegisName, Name, Slots, Type }
      state.cache_name[Name] = { Id, AegisName, Name, Slots, Type }
    })
  },
  updateCaches: (state, path) => {
    let dataSource = state.datas.find((dataSource) => dataSource.path === path)
    if (dataSource) {
      dataSource.data.forEach((item) => {
        let { Id, AegisName, Name, Slots, Type } = item
        state.cache_id[Id] = { Id, AegisName, Name, Slots, Type }
        state.cache_aegis[AegisName] = { Id, AegisName, Name, Slots, Type }
        state.cache_name[Name] = { Id, AegisName, Name, Slots, Type }
      })
    }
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
  getIdCaches: (state) => state.cache_id,
  getAegisNameCaches: (state) => state.cache_aegis,
  getNameCaches: (state) => state.cache_name,
  getAllDataSource: (state) => state.datas,
}

export default {
  namespaced: true,
  state,
  mutations,
  actions,
  getters,
}

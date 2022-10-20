import _ from "lodash"

const state = {
  datas: [],
  expandShow: {},
  caches: {},
}

const mutations = {
  addDataSource: (state, data) => {
    state.datas.push(data)
  },
  addExpandShowTableData: (state, data) => {
    let { AegisName, Value } = data
    state.expandShow[AegisName] = Value
  },
  addCache: (state, data) => {
    state.caches[data.path] = data
  },
}

const actions = {
  setDataSource: ({ commit }, data) => commit("addDataSource", data),
  setExpandShowTableData: ({ commit }, data) => {
    let { record, itemDataSources } = data
    let { datas, caches } = state
    let { AegisName } = record
    let combos = []
    for (let itemComboData of datas) {
      let ic = caches[itemComboData.path]
      if (!ic) continue
      let { cache } = ic
      if (cache.get(AegisName)) {
        for (let combo of itemComboData.data) {
          let { Combos } = combo
          let arr = _.filter(
            Combos,
            (o) => o.Combo && o.Combo.includes(AegisName)
          )
          if (arr.length > 0) {
            let obj = { Combos: arr }
            if (combo["Script"] !== undefined) {
              obj["Script"] = combo["Script"]
            }
            if (combo["Clear"] !== undefined) {
              obj["Clear"] = combo["Clear"]
            }
            obj["MainItem"] = AegisName
            obj["Items"] = {}
            for (let itc of arr) {
              let { Combo } = itc
              for (let itemData of itemDataSources) {
                if (itemData.data && Array.isArray(itemData.data)) {
                  let _its = _.filter(itemData.data, (o) =>
                    Combo.includes(o.AegisName)
                  )
                  for (let _it of _its) {
                    let { Id, Name, AegisName } = _it
                    if (Name && AegisName) {
                      obj["Items"][AegisName] = { Id, Name }
                    }
                  }
                }
              }
            }
            combos.unshift(obj)
          }
        }
      }
    }

    commit("addExpandShowTableData", { AegisName, Value: combos })
  },
}

const getters = {
  getDataSource: (state) => {
    return (path) => state.datas.find((data) => data.path === path)
  },
  getCaches: (state) => state.caches,
  getExpandShow: (state) => state.expandShow,

  getAllDataSource: (state) => state.datas,
}

export default {
  namespaced: true,
  state,
  mutations,
  actions,
  getters,
}

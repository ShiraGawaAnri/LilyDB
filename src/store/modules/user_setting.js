import { userDb, snippetDb } from "@/utils/db"
import { toRaw } from "vue"
import {
  bonusSnippets,
  funcSnippets,
  keywordsSnippets,
} from "@/components/localdata/snippets"

const state = {
  version: undefined,
  locale: "zh-CN",
  updater: {
    check_complete: true,
    status: "",
    type: 0,
    pre_version: undefined,
    lastest_version: undefined,
    after_update_hint: false,
  },
  download_progress: {
    total: 0,
    delta: 0,
    transferred: 0,
    percent: 100.0,
    bytesPerSecond: 0,
  },
  history: {
    list: [],
    template: [],
  },
  scriptEditor: {
    tab: 2,
    softTab: true,
    itemDB: {
      scriptFontSize: 16,
    },
    itemComboDB: {
      scriptFontSize: 22,
    },
    bonus: [],
    snippets: [],
    keywords: [],
  },
}

const mutations = {
  updateVersion: (state, version) => {
    state.version = version
  },
  updateLocale: async (state, locale) => {
    state.locale = locale
    userDb.lang.where("id").equals(0).modify({ value: locale })
  },
  updateUpdaterType: async (state, type) => {
    state.updater.type = type

    userDb.updater.where("id").equals(0).modify({ type })
  },
  updateUpdaterPreVersion: (state, version) => {
    state.updater.pre_version = version
  },
  updateUpdaterLVersion: (state, lastest_version) => {
    state.updater.lastest_version = lastest_version
  },
  updateDownloadProgress: (state, progress) => {
    state.download_progress = progress
  },
  updateStatus: (state, status) => {
    state.updater.status = status
  },
  updateScriptEditorTab: (state, tab) => {
    state.scriptEditor.tab = tab
    userDb.scriptEditor.where("id").equals(0).modify({ tab })
  },
  updateScriptEditorSoftTab: (state, softTab) => {
    state.scriptEditor.softTab = softTab

    userDb.scriptEditor.where("id").equals(0).modify({ softTab })
  },
  updateScriptItemDB: (state, { key, value }) => {
    state.scriptEditor.itemDB[key] = value
    updateScriptItemDB()
  },
  updateScriptItemComboDB: (state, { key, value }) => {
    state.scriptEditor.itemComboDB[key] = value
    updateScriptItemComboDB()
  },
  insertBonusSnippet: async (state, data) => {
    const { from } = data
    let ret = await snippetDb.bonus.add({
      meta: "meta",
      caption: "caption",
      value: "value",
      score: 1.0,
      from,
      enable: true,
    })
    let _inserted = await snippetDb.bonus.get(ret)
    if (_inserted) {
      state.scriptEditor.bonus?.unshift(_inserted)
    }
  },
  insertSnippet: async (state, data) => {
    const { from } = data
    let ret = await snippetDb.snippets.add({
      meta: "meta",
      caption: "caption",
      value: "value",
      score: 1.0,
      from,
      enable: true,
    })
    let _inserted = await snippetDb.snippets.get(ret)
    if (_inserted) {
      state.scriptEditor.snippets?.unshift(_inserted)
    }
  },
  updateBonusSnippet: (state, snippet) => {
    let target = state.scriptEditor.bonus.find((item) => item.id === snippet.id)
    if (target) {
      Object.assign(target, snippet)
      snippetDb.bonus.where("id").equals(snippet.id).modify(snippet)
    }
  },
  updateSnippet: (state, snippet) => {
    let target = state.scriptEditor.snippets.find(
      (item) => item.id === snippet.id
    )
    if (target) {
      Object.assign(target, snippet)
      snippetDb.snippets.where("id").equals(snippet.id).modify(snippet)
    }
  },
  updateKeywordsSnippet: (state, snippet) => {
    let target = state.scriptEditor.keywords.find(
      (item) => item.id === snippet.id
    )
    if (target) {
      Object.assign(target, snippet)
      snippetDb.keywords.where("id").equals(snippet.id).modify(snippet)
    }
  },
  delBonusSnippet: async (state, id) => {
    let ret = await snippetDb.bonus.where("id").equals(id).delete()
    if (ret === 1) {
      let index = state.scriptEditor.bonus.findIndex((item) => item.id === id)
      if (index > -1) {
        state.bonus.splice(index, 1)
      }
    }
  },
  delSnippet: async (state, id) => {
    let ret = await snippetDb.snippets.where("id").equals(id).delete()
    if (ret === 1) {
      let index = state.scriptEditor.snippets.findIndex(
        (item) => item.id === id
      )
      if (index > -1) {
        state.snippets.splice(index, 1)
      }
    }
  },
  delKeywordsSnippet: async (state, id) => {
    let ret = await snippetDb.keywords.where("id").equals(id).delete()
    if (ret === 1) {
      let index = state.scriptEditor.keywords.findIndex(
        (item) => item.id === id
      )
      if (index > -1) {
        state.keywords.splice(index, 1)
      }
    }
  },
  addHisotryLoadedFiles: (state, { category, path }) => {
    let recentHistory = state.history.list[0] || {
      item_db: [],
      item_combo_db: [],
    }
    if (recentHistory[category] === undefined) return
    let name = path.split("\\").pop()
    let history = {
      name: undefined,
      path: undefined,
      hash: undefined,
    }
    history.name = name
    history.path = path
    recentHistory[category].push(history)
    state.history.list[0] = recentHistory
  },
}

const actions = {
  // setVersion: ({ commit }, { version }) => {
  //   commit("updateVersion", version)
  // },
  setDownloadProgress: ({ commit }, process) => {
    commit("updateDownloadProgress", process)
  },
  initSetting: async ({ commit, state }) => {
    checkInited("lang", state)
    checkInited("updater", state)
    checkInited("scriptEditor", state)
    checkInitedSnippets(state)
    const langData = await userDb.lang.get(0)
    state.locale = langData?.value || state.locale
    const updaterData = await userDb.updater.get(0)
    state.updater.type = updaterData?.type || state.updater.type
    state.updater.pre_version =
      updaterData?.pre_version || state.updater.pre_version
    state.updater.after_update_hint =
      updaterData?.after_update_hint || state.updater.after_update_hint
    const scriptEditorData = await userDb.scriptEditor.get(0)
    state.scriptEditor.tab = scriptEditorData?.tab || state.scriptEditor.tab
    state.scriptEditor.softTab =
      scriptEditorData?.softTab || state.scriptEditor.softTab
    state.scriptEditor.itemDB =
      scriptEditorData?.itemDB || state.scriptEditor.itemDB
    state.scriptEditor.itemComboDB =
      scriptEditorData?.itemComboDB || state.scriptEditor.itemComboDB
    const bonusSnippetsData = await snippetDb.bonus.toCollection().toArray()
    state.scriptEditor.bonus = bonusSnippetsData || []
    const snippetsData = await snippetDb.snippets.toCollection().toArray()
    state.scriptEditor.snippets = snippetsData || []
    const keywordsSnippetsData = await snippetDb.keywords
      .toCollection()
      .toArray()
    state.scriptEditor.keywords = keywordsSnippetsData || []
  },
}

const getters = {
  getVersion: (state) => state.version,
  getLocale: (state) => state.locale,
  getUpdater: (state) => state.updater,
  getDownloadProgress: (state) => state.download_progress,
  getPreVersion: (state) => state.updater.pre_version,
  getLastestVersion: (state) => state.updater.lastest_version,
  getScriptEditor: (state) => state.scriptEditor,
  getHistoryList: (state) => state.history.list,
}

//checkInited并不会等待返回,因此应该在初始化阶段就check
const checkInited = async (key, state) => {
  let data = await userDb[key].get(0)
  if (!data) {
    await userDb[key].add({ id: 0 })
  }
}

const checkInitedSnippets = async (state) => {
  let data_1 = await snippetDb["bonus"].count()
  let data_2 = await snippetDb["snippets"].count()
  let data_3 = await snippetDb["keywords"].count()
  if (!data_1) {
    for (let index = 0; index < bonusSnippets.length; index++) {
      const element = bonusSnippets[index]
      await snippetDb["bonus"].add(element)
    }
    state.scriptEditor.bonus = bonusSnippets
  }
  if (!data_2) {
    for (let index = 0; index < funcSnippets.length; index++) {
      const element = funcSnippets[index]
      await snippetDb["snippets"].add(element)
    }
    state.scriptEditor.snippets = funcSnippets
  }
  if (!data_3) {
    for (let index = 0; index < keywordsSnippets.length; index++) {
      const element = keywordsSnippets[index]
      await snippetDb["keywords"].add(element)
    }
    state.scriptEditor.keywords = keywordsSnippets
  }
}

const updateScriptItemDB = () => {
  const { itemDB } = toRaw(state.scriptEditor)
  userDb.scriptEditor.where("id").equals(0).modify({ itemDB })
}

const updateScriptItemComboDB = () => {
  const { itemComboDB } = toRaw(state.scriptEditor)
  userDb.scriptEditor.where("id").equals(0).modify({ itemComboDB })
}

export default {
  namespaced: true,
  state,
  mutations,
  actions,
  getters,
}

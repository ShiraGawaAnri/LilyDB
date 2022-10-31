import { createStore } from "vuex"
import itemDB from "./modules/item_db"
import itemComboDB from "./modules/item_combo_db"
import userSetting from "./modules/user_setting"

// export default createStore({
//   state: {},
//   getters: {},
//   mutations: {},
//   actions: {},
//   modules: {},
// })

export default createStore({
  modules: { itemDB, itemComboDB, userSetting },
})

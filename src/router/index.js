import {
  createRouter,
  createWebHistory,
  createWebHashHistory,
} from "vue-router"
import ItemDBServer from "../views/ItemDBServerView.vue"
import ItemComboDBView from "../views/ItemComboDBView.vue"
import SettingPageView from "../views/SettingPageView.vue"

const routes = [
  {
    path: "/",
    name: "home",
    redirect: "/server",
  },
  {
    path: "/server",
    name: "itemdb_server",
    redirect: "/server/item_db",
    children: [
      {
        path: "item_db",
        name: "item_db",
        component: ItemDBServer,
        meta: {
          keepAlive: true,
        },
      },
      {
        path: "item_combo_db",
        name: "item_combo_db",
        component: ItemComboDBView,
        meta: {
          keepAlive: true,
        },
      },
    ],
  },
  {
    path: "/client",
    name: "itemdb_client",
    children: [
      {
        path: "iteminfo",
        name: "iteminfo",
        component: () => import("@/views/ItemDBClientView"),
        meta: {
          keepAlive: true,
        },
      },
    ],
  },
  {
    path: "/settingpage",
    name: "settingpage",
    component: SettingPageView,
    meta: {
      keepAlive: true,
    },
  },
]

const router = createRouter({
  history: createWebHashHistory(process.env.BASE_URL),
  routes,
})

export default router

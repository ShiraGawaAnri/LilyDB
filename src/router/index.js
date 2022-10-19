import {
  createRouter,
  createWebHistory,
  createWebHashHistory,
} from "vue-router"
import ItemDBServer from "../views/ItemDBServerView.vue"

const routes = [
  {
    path: "/",
    name: "home",
    redirect: "/server",
  },
  {
    path: "/server",
    name: "itemdb_server",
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
        component: () => import("@/views/ItemComboDBView"),
      },
    ],
    redirect: "/server/item_db",
  },
  {
    path: "/client",
    name: "itemdb_client",
    children: [
      {
        path: "iteminfo",
        name: "iteminfo",
        component: () => import("@/views/ItemDBClientView"),
      },
    ],
  },
  {
    path: "/about",
    name: "about",
    // route level code-splitting
    // this generates a separate chunk (about.[hash].js) for this route
    // which is lazy-loaded when the route is visited.
    component: () =>
      import(/* webpackChunkName: "about" */ "../views/AboutView.vue"),
  },
  {
    path: "/fork",
    name: "/fork",
    children: [
      {
        path: "/fs",
        name: "fs",
        component: () => import("@/fork/fsView"),
      },
    ],
  },
]

const router = createRouter({
  history: createWebHashHistory(process.env.BASE_URL),
  routes,
})

export default router

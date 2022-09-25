import { createRouter, createWebHistory } from "vue-router"
import HomeView from "../views/HomeView.vue"
import ItemDBServer from "../views/ItemDBServerView.vue"
import ItemDBClient from "../views/ItemDBClientView.vue"

const routes = [
  {
    path: "/",
    name: "home",
    redirect: "/item_db_server",
    component: HomeView,
  },
  {
    path: "/item_db_server",
    name: "item_db_server",
    component: () => import("@/views/ItemDBServerView"),
    meta: {
      keepAlive: true,
    },
  },
  {
    path: "/item_db_client",
    name: "item_db_client",
    component: ItemDBClient,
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
  history: createWebHistory(process.env.BASE_URL),
  routes,
})

export default router

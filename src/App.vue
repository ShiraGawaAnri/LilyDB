<template>
  <a-layout id="sider-bar-layout">
    <a-layout-sider
      breakpoint="lg"
      collapsed-width="0"
      @collapse="onCollapse"
      @breakpoint="onBreakpoint"
    >
      <div class="logo" />
      <a-menu
        v-model:selectedKeys="selectedKeys"
        theme="dark"
        mode="inline"
        :inlineIndent="12"
        v-model:openKeys="openKeys"
      >
        <a-menu-item key="dashboard">
          <span class="nav-text">Dashboard</span>
        </a-menu-item>
        <a-sub-menu key="itemdb-service">
          <template #icon>
            <more-outlined />
          </template>
          <template #title>物品数据相关</template>
          <a-sub-menu key="itemdb-server-service">
            <template #icon>
              <more-outlined />
            </template>
            <template #title>服务端数据</template>
            <a-menu-item key="item_db">
              <container-two-tone two-tone-color="#52c41a" />
              <span class="nav-text">Item DB</span>
              <router-link to="/server/item_db" />
            </a-menu-item>
            <a-menu-item key="item_combo_db">
              <container-two-tone two-tone-color="#52c41a" />
              <span class="nav-text">Combo</span>
              <router-link to="/server/item_combo_db" />
            </a-menu-item>
          </a-sub-menu>

          <!-- <a-sub-menu key="itemdb-client-service">
            <template #icon>
              <more-outlined />
            </template>
            <template #title>客户端数据</template>
            <a-menu-item key="itemdb-client">
              <container-two-tone />
              <span class="nav-text">Iteminfo</span>
              <router-link to="/client/iteminfo" />
            </a-menu-item>
          </a-sub-menu> -->

          <!-- <a-menu-item v-show="logined" key="account-logout">
            <a-icon type="logout" />
            <span v-trans>注销登入</span>
          </a-menu-item> -->
        </a-sub-menu>
        <a-menu-item key="settingpage">
          <SettingOutlined />
          <span class="nav-text">设置</span>
          <router-link to="/settingpage" />
        </a-menu-item>
      </a-menu>
    </a-layout-sider>
    <a-layout>
      <!-- <a-layout-header :style="{ background: '#fff', padding: 0 }" /> -->
      <a-layout-content :style="{ margin: '8px 0', background: '#141414' }">
        <div
          class="main-container"
          :style="{
            background: '#141414',
            height: 'auto',
          }"
        >
          <router-view v-slot="{ Component }">
            <keep-alive>
              <component
                :is="Component"
                :key="$route.name"
                v-if="$route.meta.keepAlive"
              />
            </keep-alive>
            <component
              :is="Component"
              :key="$route.name"
              v-if="!$route.meta.keepAlive"
            />
          </router-view>
        </div>
      </a-layout-content>
      <!-- <a-layout-footer style="text-align: center">
        Ant Design ©2018 Created by Ant UED
      </a-layout-footer> -->
      <AutoUpdate />
      <DataInit />
    </a-layout>
  </a-layout>
</template>
<script>
import {
  UserOutlined,
  VideoCameraOutlined,
  UploadOutlined,
  MailOutlined,
  MoreOutlined,
  ContainerTwoTone,
  SettingOutlined,
} from "@ant-design/icons-vue"
import { defineComponent, ref } from "vue"
import AutoUpdate from "@/components/AutoUpdate.vue"
import DataInit from "@/components/DataInit.vue"

export default defineComponent({
  components: {
    UserOutlined,
    VideoCameraOutlined,
    UploadOutlined,
    MailOutlined,
    MoreOutlined,
    ContainerTwoTone,
    SettingOutlined,
    AutoUpdate,
    DataInit,
  },

  setup() {
    const onCollapse = (collapsed, type) => {
      //console.log(collapsed, type)
    }

    const onBreakpoint = (broken) => {
      //console.log(broken)
    }

    //

    return {
      selectedKeys: ref(["itemdb-service", "itemdb-server-service", "item_db"]),
      openKeys: ref(["itemdb-service", "itemdb-server-service", "item_db"]),
      onCollapse,
      onBreakpoint,
    }
  },
})
</script>
<style>
html {
  background: #001529;
}
#app {
  height: 100%;
}
#sider-bar-layout {
  height: inherit;
}
#sider-bar-layout .logo {
  height: 32px;
  background: rgba(255, 255, 255, 0.2);
  margin: 16px;
}
.ant-row-rtl #sider-bar-layout .logo {
  float: right;
  margin: 16px 0 16px 24px;
}

.site-layout-sub-header-background {
  background: #141414;
}

.site-layout-background {
  background: #141414;
}

[data-theme="dark"] .site-layout-sub-header-background {
  /* background: #141414; */
  background: #141414;
}
</style>

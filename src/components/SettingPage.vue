<template>
  <a-layout>
    <a-layout-header style="padding-left: 0px; padding-right: 0px">
      <a-page-header style="background: #fff; width: 100%" :title="'Settings'"
    /></a-layout-header>
    <a-layout>
      <a-layout-sider style="background: #fff">
        <a-anchor
          id="settings"
          :target-offset="targetOffset"
          :wrapperStyle="{ padding: '20px 20px' }"
          @click="handleClick"
        >
          <a-anchor-link
            v-for="anchorInfo of anchorList"
            :key="anchorInfo.href"
            :href="`#${anchorInfo.href}`"
            :title="anchorInfo.title"
          /> </a-anchor
      ></a-layout-sider>
      <a-layout-content
        style="
          background: #fff;
          border-left: 1px solid rgb(235, 237, 240);
          border-right: 1px solid rgb(235, 237, 240);
        "
      >
        <div
          v-for="anchorInfo of anchorList"
          :key="anchorInfo.href"
          style="padding: 4px 100px"
        >
          <a-page-header
            style="
              border-top: 1px solid rgb(235, 237, 240);
              border-bottom: 1px solid rgb(235, 237, 240);
            "
            :title="anchorInfo.title"
          />
          <!-- <a-divider style="height: 2px; background-color: #7cb305" /> -->
          <Suspense>
            <component
              :is="anchorInfo.component"
              v-bind="{ db: anchorInfo.db }"
              style="margin-top: 16px"
            />
          </Suspense>
        </div>
      </a-layout-content>
    </a-layout>
  </a-layout>
</template>

<script>
import { defineComponent, onMounted, ref } from "vue"
import UpdatePage from "@/components/settingpage/UpdatePage.vue"
import LanguagePage from "@/components/settingpage/LanguagePage.vue"
import ScriptEditorPage from "@/components/settingpage/ScriptEditorPage.vue"
import HistoryPage from "@/components/settingpage/HistoryPage.vue"
import { userDb, snippetDb } from "@/utils/db"

function spawnRoutes(anchorList, parentNode = undefined) {
  anchorList.forEach((anchor) => {
    anchor.routes = []
    if (parentNode === undefined) {
      anchor.routes.push({ path: anchor.href, breadcrumbName: anchor.title })
    } else {
      parentNode.forEach((p) => {
        anchor.routes.push({ path: p.href, breadcrumbName: p.title })
      })
    }
    if (Array.isArray(anchor.children) && anchor.children.length) {
      parentNode = parentNode || []
      parentNode.push(anchor)
      spawnRoutes(anchor, parentNode)
    }
  })
}

const anchorList = [
  {
    href: "language",
    title: "Language",
    children: [],
    component: LanguagePage,
    i18n: {},
    db: userDb,
  },
  {
    href: "update",
    title: "Update",
    children: [],
    component: UpdatePage,
    i18n: {},
    db: userDb,
  },
  {
    href: "scripteditor",
    title: "Script Editor",
    children: [],
    component: ScriptEditorPage,
    i18n: {},
    db: snippetDb,
  },
  {
    href: "history",
    title: "History",
    children: [],
    component: HistoryPage,
    i18n: {},
    db: userDb,
  },
]

spawnRoutes(anchorList)

export default defineComponent({
  components: {},
  setup() {
    const targetOffset = ref(undefined)
    onMounted(() => {
      targetOffset.value = window.innerHeight / 2
    })
    const handleClick = (e, link) => {
      e.preventDefault()
      console.log(link)
    }
    return {
      anchorList,
      targetOffset,
      handleClick,
    }
  },
})
</script>

<style lang="scss">
.setting-form-item {
  max-width: 500px;
  .short {
    max-width: 300px;
  }
  .min-short {
    max-width: 250px;
  }
}
</style>

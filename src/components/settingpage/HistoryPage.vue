<template>
  <div id="history">
    <a-tabs
      v-model:activeKey="activeKey"
      :tab-position="'left'"
      :style="{ height: '200px' }"
      @tabScroll="callback"
    >
      <a-tab-pane
        v-for="(tab, index) in tabs"
        :key="index"
        :tab="`${tab.name}`"
      >
        {{ "(待更新)" }}
      </a-tab-pane>
    </a-tabs>
  </div>
</template>
<script>
import { defineComponent, reactive, ref } from "vue"

export default defineComponent({
  setup() {
    const callback = (val) => {
      console.log(val)
    }
    const tabs = reactive([
      { val: "default", name: "当前加载", list: [] },
      { val: "存档1", name: "存档1", list: [] },
    ])

    const activeKey = ref(0)
    return { activeKey, callback, tabs }
  },
})
</script>

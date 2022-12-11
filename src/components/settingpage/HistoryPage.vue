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
        {{ `JSON : ${JSON.stringify(tab.list)}` }}
      </a-tab-pane>
    </a-tabs>
  </div>
</template>
<script>
import { defineComponent, reactive, ref, computed } from "vue"
import { useStoreGetters } from "@/hooks/storeState"

export default defineComponent({
  setup() {
    const callback = (val) => {
      console.log(val)
    }
    const { getHistoryList } = useStoreGetters("userSetting", [
      "getHistoryList",
    ])
    const tabs = reactive([
      {
        val: "default",
        name: "当前加载",
        list: computed(() => {
          return getHistoryList.value[0] || {}
        }),
      },
      //{ val: "存档1", name: "存档1", list: [] },
    ])

    const activeKey = ref(0)
    return { activeKey, callback, tabs }
  },
})
</script>

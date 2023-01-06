<template>
  <a-modal
    ref="tagModalRef"
    v-model:visible="tagModalVisible"
    :wrap-style="{ overflow: 'hidden' }"
    @ok="handleTagRefOk"
    :afterClose="tagModalRefAfterClose"
    style="min-width: 600px"
  >
  </a-modal>
</template>

<script>
import { ref, reactive, toRaw, computed, toRefs, watch } from "vue"
import { useStoreActions, useStoreGetters } from "@/hooks/storeState"

let update_infos = []

export default {
  setup() {
    const { initSetting } = useStoreActions("userSetting", ["initSetting"])
    const { getVersion, getPreVersion } = useStoreGetters("userSetting", [
      "getPreVersion",
    ])
    initSetting()
    const version = computed(() => getVersion.value)
    const preVersion = computed(() => getPreVersion.value)
    // watch(version, (value) => {
    //   if (version.value !== preVersion.value && version.value !== undefined) {
    //   }
    // })
    const tagModalVisible = ref(false)
    const handleTagRefOk = () => {}
    const tagModalRefAfterClose = () => {}

    return { tagModalVisible, handleTagRefOk, tagModalRefAfterClose }
  },
}
</script>

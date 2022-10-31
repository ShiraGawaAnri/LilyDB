<template></template>

<script>
import { ref, reactive, toRaw, computed, toRefs, watch } from "vue"
import { useStoreActions } from "@/hooks/storeState"

export default {
  setup() {
    const { initSetting } = useStoreActions("userSetting", ["initSetting"])
    initSetting()
    return {}
  },
}
</script>

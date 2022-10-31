<template>
  <div id="language">
    <a-form
      :model="formState"
      :label-col="{ span: 6 }"
      :wrapper-col="{ span: 14 }"
      style="width: 720px"
    >
      <a-form-item label="Language" name="language" :wrapper-col="{ span: 6 }">
        <a-select
          v-model:value="formState.language"
          :options="languageOptions"
        ></a-select>
      </a-form-item>
    </a-form>
  </div>
</template>
<script>
import { defineComponent, reactive, toRaw, ref, watch, computed } from "vue"
import { useStoreGetters, useStoreMutations } from "@/hooks/storeState"

const languageOptions = [
  { value: "zh-CN", label: "简体中文(默认)" },
  { value: "zh-TW", label: "繁体中文(待更新)", disabled: false },
]

export default defineComponent({
  setup(props, context) {
    const { getLocale } = useStoreGetters("userSetting", ["getLocale"])
    const { updateLocale } = useStoreMutations("userSetting", ["updateLocale"])
    const formState = reactive({
      language: computed({
        get() {
          return getLocale.value ?? languageOptions[0].value
        },
        set(value) {
          updateLocale(value)
        },
      }),
    })
    return {
      languageOptions,
      formState,
    }
  },
})
</script>

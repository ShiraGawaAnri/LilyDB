<template>
  <div id="update">
    <a-form
      :model="formState"
      :label-col="{ span: 6 }"
      :wrapper-col="{ span: 14 }"
      style="width: 720px"
    >
      <a-form-item label="当前版本" name="version">
        <a-tag color="purple">{{
          `${formState.version}` + `${isLastestVersion ? "(Lastest)" : ""}`
        }}</a-tag>
      </a-form-item>
      <a-form-item
        label="最新版本"
        name="lastestVersion"
        v-if="formState.lastestVersion === undefined || isNeedDownload"
      >
        <a-tag color="orange">{{
          `${formState.lastestVersion || "检测中"}`
        }}</a-tag>
      </a-form-item>
      <a-form-item label="更新方式" name="type" :wrapper-col="{ span: 12 }">
        <a-select
          v-model:value="formState.type"
          :options="typeOptions"
          @select="changeUpdateType"
        ></a-select>
      </a-form-item>
      <a-form-item label="状态" name="status">
        <a-tag :color="formState._status === 'error' ? 'red' : 'green'">{{
          `${formState.status}`
        }}</a-tag>
      </a-form-item>
      <a-form-item label="下载进度" name="percent">
        <a-tag color="cyan" v-if="!isNeedDownload">{{ `无更新消息` }}</a-tag>
        <div v-else-if="isNeedDownload">
          <a-progress
            :stroke-color="{
              from: '#108ee9',
              to: '#87d068',
            }"
            :percent="downloadStatus.percent"
            :status="downloadStatus.status"
          />
          <a-space direction="vertical">
            <span>{{ `下载速度: ${downloadStatus.speed} KB/S` }}</span>
            <span>{{ `剩余时间: ${downloadStatus.needTime}秒` }}</span>
            <span>{{
              `目标容量: ${downloadStatus.transferred} / ${downloadStatus.total} MB`
            }}</span></a-space
          >
        </div>
      </a-form-item>
      <a-form-item :wrapper-col="{ span: 14, offset: 4 }">
        <a-button
          style="margin-left: 55px"
          @click="onForceCheckUpdate"
          :loading="checkLoading"
          >手动检查</a-button
        >
      </a-form-item>
    </a-form>
  </div>
</template>
<script>
import { computed, defineComponent, reactive, ref, toRaw } from "vue"
import { useStoreMutations, useStoreGetters } from "@/hooks/storeState"
const { ipcRenderer } = window

const typeOptions = [
  {
    value: 0,
    label: "自动-关闭程序后更新",
  },
  {
    value: 1,
    label: "自动-下载完成后立刻询问(待更新)",
    disabled: true,
  },
  {
    value: 2,
    label: "手动-点击检查更新(待更新)",
    disabled: true,
  },
]

export default defineComponent({
  props: {
    db: Object,
  },
  async setup(props, context) {
    const db = toRaw(props.db)
    const { updateUpdaterType } = useStoreMutations("userSetting", [
      "updateUpdaterType",
    ])
    const { getVersion, getUpdater, getLastestVersion, getDownloadProgress } =
      useStoreGetters("userSetting", [
        "getVersion",
        "getUpdater",
        "getLastestVersion",
        "getDownloadProgress",
      ])
    const updaterData = await db.updater.get(0)
    const formState = reactive({
      version: computed(() => {
        return getVersion.value
      }),
      //type: toRaw(getUpdater.value.type),
      type: updaterData?.type ?? typeOptions[0].value,
      _status: computed(() => getUpdater.value.status),
      status: computed(() => {
        switch (getUpdater.value.status) {
          case "":
          case "version":
          case "checking-for-update":
            return "正在连接"
          case "update-available":
            return "准备下载"
          case "download-progress":
            return "下载中"
          case "update-not-available":
            return "无可用更新"
          case "update-downloaded":
            return "更新已就位"
          case "error":
            return "连接失败"
          default:
            console.log(`未定义值:${getUpdater.value.status}`)
            return "UNK"
        }
      }),
      lastestVersion: computed(() => {
        return getLastestVersion.value
      }),
    })
    const changeUpdateType = (value, option) => {
      updateUpdaterType(value)
    }
    const isNeedDownload = computed(() => {
      return (
        formState.version !== formState.lastestVersion &&
        formState.lastestVersion !== undefined
      )
    })
    const isLastestVersion = computed(() => {
      return (
        formState.version === formState.lastestVersion &&
        formState.lastestVersion !== undefined
      )
    })
    const downloadStatus = ref({
      total: computed(() =>
        (getDownloadProgress.value.total / 1000 / 1000).toFixed(2)
      ),
      speed: computed(() =>
        (getDownloadProgress.value.bytesPerSecond / 1000).toFixed(2)
      ),
      transferred: computed(() =>
        (getDownloadProgress.value.transferred / 1000 / 1000).toFixed(2)
      ),
      needTime: computed(() => {
        return getDownloadProgress.value.bytesPerSecond > 0
          ? Math.max(
              (
                (getDownloadProgress.value.total -
                  getDownloadProgress.value.transferred) /
                getDownloadProgress.value.bytesPerSecond
              ).toFixed(1),
              0
            )
          : 0
      }),
      status: computed(() => {
        if (
          getDownloadProgress.value.percent > 0 &&
          getDownloadProgress.value.percent < 100
        ) {
          return "active"
        } else if (getDownloadProgress.value.percent === 0) {
          return "normal"
        } else if (getDownloadProgress.value.percent >= 100) {
          return "success"
        } else return "error"
      }),
      percent: computed(() => {
        return Math.min(100.0, getDownloadProgress.value.percent.toFixed(2))
      }),
    })
    const checkLoading = ref(false)
    const onForceCheckUpdate = () => {
      checkLoading.value = true
      ipcRenderer.send("force-check-update")
      setTimeout(() => {
        checkLoading.value = false
      }, 30000)
    }
    return {
      formState,
      typeOptions,
      changeUpdateType,
      isNeedDownload,
      isLastestVersion,
      downloadStatus,
      checkLoading,
      onForceCheckUpdate,
    }
  },
})
</script>

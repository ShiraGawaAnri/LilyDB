<template></template>

<script>
import { ref, reactive, toRaw, computed, toRefs, watch } from "vue"
import { useStoreMutations, useStoreActions } from "@/hooks/storeState"
import { notification } from "ant-design-vue"
const { ipcRenderer } = window

export default {
  name: "AutoUpdate",
  setup() {
    const { updateStatus, updateVersion, updateUpdaterLVersion } =
      useStoreMutations("userSetting", [
        "updateStatus",
        "updateVersion",
        "updateUpdaterLVersion",
      ])
    const { updateDownloadProgress } = useStoreMutations("userSetting", [
      "updateDownloadProgress",
    ])
    ipcRenderer.on("message", (event, args) => {
      const { cmd, data } = args
      switch (cmd) {
        case "version":
          updateVersion(data.version)
          break
        case "update-not-available":
          updateUpdaterLVersion(data.info.version)
          break
        case "update-available":
          notification["success"]({
            key: "update",
            message: "已检测到更新",
            description: `新版${data.info.version} 正在下载中...`,
            placement: "topLeft",
          })
          updateUpdaterLVersion(data.info.version)
          break
        case "download-progress":
          updateDownloadProgress(data.progress)
          break
        case "update-downloaded":
          notification["success"]({
            key: "update",
            message: "更新包已下载完毕",
            description: `将在您关闭程序后进行安装`,
            placement: "topLeft",
          })
          break
      }
      updateStatus(cmd)
      console.log(`CMD:${cmd},data:${JSON.stringify(data)}`)
    })
  },
}
</script>

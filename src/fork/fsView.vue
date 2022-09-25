<script>
import { watchEffect, defineComponent } from "vue"
const fs = window["fs"]
const ipcRenderer = window["ipcRenderer"]

export default defineComponent({
  setup() {
    watchEffect(() => {
      ipcRenderer.on("begain-task", (event, arg) => {
        // 根据tag判断任务类型
        if (arg.tag === "xxx") {
          console.log(arg.dataSource)
          try {
            let buffer = fs.readFileSync(arg.dataSource)
            ipcRenderer.send("change-task-status", {
              status: 2,
              result: { buffer },
            })
          } catch (error) {
            ipcRenderer.send("change-task-status", { error })
          }

          //如果任务处理完成，则发送完成通知
          ipcRenderer.send("task-complete", true)
        }
      })

      ipcRenderer.send("window-load-success", true)
      return () => {
        ipcRenderer.removeAllListeners()
      }
    }, [])
  },
})
</script>

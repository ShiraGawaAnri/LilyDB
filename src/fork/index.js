const remote = window["remote"]
import { watchEffect, ref } from "vue"

const win = ref()

watchEffect(() => {
  return () => {
    closeArchiveRenderer()
  }
}, [])

//创建隐藏window
function createNewWindow(taskName, callback) {
  win.value.current = new remote.BrowserWindow({
    width: 500,
    height: 500,
    show: false,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false,
      enableRemoteModule: true,
    },
  })
  win.value.callback = callback
  let url = ""
  switch (taskName) {
    case "fs":
      url = "/fork/fs"
      break
  }

  if (process.env.NODE_ENV === "development")
    win.value.current.loadFile(url) // 调试时的加载方式
  else win.value.current.loadURL(url)
}

//ipc通信监听
function listenIpcRenderer(tag, dataSource) {
  remote.ipcMain.on("window-load-success", (event, arg) => {
    console.log(arg)
    if (arg) {
      event.reply("begin-task", {
        //tag标记任务类型
        tag,
        //传给任务进程的数据
        dataSource,
      })
    }
  })

  remote.ipcMain.on("change-task-status", (event, arg) => {
    console.log(arg)
    if (arg.error) {
      console.log(arg.error)
      return
    }
    if (arg.status === 2) {
      //状态处理
      if (win.value.callback) {
        win.value.callback(arg.result)
      }
    }
  })

  remote.ipcMain.on("task-complete", (event, arg) => {
    //任务完成
    //关闭进程，移除监听，可根据需要放在合适的地方
    closeArchiveRenderer()
  })
}

//要在合适的时机把进程关闭，并移除监听
function closeArchiveRenderer() {
  if (win.value.current) {
    win.value.current.close()
    win.value.current = null
  }
  remote.ipcMain.removeAllListeners()
}

export function begin({ tag, taskName, dataSource, callback }) {
  listenIpcRenderer(tag, dataSource)
  createNewWindow(taskName, callback)
}

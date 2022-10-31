import { app, dialog } from "electron"
import { autoUpdater } from "electron-updater"
import { ipcMain } from "electron"
import log from "electron-log"

log.transports.file.level = "debug"
autoUpdater.logger = log
let mainWindow = null
let updating = false
function updateHandler(window) {
  mainWindow = window
  //log.info("client version", app.getVersion())
  sendUpdateMessage({ cmd: "version", data: { version: app.getVersion() } })
  //检查到更新时是否自动下载
  autoUpdater.autoDownload = false
  autoUpdater.autoRunAppAfterInstall = true

  autoUpdater.on("error", (error) => {
    sendUpdateMessage({
      cmd: "error",
      data: {
        error: error == null ? "unknown" : (error.stack || error).toString(),
      },
    })
    // dialog.showErrorBox(
    //   "Error: ",
    //   error == null ? "unknown" : (error.stack || error).toString()
    // )
  })

  //监听开始检测更新事件
  autoUpdater.on("checking-for-update", () => {
    log.info("Checking for update")
    sendUpdateMessage({
      cmd: "checking-for-update",
    })
  })

  //监听发现可用更新事件
  autoUpdater.on("update-available", (info) => {
    log.info("Got a new client version, will auto download it", info)
    sendUpdateMessage({
      cmd: "update-available",
      data: { info },
    })
    autoUpdater.downloadUpdate()
  })

  autoUpdater.on("update-not-available", (info) => {
    log.info("Current version is up-to-date", info)
    sendUpdateMessage({
      cmd: "update-not-available",
      data: { info },
    })
  })

  autoUpdater.on("download-progress", function (progressObj) {
    updating = true
    log.debug("download progress", progressObj)
    sendUpdateMessage({
      cmd: "download-progress",
      data: { progress: progressObj },
    })
  })

  autoUpdater.on("update-downloaded", (info) => {
    updating = false
    log.info(info)
    sendUpdateMessage({
      cmd: "update-downloaded",
      data: { info },
    })
    // dialog
    //   .showMessageBox({
    //     type: "info",
    //     title: "软件升级",
    //     message: "发现新版本，是否立即升级？",
    //     buttons: ["是的", "稍后"],
    //   })
    //   .then((resp) => {
    //     if (resp.response === 0) {
    //       log.info("begin to install new version ...")
    //       autoUpdater.quitAndInstall(true, true)
    //     }
    //   })
  })

  autoUpdater.checkForUpdates()

  ipcMain.on("force-check-update", (event, args) => {
    if (updating) return
    autoUpdater.checkForUpdates()
  })
}
function sendUpdateMessage(args) {
  //log.info("args : ", args)
  if (!mainWindow || !mainWindow.webContents) return
  mainWindow.webContents.send("message", args)
}
//updateHandle()

export { updateHandler }

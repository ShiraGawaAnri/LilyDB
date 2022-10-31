import fsEx from "fs-extra"
import fs from "fs"
import path from "path"
import { clipboard, ipcRenderer } from "electron"

window.fs = fs
window.fsEx = fsEx
window.path = path
window.clipboard = clipboard
window.ipcRenderer = ipcRenderer

// //lowdb

// const __dirname = path.resolve(path.dirname("")) // 获取electron应用的用户目录

// //const APP = process.type === "renderer" ? remote.app : app // 根据process.type来分辨在哪种模式使用哪种模块

// const STORE_PATH = path.resolve(__dirname, "userData")
// // 判断路径是否存在，若不存在，就创建
// if (!fsEx.pathExistsSync(STORE_PATH)) {
//   fsEx.mkdirpSync(STORE_PATH)
// }

// const userDb = new Store({
//   cwd: STORE_PATH,
//   name: "user.dat",
//   fileExtension: "json",
// })

// const dataDb = new Store({
//   cwd: STORE_PATH,
//   name: "data.dat",
//   fileExtension: "json",
// })

// window.userDb = userDb
// window.dataDb = dataDb

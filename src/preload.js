window.remote = require("electron").remote
window.fs = require("fs")
window.path = require("path")
window.clipboard = require("electron").clipboard
window.ipcRenderer = require("electron").ipcRenderer

// window.addEventListener("DOMContentLoaded", () => {
//   const replaceText = (selector, text) => {
//     const element = document.getElementById(selector)
//     if (element) element.innerText = text
//   }

//   for (const dependency of ["chrome", "node", "electron"]) {
//     replaceText(`${dependency}-version`, process.versions[dependency])
//   }
// })

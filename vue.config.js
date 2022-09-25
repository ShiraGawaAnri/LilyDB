const { defineConfig } = require("@vue/cli-service")
module.exports = defineConfig({
  transpileDependencies: true,
  pluginOptions: {
    electronBuilder: {
      builderOptions: {
        appId: "org.studio.lily",
        productName: "lilydb",
        copyright: "Lily",
        directories: {
          output: "build",
        },
        extraResources: [
          {
            from: "./config/item_db_settings.json",
            to: "../config/item_db_settings.json",
          },
        ],
        win: {
          //icon: "build/favicon.ico", //图标路径
          target: [
            {
              target: "nsis",
              arch: ["x64"],
            },
          ],
        },
        nsis: {
          oneClick: false,
          perMachine: true,
          allowElevation: true,
          allowToChangeInstallationDirectory: true,
          createDesktopShortcut: true,
          shortcutName: "LilyDB RoDatabase Editor",
          installerIcon: "./build/favicon.ico",
          uninstallerIcon: "./build/favicon.ico",
        },
      },
      chainWebpackMainProcess: (config) => {
        config.output.filename((file) => {
          if (file.chunk.name === "index") {
            return "background.js"
          } else {
            return "[name].js"
          }
        })
      },
      preload: "src/preload.js",
    },
  },
})

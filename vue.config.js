const { defineConfig } = require("@vue/cli-service")
module.exports = defineConfig({
  transpileDependencies: true,
  pluginOptions: {
    electronBuilder: {
      builderOptions: {
        appId: "org.studio.lily",
        productName: "LilyDB RoDatabase Editor",
        copyright: "Lily",
        compression: "maximum",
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
        publish: [
          {
            provider: "s3",
            bucket: "lilydb",
            endpoint: "http://47.243.30.59:9000",
            channel: "latest",
            path: "/artifact/latest/${os}",
          },
          {
            provider: "s3",
            bucket: "lilydb",
            endpoint: "http://47.243.30.59:9000",
            channel: "latest",
            path: "/artifact/${version}/${os}",
          },
          {
            provider: "generic",
            url: "http://127.0.0.1:9000",
          },
        ],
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
      chainWebpack: (config) => {
        config.plugin("html").tap((args) => {
          args[0].title = "LilyDB RoDatabase Editor"
          return args
        })
      },
      preload: "src/preload.js",
    },
  },
  // configureWebpack: {
  //   resolve: {
  //     fallback: {
  //       fs: false,
  //       process: require.resolve("node-process"),
  //       path: require.resolve("path-browserify"),
  //       stream: require.resolve("stream-browserify"),
  //       constants: require.resolve("constants-browserify"),
  //       os: require.resolve("os-browserify/browser"),
  //     },
  //   },
  // },
})

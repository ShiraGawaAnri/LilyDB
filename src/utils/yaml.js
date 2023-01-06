import { computed } from "vue"
import { useStore } from "vuex"
import { message } from "ant-design-vue"
import YAML from "yaml"
import iconv from "iconv-lite"
import _ from "lodash"
import chardet from "chardet"

const path = window["path"]
const fs = window["fs"]
const __dirname = path.resolve(path.dirname(""))

export function readYamlSync(path, encoding = "GBK") {
  try {
    let buffer = fs.readFileSync(path)
    if (encoding === "AUTO") {
      encoding = chardet.detect(buffer)
    }
    switch (encoding) {
      case "GB18030":
      case "GBK":
        buffer = iconv.decode(buffer, "GBK")
        break
      case "Big5":
        buffer = iconv.decode(buffer, "Big5")
        break
      default:
      case "UTF-8":
        break
    }
    let data = YAML.parse(buffer.toString())
    return { data, encoding }
  } catch (error) {
    message.error(`读取文件时失败${path},错误:${error}`, 15)
  }
}

export function saveYamlSync(path, object, encoding = "GBK") {
  let yamlString = YAML.stringify(object, {
    defaultStringType: "PLAIN",
    blockQuote: "literal",
  })
  fs.writeFileSync(path, iconv.encode(yamlString, encoding))
}

export function parseDbYaml(internal_path, map) {
  const { data, encoding } = readYamlSync(internal_path)
  const { Body, Footer } = data
  let Imports = []
  if (Footer != undefined) {
    Imports = Footer.Imports
  }
  let addToMap = (internal_path, targetBody) => {
    let size = targetBody.length
    for (var i = 0; i < size; i++) {
      const { Id } = targetBody[i]
      if (map.get(Id) != undefined) {
        map.delete(Id)
      }
      map.set(Id, targetBody[i])
    }
  }
  if (Array.isArray(Body)) {
    addToMap(internal_path, Body)
  }
  let arr = Array.from(Imports, (item) => item.Path)
  arr.forEach((internal_path) => {
    parseDbYaml(path.resolve(__dirname, internal_path), map)
  })
}

export function parseItemDbYaml(
  store,
  moduleName,
  prefix,
  internal_path,
  newAdd,
  encoding = "GBK"
) {
  const { data } = readYamlSync(internal_path, encoding)
  const { Header, Body, Footer } = data
  let dataSource = computed(
    () => store.getters[`${moduleName}/getAllDataSource`]
  ).value
  let Imports = []
  if (Footer != undefined) {
    Imports = Footer.Imports
  }
  let item_db_info = {
    path: "",
    encoding,
    name: "",
    header: Header,
    footer: Footer,
    data: new Map(),
  }
  let index = _.findIndex(dataSource, { path: internal_path })
  let name = internal_path.split("\\").pop()
  if (index > -1) {
    item_db_info = dataSource[index]
    item_db_info.data = []
  }
  if (Array.isArray(Body)) {
    item_db_info.path = internal_path
    item_db_info.name = name ? name.split(".")[0] : "ERROR!"
    item_db_info.data = [...Body]
    if (index === -1) {
      store.commit(`${moduleName}/addDataSource`, item_db_info)
      store.commit(`userSetting/addHisotryLoadedFiles`, {
        category: "item_db",
        path: internal_path,
      })
    } else {
      store.commit(`${moduleName}/updateCaches`, internal_path)
    }
    newAdd.push({ path: internal_path, name: name, count: Body.length })
  }

  let arr = Array.from(Imports, (item) => item.Path)
  arr.forEach((new_path) => {
    let s_arr = prefix.split("/")
    let new_prefix = ""
    let sn_arr = new_path.split("/")
    let st_arr = []
    for (let i = 0; i < s_arr.length; i++) {
      if (s_arr[i] != sn_arr[0]) {
        st_arr.push(s_arr[i])
        continue
      }
      break
    }
    new_prefix = st_arr.join("/")
    parseItemDbYaml(
      store,
      moduleName,
      new_prefix,
      path.resolve(new_prefix, new_path),
      newAdd,
      encoding
    )
  })
}

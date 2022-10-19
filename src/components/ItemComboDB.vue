<template>
  <a-layout style="max-width: 1720px">
    <a-layout-header class="tools" style="min-width: 1420px">
      <a-form
        name="basic"
        class="item-load"
        :label-col="{ span: 8 }"
        :wrapper-col="{ span: 16 }"
        style="margin-top: 8px; width: 320px"
      >
        <a-form-item label="加载选择" :class="['item-form']">
          <a-space :size="[4, 6]">
            <a-upload
              accept=".yml"
              v-model:file-list="fileList"
              :before-upload="loadItemCombo"
              :showUploadList="false"
              action=""
            >
              <a-button :loading="spinning">
                <upload-outlined></upload-outlined>
                加载Item Combo
              </a-button>
            </a-upload>
          </a-space>
        </a-form-item>
        <a-form-item label="编码" :class="['item-form']">
          <a-select
            v-model:value="fileEncoding"
            :options="fileEncodingOptions"
          ></a-select>
        </a-form-item>
      </a-form>
    </a-layout-header>
  </a-layout>
</template>
<script>
import {
  SettingOutlined,
  UploadOutlined,
  PlusOutlined,
  PlusSquareTwoTone,
  CheckOutlined,
  CloseOutlined,
  BarsOutlined,
  SearchOutlined,
  PlusCircleTwoTone,
  DownOutlined,
} from "@ant-design/icons-vue"
import {
  defineComponent,
  ref,
  reactive,
  toRaw,
  watch,
  watchEffect,
  computed,
  nextTick,
  unref,
} from "vue"
import { message, Upload, Table, notification } from "ant-design-vue"
import { getFileType } from "@/utils"
import { readYamlSync, saveYamlSync, parseItemDbYaml } from "@/utils/yaml"
import { useDraggable } from "@vueuse/core"
import _ from "lodash"
import pingyin from "js-pinyin"
const path = window["path"]
const fs = window["fs"]
const __dirname = path.resolve(path.dirname(""))
pingyin.setOptions({ checkPolyphone: false, charCase: 1 })

export default defineComponent({
  components: {
    SettingOutlined,
    UploadOutlined,
    PlusOutlined,
    PlusSquareTwoTone,
    CheckOutlined,
    CloseOutlined,
    BarsOutlined,
    SearchOutlined,
    PlusCircleTwoTone,
    DownOutlined,
  },
  setup() {
    const fileEncoding = ref("AUTO")
    const fileEncodingOptions = [
      { value: "AUTO", label: "自动检测(默认-慢)" },
      { value: "GBK", label: "GBK(推荐-快)" },
      { value: "UTF-8", label: "UTF-8" },
      { value: "Big5", label: "Big5" },
    ]
    const spinning = ref(false)
    const spinningTip = ref("正在加载中,请稍等...")
    const tableLoading = ref({
      delay: 500,
      spinning: false,
      tip: "数据交叉过多,处理中...",
    })
    const fileList = ref([])
    const itemComboDatas = reactive([])
    const loadDb = (file, CheckHeader, StoreData) => {
      return new Promise((resolve, reject) => {
        const isYML = getFileType(file.name).toLowerCase() == "yml"
        if (!isYML) {
          message.error(`${file.name} 只能读取 yml 文件`)
        }
        spinning.value = true
        spinningTip.value = "正在加载中,请稍等..."
        setTimeout(() => {
          const data = readYamlSync(file.path, toRaw(fileEncoding.value))
          if (!data) {
            message.error(`${file.name} 数据缺失`)
            reject()
            return
          }
          const { Header, Footer } = data

          if (!data.Header || (!data.Body && !Footer)) {
            message.error(`${file.name} 数据缺失`)
            reject()
            return
          }
          if (Header.Type !== CheckHeader) {
            message.error(`${file.name} Header中Type不是${CheckHeader}`)
            reject()
            return
          }
          let prefix = file.path.replace(file.name, "").replaceAll("\\", "/")
          try {
            let newAdd = []
            parseItemDbYaml(
              prefix,
              file.path,
              StoreData,
              newAdd,
              toRaw(fileEncoding.value)
            )
            resolve(newAdd)
          } catch (error) {
            message.error(
              `加载文件Prefix:${prefix},Path:${file.path}时,遇到预期外的错误${error},请上报给作者`,
              30
            )
            reject(false)
          }
        }, 100)
      })
    }
    const loadItemCombo = async (file) => {
      try {
        const newAdd = await loadDb(file, "COMBO_DB", itemComboDatas)
        if (Array.isArray(newAdd) && newAdd.length > 0) {
          let sum = newAdd.reduce((prev, next) => {
            return (prev && prev.count ? prev.count : 0) + next.count
          }, 0)
          message.success(
            `成功加载${newAdd[0].name}等${newAdd.length}个文件共[ ${sum} ]个套装`
          )
          //   newAdd.forEach((each) => {
          //     let { path, name } = each
          //     let target = itemComboDatas.find((ic) => ic.path === path)
          //     if (!target) return false
          //     let cache = new Map()
          //     ItemComboCache[path] = { path, name, cache }
          //     for (let combo of target.data) {
          //       let { Combos } = combo
          //       let flow = _.flow([(item) => _.map(item, "Combo"), _.flatten])
          //       let aegisNames = flow(Combos)
          //       aegisNames.forEach((AegisName) => {
          //         let val = cache.has(AegisName) ? cache.get(AegisName) : 0
          //         cache.set(AegisName, ++val)
          //       })
          //     }
          //   })
        }
      } catch (reject) {
        console.log(reject)
      } finally {
        spinning.value = false
      }
      return false
    }

    return {
      fileEncoding,
      fileEncodingOptions,
      spinning,
      spinningTip,
      tableLoading,
      fileList,
      loadItemCombo,
    }
  },
})
</script>
<style lang="scss">
.item-form > .ant-form-item-label {
  & > label {
    color: #fff;
  }
}
</style>

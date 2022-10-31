<template>
  <a-layout style="max-width: 1720px">
    <a-layout-header
      class="tools"
      style="min-width: 1420px; height: fit-content"
    >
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
    <a-layout style="background: #001529">
      <a-layout-content>
        <a-row type="flex">
          <a-col :flex="3">
            <a-spin
              :tip="'正在加载中,请稍等...'"
              :spinning="spinning"
              size="large"
              wrapperClassName="combo-spin"
            >
              <div
                style="margin-top: 8px; margin-left: 8px"
                v-show="itemComboDatas.length"
              >
                <a-row justify="start">
                  <a-col :span="2">
                    <a-button
                      class="editable-add-btn"
                      type="primary"
                      style="margin-bottom: 8px"
                      @click="handleAddCombo"
                      >新增套装</a-button
                    >
                  </a-col>
                  <a-col :span="2">
                    <a-button @click="reloadCache">更新搜索选项</a-button>
                  </a-col>
                </a-row>
              </div>
              <a-table
                :columns="columns"
                :filterSearch="true"
                :filters="[]"
                :dataSource="comboData"
                :pagination="{
                  responsive: true,
                  hideOnSinglePage: true,
                  position: ['topRight'],
                  showQuickJumper: comboData && comboData.length >= 1000,
                }"
                style="width: 1000px; background: rgb(255, 255, 255, 0.85)"
              >
                <template #headerCell="{ column }">
                  <template v-if="column.dataIndex === 'Combo'">
                    <span style="color: #1890ff">{{ column.title }}</span>
                  </template>
                </template>
                <template #bodyCell="{ column, text, record }">
                  <template v-if="column.dataIndex === 'Script'">
                    <span
                      v-html="text ? text.replaceAll('\n', '<br />') : text"
                    >
                    </span>
                  </template>
                  <a
                    v-else-if="
                      searchText && searchedColumn === column.dataIndex
                    "
                    @click="handleEditCombo(record)"
                  >
                    <template
                      v-for="(fragment, i) in comboItemText(record)
                        .toString()
                        .replaceAll('\n', '<br/>')
                        .split(
                          new RegExp(
                            `(?<=${searchText})|(?=${searchText})`,
                            'i'
                          )
                        )"
                    >
                      <mark
                        v-if="
                          fragment.toLowerCase() === searchText.toLowerCase()
                        "
                        :key="i"
                        class="highlight"
                        v-html="fragment"
                      >
                      </mark>
                      <span v-else :key="fragment" v-html="fragment"></span>
                    </template>
                  </a>
                  <a
                    v-else-if="column.dataIndex === 'Combo'"
                    @click="handleEditCombo(record)"
                    v-html="comboItemText(record).replaceAll('\n', '<br/>')"
                  >
                  </a>
                </template>
                <template
                  #customFilterDropdown="{
                    setSelectedKeys,
                    selectedKeys,
                    confirm,
                    clearFilters,
                    column,
                  }"
                >
                  <div style="padding: 8px">
                    <a-auto-complete
                      ref="searchInput"
                      :placeholder="`${
                        idFilters.length ? 'Id /' : ''
                      } @AegisName ${nameFilters.length ? '/ #Name' : ''}`"
                      v-model:value="searchText"
                      style="width: 244px; margin-bottom: 8px; display: block"
                      :options="inputOptions"
                      :filterOption="filterOption"
                      @change="
                        (e) => {
                          setSelectedKeys(e.value ? [e.value] : [])
                        }
                      "
                      @pressEnter="
                        handleSearch(selectedKeys, confirm, column.dataIndex)
                      "
                      @search="onInputSearch"
                      @select="onInputSelect"
                    />
                    <a-button
                      type="primary"
                      size="small"
                      style="width: 90px; margin-right: 8px"
                      @click="
                        handleSearch(selectedKeys, confirm, column.dataIndex)
                      "
                    >
                      <template #icon><SearchOutlined /></template>
                      搜索
                    </a-button>
                    <a-button
                      size="small"
                      style="width: 90px"
                      @click="handleReset(clearFilters)"
                    >
                      重置
                    </a-button>
                    <br />
                    <span
                      >以<span style="color: red">'@'</span>开头自动补全
                      <span style="color: #1890ff">'AegisName'</span
                      >(默认)</span
                    >
                    <br />
                    <span v-if="nameFilters.length"
                      >以<span style="color: red">'#'</span>开头自动补全
                      <span style="color: #1890ff">'Name'</span></span
                    >
                  </div>
                </template>
                <template #customFilterIcon="{ filtered }">
                  <search-outlined
                    :style="{ color: filtered ? '#108ee9' : undefined }"
                  />
                </template>
              </a-table>
            </a-spin>
          </a-col>
          <a-col :flex="2"> </a-col>
        </a-row>
        <!-- <a-row type="flex">
          <a-col :flex="2">
            
          </a-col>
        </a-row> -->
      </a-layout-content>
    </a-layout>
  </a-layout>
  <a-modal
    ref="modalRef"
    title="Combo Edit Modal"
    v-model:visible="modalVisible"
    :wrapStyle="{ overflow: 'hidden' }"
    :afterClose="modalRefAfterClose"
    style="width: 75%"
  >
    <a-transfer
      v-model:target-keys="tranferDetails.targetKeys"
      class="tree-transfer"
      :dataSource="editModalContent"
      :render="(item) => item.title"
      :operations="['移除', '加入']"
      :showSelect-all="false"
      :showSearch="true"
      @change="handleChangeComboItem"
      @search="handleSearchComboItem"
    >
      <template
        #children="{
          direction,
          selectedKeys,
          filteredItems,
          onItemSelectAll,
          onItemSelect,
        }"
      >
        <a-tree
          v-if="direction === 'left'"
          block-node
          checkable
          check-strictly
          default-expand-all
          :checked-keys="[...selectedKeys, ...tranferDetails.targetKeys]"
          :tree-data="filteredItems"
          :show-line="true"
          @check="
            (_, props) => {
              onComboChecked(
                props,
                [...selectedKeys, ...tranferDetails.targetKeys],
                onItemSelect
              )
            }
          "
          @select="
            (_, props) => {
              onComboChecked(
                props,
                [...selectedKeys, ...tranferDetails.targetKeys],
                onItemSelect
              )
            }
          "
        />
        <a-table
          v-else-if="direction === 'right'"
          :rowSelection="
            getRowSelection({
              disabled: false,
              selectedKeys,
              onItemSelectAll,
              onItemSelect,
            })
          "
          :columns="rightColumns"
          :dataSource="transferDataSource"
          size="small"
          :row-key="(record) => record.key"
          :custom-row="
            ({ key, disabled: itemDisabled }) => ({
              onClick: () => {
                if (itemDisabled) return
                onItemSelect(key, !selectedKeys.includes(key))
              },
            })
          "
        />
      </template>
      <template #footer="{ direction }">
        <template v-if="direction === 'left'">
          <a-button
            size="small"
            style="float: left; margin: 5px"
            @click="appendComboIntoCombos"
            :loading="confirmSaveOrUpdateLoading"
          >
            追加套装
          </a-button>
          <a-button
            size="small"
            style="margin: 5px"
            @click="resetCombo"
            :loading="confirmSaveOrUpdateLoading"
          >
            重置修改
          </a-button>
          <a-button
            type="primary"
            size="small"
            style="float: right; margin: 5px"
            @click="openEditor"
          >
            效果编辑
          </a-button>
        </template>
      </template>
    </a-transfer>
    <template #footer>
      <a-button
        key="submit"
        type="primary"
        @click="handleComboSaveOrUpdate"
        :loading="confirmSaveOrUpdateLoading"
        >更新套装数据</a-button
      >
    </template>
  </a-modal>
  <a-modal
    title="Combo Extra Info Editor"
    v-model:visible="modalEditorVisible"
    style="width: 75%; height: 600px"
    @ok="() => (modalEditorVisible = false)"
    @cancel="onEditorCancel"
    :closable="false"
  >
    <a-form
      :model="editModalExtraInfo"
      :label-col="{
        style: {
          width: '100px',
        },
      }"
      :wrapper-col="{
        style: {
          width: '100px',
        },
      }"
      style="min-width: 720px"
    >
      <a-form-item label="Script">
        <!-- <a-mentions
          v-model:value="editModalExtraInfo.Script"
          placeholder="Combo Comon Script"
          :options="bonusOptions"
          :filterOption="acFilterOption"
          :rows="mentionRows"
          :prefix="['bonus']"
        >
        </a-mentions> -->
        <ScriptEditor
          ref="scriptEditorRef"
          :content="editModalExtraInfo.Script"
          :placeholder="'Combo Comon Script'"
          :style="'width: 95%; height:600px;'"
          @change="onScriptChange"
        />
        <!-- <a-textarea
          v-model:value="editModalExtraInfo.Script"
          placeholder="Combo Comon Script"
          class="custom"
          style="min-height: 200px"
          @keypress="handleAutoCompleteKeyPress"
          @keydown.tab.prevent="
            () =>
              (editModalExtraInfo.Script = editModalExtraInfo.Script
                ? `${editModalExtraInfo.Script}\t`
                : '\t')
          "
          :autoSize="{ minRows: 5 }"
          showCount
        /> -->
        <!-- <a-auto-complete
          v-model:value="editModalExtraInfo.Script"
          :options="bonusOptions"
          :filterOption="acFilterOption"
          style="width: 80%"
          @search="handleAutoCompleteSearch"
          @select="onAutoCompleteSelect"
        >
        </a-auto-complete> -->
      </a-form-item>
      <a-form-item label="Clear">
        <a-switch v-model:checked="editModalExtraInfo.Clear">
          <template #checkedChildren><CheckOutlined /></template>
          <template #unCheckedChildren><CloseOutlined /></template>
        </a-switch>
      </a-form-item>
    </a-form>
  </a-modal>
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
  computed,
  toRefs,
  watch,
} from "vue"
import { useStore } from "vuex"
import { message, Mentions } from "ant-design-vue"
import _ from "lodash"
import pingyin from "js-pinyin"
import { getFileType } from "@/utils"
import { readYamlSync, saveYamlSync, parseItemDbYaml } from "@/utils/yaml"
import { useFileEncoding, useBonusOptions } from "@/hooks/index"
import ScriptEditor from "@/components/editor/ScriptEditorSimple.vue"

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
    ScriptEditor,
  },
  setup() {
    const store = useStore()
    const { state, getters } = store
    const { fileEncodingOptions } = useFileEncoding()
    const fileEncoding = ref("AUTO")
    const spinning = ref(false)
    const spinningTip = ref("正在加载中,请稍等...")
    const loadDb = (file, validateHeader, moduleName) => {
      return new Promise((resolve, reject) => {
        const isYML = getFileType(file.name).toLowerCase() == "yml"
        if (!isYML) {
          message.error(`${file.name} 只能读取 yml 文件`)
        }
        spinning.value = true
        spinningTip.value = "正在加载中,请稍等..."
        setTimeout(() => {
          const { data, encoding } = readYamlSync(
            file.path,
            toRaw(fileEncoding.value)
          )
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
          if (Header.Type !== validateHeader) {
            message.error(`${file.name} Header中Type不是${validateHeader}`)
            reject()
            return
          }
          let prefix = file.path.replace(file.name, "").replaceAll("\\", "/")
          try {
            let newAdd = []
            parseItemDbYaml(
              store,
              moduleName,
              prefix,
              file.path,
              newAdd,
              encoding
            )
            resolve(newAdd)
          } catch (error) {
            message.error(
              `加载文件Prefix:${prefix},Path:${file.path}时,遇到预期外的错误${error},请上报给作者`,
              30
            )
            reject(false)
          }
        }, 0)
      })
    }
    const loadItemCombo = async (file) => {
      try {
        const newAdd = await loadDb(file, "COMBO_DB", "itemComboDB")
        if (Array.isArray(newAdd) && newAdd.length > 0) {
          let sum = newAdd.reduce((prev, next) => {
            return (prev && prev.count ? prev.count : 0) + next.count
          }, 0)
          message.success(
            `成功加载${newAdd[0].name}等${newAdd.length}个文件共[ ${sum} ]个套装`
          )
          newAdd.forEach((each) => {
            let { path, name } = each
            let target = itemComboDatas.value.find((ic) => ic.path === path)
            if (!target) return false
            let cache = new Map()
            for (let combo of target.data) {
              let { Combos } = combo
              let flow = _.flow([(item) => _.map(item, "Combo"), _.flatten])
              let aegisNames = flow(Combos)
              aegisNames.forEach((AegisName) => {
                let val = cache.has(AegisName) ? cache.get(AegisName) : 0
                cache.set(AegisName, ++val)
              })
            }
            store.commit("itemComboDB/addCache", { path, name, cache })
          })
        }
      } catch (reject) {
        console.log(reject)
      } finally {
        spinning.value = false
      }
      return false
    }
    const aegisNameCaches = computed(
      () => store.getters["itemDB/getAegisNameCaches"]
    )
    const itemComboDatas = computed(
      () => getters["itemComboDB/getAllDataSource"]
    )
    const comboData = computed(() => {
      let _c = itemComboDatas.value.find(
        (c) => c.path === getters["itemComboDB/getComboPath"]
      )
      return _c ? _c.data : []
    })
    const columns = [
      {
        title: "Combo Items",
        width: 360,
        fixed: true,
        resizable: false,
        dataIndex: "Combo",
        customFilterDropdown: true,
        sorter: (prev, next) => 1,
        sortDirections: ["descend"],
        customRender: ({ text, record, index, column }) => {
          return comboItemText(record)
        },
        onFilter: (value, record) => {
          let result = record.Combos.find((_com) =>
            _com.Combo.find(
              (aegis) => aegis.toLowerCase() === value.toLowerCase()
            )
          )
          return result !== undefined
        },
        onFilterDropdownVisibleChange: (visible) => {
          if (visible) {
            setTimeout(() => {
              searchInput.value.focus()
            }, 100)
          }
        },
      },
      {
        title: "Script",
        fixed: true,
        resizable: false,
        dataIndex: "Script",
      },
    ]
    const nameFilters = reactive([])
    const idFilters = reactive([])
    const aegisFilters = reactive([])
    const reloadCache = () => {
      let fs = []
      idFilters.splice(0)
      nameFilters.splice(0)
      aegisFilters.splice(0)
      for (let combo of comboData.value) {
        let { Combos } = combo
        let flow = _.flow([(item) => _.map(item, "Combo"), _.flatten])
        let aegisNames = flow(Combos)
        fs = _.concat(fs, aegisNames)
      }
      let _filters = _.uniq(fs).map((aegis) => {
        return { label: aegis, value: aegis }
      })

      _filters.forEach((f) => {
        let aegis = f.value
        let item = aegisNameCaches.value[aegis]
        if (item) {
          let _text = ["Armor", "Weapon", "ShadowGear"].includes(item.Type)
            ? `${item.Name}[${item.Slots || 0}]`
            : `${item.Name}`
          idFilters.push({
            text: `${item.Id} (${_text})`,
            value: aegis,
            label: `${item.Id} (${_text})`,
            id: item.Id,
          })
          nameFilters.push({
            text: `${_text === "" ? aegis : `${_text} (${aegis})`}`,
            value: aegis,
            label: `${_text === "" ? aegis : `${_text} (${aegis})`}`,
            id: item.Id,
          })
          aegisFilters.push({
            text: `${_text === "" ? aegis : `${_text} (${aegis})`}`,
            value: aegis,
            label: `${_text === "" ? aegis : `${_text} (${aegis})`}`,
            id: item.Id,
          })
        } else {
          aegisFilters.push({ value: aegis, text: aegis })
        }
      })
    }
    watch([comboData], () => {
      reloadCache()
    })
    const tableState = reactive({
      searchText: "",
      searchedColumn: "",
    })

    const comboItemText = (record) => {
      let { Combos } = record
      if (Array.isArray(Combos) && Combos.length > 0) {
        return Combos.reduce((prev, next) => {
          return (
            prev +
            (next.Combo
              ? `-[${next.Combo.filter(
                  (AegisName) => AegisName !== record.MainItem
                )
                  .map((AegisName) => {
                    let text = AegisName
                    let item = aegisNameCaches.value[AegisName]
                    if (item) {
                      text = ["Armor", "Weapon", "ShadowGear"].includes(
                        item.Type
                      )
                        ? `${item.Name}[${item.Slots || 0}]`
                        : `${item.Name}`
                    }
                    return text
                  })
                  .join(" , ")}] \n`
              : "")
          )
        }, "")
      }
      return "All Deleted Or Error"
    }

    const searchInput = ref()
    const prefixs = ["@", "#"]
    const dyOptions = ref({
      "@": aegisFilters,
      "#": nameFilters,
    })
    const inputOptions = ref([])
    const filterOption = (input, option) => {
      if (input === "") return
      let _n_val = Number(input)
      if (Number.isNaN(_n_val)) {
        let _searchInput = input
        let _prefix = input[0]
        let index = prefixs.findIndex((p) => p === _prefix)
        if (index === -1) {
          return (
            option.value.toLowerCase().indexOf(_searchInput.toLowerCase()) >=
              0 ||
            option.text.toLowerCase().indexOf(_searchInput.toLowerCase()) >= 0
          )
        } else {
          _searchInput = input.substr(1, input.length - 1)
          switch (_prefix) {
            case "@":
              return (
                option.value
                  .toLowerCase()
                  .indexOf(_searchInput.toLowerCase()) >= 0
              )
            case "#":
              return (
                option.text.toLowerCase().indexOf(_searchInput.toLowerCase()) >=
                0
              )
          }
        }
      } else {
        return option.id ? option.id.toString().indexOf(input) === 0 : false
      }
    }
    const onInputSearch = (searchText) => {
      searchText += ""
      let _n_val = Number(searchText)
      if (Number.isNaN(_n_val) || searchText === "") {
        let _prefix = searchText[0]
        let index = prefixs.findIndex((p) => p === _prefix)
        index = index === -1 ? 0 : index
        let prefix = prefixs[index]
        inputOptions.value = dyOptions.value[prefix]
      } else {
        inputOptions.value = idFilters
      }
    }
    const onInputSelect = (value) => {
      tableState.searchText = value
    }
    const handleSearch = (selectedKeys, confirm, dataIndex) => {
      selectedKeys[0] = tableState.searchText
      confirm()
      tableState.searchedColumn = dataIndex
    }

    const handleReset = (clearFilters) => {
      clearFilters({
        confirm: true,
      })
      tableState.searchText = ""
    }

    //编辑框
    const comboEditState = reactive({
      modalRef: undefined,
      modalVisible: false,
      modalEditorVisible: false,
      modalType: "edit",
      editModalContent: [],
      editModalExtraInfo: { Script: undefined },
      editoModalCountIndex: 0,
      editoModalComboIndex: 0,
      source: undefined,
      tranferDetails: {
        targetKeys: [],
        seletedComboKeys: [],
      },
    })
    const mentionRows = computed(() => {
      let row = 5
      if (
        comboEditState.editModalExtraInfo &&
        comboEditState.editModalExtraInfo.Script
      ) {
        let line = comboEditState.editModalExtraInfo.Script.match(/\n/g)
        row = Math.max(row, !line ? 0 : line.length + 3)
      }
      return row
    })

    const transferDataSource = computed(() => {
      let keys = Object.keys(aegisNameCaches.value)
      let searchText = searchComboItemText.value
        ? searchComboItemText.value.toLowerCase()
        : ""
      let searchTextIsNumber =
        Number(searchText) !== 0 && !Number.isNaN(Number(searchText))
      let result = keys
        .filter((key) => {
          let item = aegisNameCaches.value[key]
          let Id = "" + item.Id
          let Name = "" + item.Name
          let AegisName = "" + item.AegisName
          //先检查物品类型
          //随后根据右侧搜索栏的内容
          //依次检查 Id ,Name, AegisName
          return (
            (item.Type
              ? ["Armor", "Weapon", "Card", "ShadowGear"].includes(
                  item.Type.toString()
                )
              : false) &&
            (searchTextIsNumber
              ? Id.indexOf(searchText) === 0
              : searchText === "" ||
                Name.toLowerCase().indexOf(searchText) > -1 ||
                AegisName.toLowerCase().indexOf(searchText) > -1)
          )
        })
        .map((key) => {
          let item = aegisNameCaches.value[key]
          let title = ["Armor", "Weapon", "ShadowGear"].includes(item.Type)
            ? `${item.Name}[${item.Slots || 0}]`
            : `${item.Name}`
          return {
            id: item.Id,
            key: item.AegisName,
            name: item.Name,
            title: title,
            description: `Id: ${item.Id} Type:${item.Type}`,
          }
        })
      return result
    })
    const rightColumns = [
      {
        dataIndex: "title",
        title: "Name",
      },
      {
        dataIndex: "key",
        title: "AegisName",
      },
      {
        dataIndex: "id",
        title: "Id",
      },
    ]
    const getRowSelection = ({
      disabled,
      selectedKeys,
      onItemSelectAll,
      onItemSelect,
    }) => {
      return {
        getCheckboxProps: (item) => ({
          disabled: disabled || item.disabled,
        }),

        onSelectAll(selected, selectedRows) {
          const treeSelectedKeys = selectedRows
            .filter((item) => !item.disabled)
            .map(({ key }) => key)
          onItemSelectAll(treeSelectedKeys, selected)
        },

        onSelect({ key }, selected) {
          onItemSelect(key, selected)
        },

        selectedRowKeys: selectedKeys,
      }
    }
    const filterOption2 = (input, option) => {
      if (input === "" || input === undefined) return true
      input = input.toString().toLowerCase()
      return option.children && option.children.length
        ? option.children.find((child) => {
            return (
              child.value.toString().indexOf(input) > -1 ||
              child.title.toString().indexOf(input) > -1
            )
          }) !== undefined
        : false
    }
    const searchComboItemText = ref("")

    const handleSearchComboItem = (dir, value) => {
      if (dir === "left") return
      searchComboItemText.value = value
    }
    const sourceComobo = ref()
    const handleAddCombo = () => {
      let combo = { Combos: [{ Combo: [] }], Script: "" }
      openCombo({ combo, source: undefined, type: "add" })
      sourceComobo.value = combo
    }
    const handleEditCombo = (combo) => {
      openCombo({ combo, source: combo, type: "edit" })
      sourceComobo.value = combo
    }
    //由于深度确定,所以可以不用循环
    //const handlerTreeData = (data)=>{
    //
    //}
    const openCombo = ({ combo, source, type }) => {
      let dataSource = []
      let count = 0
      let combo_index = 0
      if (Array.isArray(combo.Combos)) {
        dataSource = combo.Combos.map((_com) => {
          return {
            key: `Combo_${++combo_index}`,
            title: `套装 ${combo_index}`,
            value: "Combo",
            disableCheckbox: true,
            selectable: true,
            children: _com.Combo.map((AegisName) => {
              let item = aegisNameCaches.value[AegisName]
              let title = AegisName
              if (item) {
                title = ["Armor", "Weapon", "ShadowGear"].includes(item.Type)
                  ? `${item.Name}[${item.Slots || 0}]`
                  : `${item.Name}`
              }
              return {
                key: `${AegisName}_${++count}`,
                title: title,
                value: AegisName,
                selectable: false,
              }
            }),
          }
        })
      }
      comboEditState.modalType = type || comboEditState.modalType
      comboEditState.editModalContent = dataSource
      comboEditState.editoModalCountIndex = count
      comboEditState.editoModalComboIndex = combo_index
      comboEditState.tranferDetails.targetKeys.splice(0)
      comboEditState.source = source
      comboEditState.editModalExtraInfo = { Script: undefined }
      let keys = Object.keys(combo)
      for (let key of keys) {
        if (key === "Combos") continue
        comboEditState.editModalExtraInfo[key] = combo[key]
      }
      comboEditState.modalVisible = true
    }
    const isComboChecked = (selectedKeys, eventKey) => {
      return selectedKeys.indexOf(eventKey) !== -1
    }
    const onComboChecked = (e, checkedKeys, onItemSelect) => {
      const { eventKey, value } = e.node
      if (value === "Combo") {
        let index = comboEditState.tranferDetails.seletedComboKeys.findIndex(
          (_e) => _e === eventKey
        )
        if (index > -1) {
          comboEditState.tranferDetails.seletedComboKeys.splice(index, 1)
        } else {
          comboEditState.tranferDetails.seletedComboKeys.push(eventKey)
        }
      }
      onItemSelect(eventKey, !isComboChecked(checkedKeys, eventKey))
    }
    const handleChangeComboItem = (nextTargetKeys, direction, moveKeys) => {
      //console.log("targetKeys: ", nextTargetKeys)
      //console.log("direction: ", direction)
      //console.log("moveKeys: ", moveKeys)
      //console.log(
      //  "comboEditState.tranferDetails.targetKeys:",
      //  comboEditState.tranferDetails.targetKeys
      //)
      //console.log(
      //  "comboEditState.tranferDetails.seletedComboKeys:",
      //  comboEditState.tranferDetails.seletedComboKeys
      //)
      let list = comboEditState.editModalContent.map((o) => o.key)
      let real_keys = _.filter(moveKeys, (o) => !list.includes(o))
      switch (direction) {
        case "right":
          //从左到右,移除Combo里的Item
          comboEditState.editModalContent = comboEditState.editModalContent.map(
            (e) => {
              if (Array.isArray(e.children)) {
                e.children = e.children.filter(
                  (ch) => !real_keys.includes(ch.key)
                )
              }
              return e
            }
          )
          nextTargetKeys.splice(0)
          moveKeys.splice(0)
          comboEditState.tranferDetails.targetKeys.splice(0)
          comboEditState.tranferDetails.seletedComboKeys.splice(0)
          //移除后检查每个children,如果children为空,自动移除combo
          //略过一个
          {
            comboEditState.editModalContent =
              comboEditState.editModalContent.filter((e) => {
                return (
                  e.key === list[0] ||
                  (Array.isArray(e.children) && e.children.length > 0)
                )
              })
          }
          break
        case "left":
          //从右到左,加入Item到指定的Combo里
          //无Combo被选择时,默认第一个
          if (comboEditState.tranferDetails.seletedComboKeys.length === 0) {
            comboEditState.tranferDetails.seletedComboKeys.push(list[0])
          }
          comboEditState.editModalContent
            .filter((e) => {
              return comboEditState.tranferDetails.seletedComboKeys.includes(
                e.key
              )
            })
            .forEach((e) => {
              e.children = e.children || []
              let childs = moveKeys.map((AegisName) => {
                let item = aegisNameCaches.value[AegisName]
                let title = AegisName
                if (item) {
                  title = ["Armor", "Weapon", "ShadowGear"].includes(item.Type)
                    ? `${item.Name}[${item.Slots || 0}]`
                    : `${item.Name}`
                }
                return {
                  key: `${AegisName}_${++comboEditState.editoModalCountIndex}`,
                  title: title,
                  value: AegisName,
                  selectable: false,
                }
              })
              e.children.push(...childs)
            })
          break
      }
    }
    const appendComboIntoCombos = () => {
      comboEditState.editModalContent.push({
        key: `Combo_${++comboEditState.editoModalComboIndex}`,
        title: `套装 ${comboEditState.editoModalComboIndex}`,
        value: "Combo",
        disableCheckbox: true,
        selectable: true,
        children: [],
      })
    }
    const resetCombo = () => {
      openCombo({ combo: sourceComobo.value })
      scriptEditorRef.value.resetContent(
        comboEditState.editModalExtraInfo.Script
      )
    }
    const openEditor = () => {
      comboEditState.modalEditorVisible = true
    }
    const bonusOptions = useBonusOptions().bonusOptions.map((bonus) => {
      return { key: bonus, value: bonus, label: bonus }
    })
    const acFilterOption = (input, option) => {
      if (input === undefined || input === "") return false
      let last_b = input.lastIndexOf("b")
      let last_h = input.lastIndexOf(";")
      if (last_b === -1) return
      let text = input.substr(last_b, last_h === -1 ? input.length : last_h)
      if (!input.endsWith(text)) return false
      return option.value.toLowerCase().indexOf(text.toLowerCase()) === 0
    }
    const onAutoCompleteSelect = (value) => {
      //console.log("onSelect", value)
    }
    const handleAutoCompleteSearch = (value) => {
      //console.log("onSearch", value)
    }
    const scriptEditorRef = ref()
    const onScriptChange = (script) => {
      comboEditState.editModalExtraInfo.Script = script
    }
    const onEditorCancel = (e) => {
      for (let key of Object.keys(sourceComobo.value)) {
        if (key === "Combos") continue
        comboEditState.editModalExtraInfo[key] = sourceComobo.value[key]
      }
      scriptEditorRef.value.resetContent(
        comboEditState.editModalExtraInfo.Script
      )
    }
    const handleAutoCompleteKeyPress = (ev) => {
      //console.log("handleKeyPress", ev)
    }
    const handleAutoCompleteKeyDown = (ev) => {
      //console.log("handleKeyDown", ev)
    }
    const confirmSaveOrUpdateLoading = ref(false)
    const handleComboSaveOrUpdate = () => {
      if (!comboEditState.editModalContent) return
      let combos = comboEditState.editModalContent
        .filter((e) => Array.isArray(e.children) && e.children.length)
        .map((e) => {
          return {
            Combo: e.children.map((_com) => {
              return _com.value
            }),
          }
        })
      if (!comboEditState.source) {
        comboEditState.source = {}
        comboEditState.source.Combos = []
      }
      comboEditState.source.Combos.splice(0)
      comboEditState.source.Combos.push(...combos)
      for (let key of Object.keys(comboEditState.editModalExtraInfo)) {
        comboEditState.source[key] = comboEditState.editModalExtraInfo[key]
        if (
          comboEditState.source[key] === undefined ||
          comboEditState.source[key] === false
        ) {
          delete comboEditState.source[key]
        } else if (key === "Script") {
          if (!comboEditState.source["Script"].endsWith("\n")) {
            comboEditState.source["Script"] =
              comboEditState.source["Script"].concat("\n")
          }
        }
      }
      if (comboEditState.modalType === "add") {
        if (comboEditState.source.Combos.length === 0) {
          comboEditState.modalVisible = false
          return
        }
        comboData.value.push(comboEditState.source)
      }
      confirmSaveOrUpdateLoading.value = true
      setTimeout(() => {
        store
          .dispatch("itemComboDB/updateDataSource", {
            dataSource: comboData.value,
          })
          .then(() => {
            comboEditState.modalVisible = false
          })
          .finally(() => {
            confirmSaveOrUpdateLoading.value = false
          })
      })
    }

    const modalRefAfterClose = () => {
      //comboEditState.editModalContent = {}
    }

    const LOG = (data) => {
      console.log(data)
    }

    return {
      fileEncoding,
      fileEncodingOptions,
      spinning,
      spinningTip,
      loadItemCombo,
      itemComboDatas,
      columns,
      idFilters,
      nameFilters,
      reloadCache,
      comboItemText,
      comboData,
      searchInput,
      inputOptions,
      filterOption,
      onInputSearch,
      onInputSelect,
      ...toRefs(tableState),
      handleSearch,
      handleReset,
      LOG,
      ...toRefs(comboEditState),
      mentionRows,
      transferDataSource,
      rightColumns,
      getRowSelection,
      filterOption2,
      searchComboItemText,
      handleSearchComboItem,
      handleAddCombo,
      handleEditCombo,
      onComboChecked,
      handleChangeComboItem,
      appendComboIntoCombos,
      resetCombo,
      openEditor,
      bonusOptions,
      acFilterOption,
      onAutoCompleteSelect,
      handleAutoCompleteSearch,
      scriptEditorRef,
      onScriptChange,
      onEditorCancel,
      handleAutoCompleteKeyPress,
      handleAutoCompleteKeyDown,
      confirmSaveOrUpdateLoading,
      handleComboSaveOrUpdate,
      modalRefAfterClose,
    }
  },
})
</script>
<style scoped>
.highlight {
  background-color: rgb(255, 192, 105);
  padding: 0px;
}
.tree-transfer .ant-transfer-list:first-child {
  width: 50%;
  flex: none;
}
</style>

<style lang="scss">
.item-form > .ant-form-item-label {
  & > label {
    color: #fff;
  }
}
</style>

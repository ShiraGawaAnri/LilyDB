<template>
  <a-table
    :rowSelection="type === 'search' ? searchRowSelection : null"
    :columns="columns"
    :data-source="datas"
    :scroll="{ x: 200, y: 700 }"
    :pagination="{
      responsive: true,
      hideOnSinglePage: true,
      showQuickJumper: datas && datas.length >= 2000,
    }"
    :customRow="customRow"
    :rowKey="rowKey"
    :rowExpandable="(record) => itemComboRowExpandable(record)"
    :loading="tableLoading"
  >
    <template #bodyCell="{ column, text, record }">
      <template v-if="column.key === 'operation'">
        <a
          v-if="column.func === 'edit'"
          @click="$emit('onJoinViewTab', record)"
          >{{ !text || column.text }}</a
        >
        <a
          v-else-if="column.func === 'refer'"
          @click="$emit('onAddRefer', record)"
          >{{ !text || column.text }}</a
        >
      </template>
    </template>
    <template #expandedRowRender="{ record, index, indent, expanded }">
      <a-table
        :columns="innerColumns"
        :data-source="getItemComboDataSource(record, index, indent, expanded)"
        :pagination="false"
      >
        <template #bodyCell="{ column, text }">
          <template v-if="column.dataIndex === 'Script'">
            <span v-html="text ? text.replaceAll('\n', '<br />') : text">
            </span>
          </template>
        </template>
      </a-table>
    </template>
  </a-table>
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
import { ref, toRefs, computed, unref } from "vue"
import { Table } from "ant-design-vue"
import _ from "lodash"

export default {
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
  props: {
    type: String,
    rowSelection: {
      type: Object,
      default() {
        return {}
      },
    },
    columns: Object,
    dataSource: Object,
    rowKey: String,
    innerColumns: Object,
    comboDataSource: Object,
    itemComboCache: Object,
  },
  emits: [
    "onJoinViewTab",
    "onAddRefer",
    "onReplaceView",
    "onSearchSelectChange",
  ],
  setup(props, context) {
    const { comboDataSource, itemComboCache, dataSource, rowSelection } =
      toRefs(props)
    const datas = dataSource.value
    const rowSelectionData = rowSelection.value
    const tableLoading = ref({
      delay: 500,
      spinning: false,
      tip: "数据交叉过多,处理中...",
    })

    const getItemComboDataSource = (item, index, indent, expanded) => {
      const combos = []
      if (Array.isArray(comboDataSource.value)) {
        for (let itemComboData of comboDataSource.value) {
          let ic = itemComboCache.value[itemComboData.path]
          if (!ic) continue
          let { cache } = ic
          let { AegisName } = item
          if (cache.get(AegisName)) {
            for (let combo of itemComboData.data) {
              let { Combos } = combo
              let arr = _.filter(
                Combos,
                (o) => o.Combo && o.Combo.includes(AegisName)
              )
              if (arr.length > 0) {
                let obj = { Combos: arr }
                if (combo["Script"] !== undefined) {
                  obj["Script"] = combo["Script"]
                }
                if (combo["Clear"] !== undefined) {
                  obj["Clear"] = combo["Clear"]
                }
                obj["MainItem"] = AegisName
                if (expanded) {
                  obj["Items"] = {}
                  for (let itc of arr) {
                    let { Combo } = itc
                    for (let itemData of dataSource) {
                      if (itemData.data && Array.isArray(itemData.data)) {
                        let _its = _.filter(itemData.data, (o) =>
                          Combo.includes(o.AegisName)
                        )
                        for (let _it of _its) {
                          let { Id, Name, AegisName } = _it
                          if (Name && AegisName) {
                            obj["Items"][AegisName] = { Id, Name }
                          }
                        }
                      }
                    }
                  }
                }
                combos.unshift(obj)
              }
            }
          }
        }
      }
      return combos
    }
    const itemComboRowExpandable = (item) => {
      if (!["Armor", "Weapon", "Card", "ShadowGear"].includes(item.Type)) {
        return false
      }
      const combos = getItemComboDataSource(item, 0, 0, false)
      return combos.length > 0
    }
    const customRow = (record) => {
      return {
        onClick: (event) => {
          if (event && event.srcElement.nodeName === "A") return
          context.emit("onReplaceView", record)
        },
      }
    }
    const searchSelectedRowKeys = ref([])
    const searchRowSelection = computed(() => {
      return {
        selectedRowKeys: unref(searchSelectedRowKeys),
        onChange: onSearchSelectChange,
        hideDefaultSelections: true,
        selections: [
          Table.SELECTION_ALL,
          Table.SELECTION_INVERT,
          Table.SELECTION_NONE,
        ],
      }
    })
    const onSearchSelectChange = (changableRowKeys) => {
      searchSelectedRowKeys.value = changableRowKeys
      context.emit("onSearchSelectChange", changableRowKeys)
    }
    return {
      datas,
      rowSelectionData,
      tableLoading,
      customRow,
      getItemComboDataSource,
      itemComboRowExpandable,
      searchSelectedRowKeys,
      searchRowSelection,
    }
  },
}
</script>

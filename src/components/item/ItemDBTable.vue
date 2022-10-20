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
    @expand="comboExpand"
    :expandIcon="expandIcon"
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
    <template
      v-if="comboDataSource && comboDataSource.length"
      #expandedRowRender="{ record, index, indent, expanded }"
    >
      <a-table
        :columns="innerColumns"
        :data-source="getItemComboDataSource(record, index, indent, expanded)"
        :pagination="false"
        :loading="tableLoading"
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
  MinusOutlined,
  PlusSquareTwoTone,
  CheckOutlined,
  CloseOutlined,
  BarsOutlined,
  SearchOutlined,
  PlusCircleTwoTone,
  DownOutlined,
} from "@ant-design/icons-vue"
import { ref, toRefs, computed, unref } from "vue"
import { useStore } from "vuex"
import { Table } from "ant-design-vue"
import _ from "lodash"

export default {
  components: {
    SettingOutlined,
    UploadOutlined,
    PlusOutlined,
    MinusOutlined,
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
        return null
      },
    },
    columns: Array,
    dataSource: Object,
    rowKey: String,
    innerColumns: Array,
  },
  emits: [
    "onJoinViewTab",
    "onAddRefer",
    "onReplaceView",
    "onSearchSelectChange",
  ],
  setup(props, context) {
    const { dataSource, rowSelection } = toRefs(props)
    const store = useStore()
    const itemDatas = computed(
      () => store.getters["itemDB/getAllDataSource"]
    ).value
    const comboDataSource = computed(
      () => store.getters["itemComboDB/getAllDataSource"]
    ).value
    const itemComboCaches = computed(
      () => store.getters["itemComboDB/getCaches"]
    ).value
    const expandDatas = computed(
      () => store.getters["itemComboDB/getExpandShow"]
    ).value
    const datas = dataSource.value
    const rowSelectionData = rowSelection.value
    const tableLoading = ref({
      spinning: false,
      tip: "数据交叉过多,处理中...",
    })
    const customRow = (record) => {
      return {
        onClick: (event) => {
          if (event && event.srcElement.nodeName === "A") return
          context.emit("onReplaceView", record)
        },
      }
    }
    const expandIcon = (props) => {
      if (itemComboRowExpandable(props.record)) {
        let paths = Object.keys(itemComboCaches)
        let amount = paths
          .filter((path) =>
            itemComboCaches[path].cache.has(props.record.AegisName)
          )
          .reduce((sum, path) => {
            return sum + itemComboCaches[path].cache.get(props.record.AegisName)
          }, 0)
        if (props.expanded) {
          return (
            <a
              style="color: 'black',margin-right:0px"
              onClick={(e) => {
                props.onExpand(props.record, e)
              }}
            >
              <MinusOutlined />
            </a>
          )
        } else {
          if (amount > 1) {
            return (
              <a
                style="color: 'black' ,margin-right:0px"
                onClick={(e) => {
                  props.onExpand(props.record, e)
                }}
              >
                <PlusOutlined />
                <span style="margin-left:6px;">{`${amount}`}</span>
              </a>
            )
          } else {
            return (
              <a
                style="color: 'black' ,margin-right:0px"
                onClick={(e) => {
                  props.onExpand(props.record, e)
                }}
              >
                <PlusOutlined />
              </a>
            )
          }
        }
      } else {
        return <span style="margin-right:0px"></span>
      }
    }
    const getItemComboDataSource = (item, index, indent, expanded) => {
      return expandDatas[item.AegisName] || []
    }
    const itemComboRowExpandable = (item) => {
      if (!["Armor", "Weapon", "Card", "ShadowGear"].includes(item.Type)) {
        return false
      }
      let paths = Object.keys(itemComboCaches)
      return (
        paths.length &&
        paths.filter((path) => itemComboCaches[path].cache.has(item.AegisName))
          .length
      )
    }
    const comboExpand = (expanded, record) => {
      if (expanded) {
        tableLoading.value.spinning = true
        setTimeout(() => {
          store
            .dispatch("itemComboDB/setExpandShowTableData", {
              record,
              itemDataSources: itemDatas,
            })
            .then(() => {
              tableLoading.value.spinning = false
            })
        }, 0)
      }
    }

    const searchSelectedRowKeys = ref([])
    const searchRowSelection = computed(() => {
      return {
        selectedRowKeys: unref(searchSelectedRowKeys),
        onChange: onSelectChange,
        hideDefaultSelections: true,
        selections: [
          Table.SELECTION_ALL,
          Table.SELECTION_INVERT,
          Table.SELECTION_NONE,
        ],
      }
    })
    const onSelectChange = (changableRowKeys) => {
      searchSelectedRowKeys.value = changableRowKeys
      context.emit("onSearchSelectChange", changableRowKeys)
    }

    return {
      datas,
      comboDataSource,
      rowSelectionData,
      tableLoading,
      customRow,
      expandIcon,
      comboExpand,
      getItemComboDataSource,
      itemComboRowExpandable,
      searchSelectedRowKeys,
      searchRowSelection,
    }
  },
}
</script>

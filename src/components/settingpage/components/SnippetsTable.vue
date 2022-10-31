<template>
  <a-space :size="16" align="baseline">
    <a-button
      class="editable-add-btn"
      style="margin-bottom: 8px"
      @click="insert"
      >添加</a-button
    >
    <a v-if="dataSourceKey === 'snippets'"
      >'实际值'中\n\t代表换行!(键盘值为 Enter键后Tab键)
    </a>
    <a> 更改内容后,已打开的'编辑器'未必能立刻适用效果。</a>
  </a-space>
  <a-table :columns="columns" :dataSource="dataSource" rowKey="'id" bordered>
    <template #bodyCell="{ column, text, record }">
      <template
        v-if="
          ['meta', 'caption', 'value', 'score', 'from', 'enable'].includes(
            column.dataIndex
          )
        "
      >
        <div>
          <a-input-number
            v-if="editableData[record.id] && column.dataIndex === 'score'"
            v-model:value="editableData[record.id][column.dataIndex]"
            style="margin: -5px 0"
            :min="0"
            :max="1"
            :step="0.1"
          />
          <a-switch
            v-else-if="editableData[record.id] && column.dataIndex === 'enable'"
            v-model:checked="editableData[record.id][column.dataIndex]"
            style="margin: -5px 0"
          >
            <template #checkedChildren><CheckOutlined /></template>
            <template #unCheckedChildren><CloseOutlined /></template>
          </a-switch>
          <a-select
            v-else-if="editableData[record.id] && column.dataIndex === 'from'"
            v-model:value="editableData[record.id][column.dataIndex]"
            style="margin: -5px 0; width: 100%"
            :options="column.filters"
          >
          </a-select>
          <template
            v-else-if="editableData[record.id] && column.dataIndex === 'value'"
          >
            <a-input
              v-if="dataSourceKey !== 'snippets'"
              v-model:value="editableData[record.id][column.dataIndex]"
              style="margin: -5px 0"
            />
            <a-textarea
              v-else
              v-model:value="editableData[record.id][column.dataIndex]"
              placeholder="value"
              style="min-height: 200px"
              @keydown.tab.prevent="
                () =>
                  (editableData[record.id][column.dataIndex] = editableData[
                    record.id
                  ][column.dataIndex]
                    ? `${editableData[record.id][column.dataIndex]}\t`
                    : '\t')
              "
              :autoSize="{ minRows: 5 }"
              showCount
            />
          </template>
          <a-input
            v-else-if="editableData[record.id]"
            v-model:value="editableData[record.id][column.dataIndex]"
            style="margin: -5px 0"
          />
          <template v-else>
            <span
              v-if="
                column.dataIndex === 'value' && dataSourceKey === 'snippets'
              "
              v-text="JSON.stringify(text)"
            ></span>
            <span v-else>{{ text }}</span>
          </template>
        </div>
      </template>
      <template v-else-if="column.dataIndex === 'operation'">
        <div class="editable-row-operations">
          <span v-if="editableData[record.id]">
            <a-typography-link @click="save(record.id)">保存</a-typography-link>
            <a-popconfirm title="取消编辑吗?" @confirm="cancel(record.id)">
              <a style="margin-left: 4px">取消</a>
            </a-popconfirm>
            <a-popconfirm title="删除这一行内容吗?" @confirm="del(record.id)">
              <a style="margin-left: 4px">删除</a>
            </a-popconfirm>
          </span>
          <span v-else>
            <a @click="edit(record.id)">编辑</a>
          </span>
        </div>
      </template>
    </template>
  </a-table>
</template>

<script>
import { cloneDeep } from "lodash-es"
import { reactive, ref, computed, toRefs, toRaw } from "vue"
import {
  useStoreState,
  useStoreGetters,
  useStoreMutations,
} from "@/hooks/storeState"
import { CheckOutlined, CloseOutlined } from "@ant-design/icons-vue"
export default {
  components: {
    CheckOutlined,
    CloseOutlined,
  },
  props: {
    columns: Array,
    dataSourceKey: String,
  },
  emits: ["insert", "update", "del"],
  setup(props, context) {
    //由于有可能延迟?所以用computed
    //更改此时用于Table里的data并不会触发computed的set,原因和ref有关
    const { getScriptEditor } = useStoreGetters("userSetting", [
      "getScriptEditor",
    ])
    const { dataSourceKey } = toRefs(props)
    const dataSource = computed(() => {
      return getScriptEditor.value[dataSourceKey.value] || []
    })
    const editableData = reactive({})
    const insert = () => {
      context.emit("insert", toRaw(dataSourceKey.value))
    }
    const edit = (id) => {
      editableData[id] = cloneDeep(
        dataSource.value.filter((item) => id === item.id)[0]
      )
    }

    const save = (id) => {
      let tItem = dataSource.value.filter((item) => id === item.id)[0]
      Object.assign(tItem, editableData[id])
      context.emit("update", editableData[id])
      delete editableData[id]
    }

    const cancel = (id) => {
      delete editableData[id]
    }

    const del = (id) => {
      let index = dataSource.value.findIndex((item) => id === item.id)
      dataSource.value.splice(index, 1)
      context.emit("del", id)
      delete editableData[id]
    }
    return {
      dataSource,
      editableData,
      insert,
      edit,
      save,
      cancel,
      del,
    }
  },
}
</script>

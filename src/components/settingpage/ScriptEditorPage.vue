<template>
  <div id="scripteditor">
    <a-form
      :model="formState"
      :label-col="{ span: 4 }"
      :wrapper-col="{ span: 14 }"
      style="min-width: 1080px; max-width: 1440px; width: 100%"
    >
      <a-form-item label="Tab键策略" name="tab" :wrapper-col="{ span: 6 }">
        <a-switch v-model:checked="formState.softTab">
          <template #checkedChildren>'空格'缩进</template>
          <template #unCheckedChildren>'Tab'缩进</template>
        </a-switch>
      </a-form-item>
      <a-form-item
        label="Tab键的缩进长度"
        name="tab"
        :wrapper-col="{ span: 6 }"
      >
        <a-select
          v-model:value="formState.tab"
          :options="tabOptions"
        ></a-select>
      </a-form-item>
      <a-form-item label="ItemDB Script字体大小">
        <a-input-number
          v-model:value="formState.itemDB.scriptFontSize"
          :min="8"
          placeholder=">= 8"
        >
        </a-input-number>
      </a-form-item>
      <a-form-item label="Combo Script字体大小">
        <a-input-number
          v-model:value="formState.itemComboDB.scriptFontSize"
          :min="8"
          placeholder=">= 8"
        >
        </a-input-number>
      </a-form-item>

      <a-form-item
        v-for="formItem of list"
        :key="formItem"
        :label="formSelects[formItem]['label']"
      >
        <a-space>
          <span>{{
            `启用数量: ${snippetsEnableTotalSelects[formItem]}/${snippetsTotalSelects[formItem]}`
          }}</span>
          <a @click="openModal(formItem)">编辑数据</a>
        </a-space>
      </a-form-item>
    </a-form>

    <a-modal
      v-model:visible="modalVisible"
      style="min-width: 600px; width: 100%"
      :closable="false"
      :maskClosable="true"
      :footer="null"
    >
      <SnippetsTable
        :columns="columnsSelects[targetModal]"
        :dataSourceKey="targetModal"
        @insert="insertSelects[targetModal]"
        @update="updateSelects[targetModal]"
        @del="delSelects[targetModal]"
      />
    </a-modal>
  </div>
</template>
<script>
import { defineComponent, reactive, ref, computed } from "vue"
import { useStoreGetters, useStoreMutations } from "@/hooks/storeState"
import { CheckOutlined, CloseOutlined } from "@ant-design/icons-vue"
import SnippetsTable from "./components/SnippetsTable.vue"

const tabOptions = [
  { value: 1, label: "1格缩进" },
  { value: 2, label: "2格缩进" },
  { value: 3, label: "3格缩进" },
  { value: 4, label: "4格缩进" },
]

const bonusSnippetsColumns = [
  {
    title: "解释",
    dataIndex: "meta",
    width: "25%",
  },
  {
    title: "关键字",
    dataIndex: "caption",
    width: "15%",
    filters: [
      {
        text: "bonus",
        value: "bonus ",
      },
      {
        text: "bonus2",
        value: "bonus2 ",
      },
      {
        text: "bonus3",
        value: "bonus3 ",
      },
      {
        text: "bonus4",
        value: "bonus4 ",
      },
      {
        text: "bonus5",
        value: "bonus5 ",
      },
    ],
    onFilter: (value, record) => record.caption?.indexOf(value) === 0,
  },
  {
    title: "实际值",
    dataIndex: "value",
    width: "20%",
  },
  {
    title: "优先级",
    dataIndex: "score",
    width: "10%",
    sorter: (a, b) => a.score - b.score,
  },
  {
    title: "来源",
    dataIndex: "from",
    width: "10%",
    filters: [
      {
        text: "rathena",
        value: "rathena",
      },
      {
        text: "BetterRA",
        value: "BetterRA",
      },
      {
        text: "PandasWS",
        value: "PandasWS",
      },
      {
        text: "custom",
        value: "custom",
      },
    ],
    onFilter: (value, record) => {
      return record.from === value
    },
  },
  {
    title: "有效",
    dataIndex: "enable",
    width: "10%",
    filters: [
      {
        text: "有效",
        value: true,
      },
      {
        text: "无效",
        value: false,
      },
    ],
    filterMultiple: false,
    onFilter: (value, record) => {
      return record.enable === value
    },
  },
  {
    title: "operation",
    dataIndex: "operation",
    width: "15%",
  },
]

const snippetsColumns = [
  {
    title: "解释",
    dataIndex: "meta",
    width: "10%",
  },
  {
    title: "关键字",
    dataIndex: "caption",
    width: "10%",
  },
  {
    title: "实际值",
    dataIndex: "value",
    width: "35%",
  },
  // {
  //   title: "优先级",
  //   dataIndex: "score",
  //   width: "10%",
  //   sorter: (a, b) => a.score - b.score,
  // },
  {
    title: "来源",
    dataIndex: "from",
    width: "10%",
    filters: [
      {
        text: "local",
        value: "local",
      },
      {
        text: "custom",
        value: "custom",
      },
    ],
  },
  {
    title: "有效",
    dataIndex: "enable",
    width: "10%",
    filters: [
      {
        text: "有效",
        value: true,
      },
      {
        text: "无效",
        value: false,
      },
    ],
    filterMultiple: false,
    onFilter: (value, record) => {
      return record.enable === value
    },
  },
  {
    title: "operation",
    dataIndex: "operation",
    width: "15%",
  },
]

const keywordsColumns = [
  {
    title: "解释",
    dataIndex: "meta",
    width: "25%",
  },
  {
    title: "关键字",
    dataIndex: "caption",
    width: "15%",
  },
  {
    title: "实际值",
    dataIndex: "value",
    width: "20%",
  },
  {
    title: "优先级",
    dataIndex: "score",
    width: "10%",
    sorter: (a, b) => a.score - b.score,
  },
  {
    title: "来源",
    dataIndex: "from",
    width: "10%",
    filters: [
      {
        text: "keyword",
        value: "keyword",
      },
      {
        text: "custom",
        value: "custom",
      },
    ],
  },
  {
    title: "有效",
    dataIndex: "enable",
    width: "10%",
    filters: [
      {
        text: "有效",
        value: true,
      },
      {
        text: "无效",
        value: false,
      },
    ],
    filterMultiple: false,
    onFilter: (value, record) => {
      return record.enable === value
    },
  },
  {
    title: "operation",
    dataIndex: "operation",
    width: "15%",
  },
]

export default defineComponent({
  components: {
    CheckOutlined,
    CloseOutlined,
    SnippetsTable,
  },
  setup() {
    const { getScriptEditor } = useStoreGetters("userSetting", [
      "getScriptEditor",
    ])
    const {
      updateScriptEditorTab,
      updateScriptEditorSoftTab,
      updateScriptItemDB,
      updateScriptItemComboDB,
      insertBonusSnippet,
      updateBonusSnippet,
      delBonusSnippet,
      insertSnippet,
      updateSnippet,
      delSnippet,
      updateKeywordsSnippet,
      delKeywordsSnippet,
    } = useStoreMutations("userSetting", [
      "updateScriptEditorTab",
      "updateScriptEditorSoftTab",
      "updateScriptItemDB",
      "updateScriptItemComboDB",
      "insertBonusSnippet",
      "updateBonusSnippet",
      "delBonusSnippet",
      "insertSnippet",
      "updateSnippet",
      "delSnippet",
      "updateKeywordsSnippet",
      "delKeywordsSnippet",
    ])
    const formState = reactive({
      tab: computed({
        get() {
          return getScriptEditor.value?.tab ?? tabOptions[0].value
        },
        set(value) {
          updateScriptEditorTab(value)
        },
      }),
      softTab: computed({
        get() {
          return getScriptEditor.value?.softTab
        },
        set(value) {
          updateScriptEditorSoftTab(value)
        },
      }),
      itemDB: {
        scriptFontSize: computed({
          get() {
            return getScriptEditor.value?.itemDB.scriptFontSize || 16
          },
          set(value) {
            updateScriptItemDB({ key: "scriptFontSize", value })
          },
        }),
      },
      itemComboDB: {
        scriptFontSize: computed({
          get() {
            return getScriptEditor.value?.itemComboDB.scriptFontSize || 16
          },
          set(value) {
            updateScriptItemComboDB({ key: "scriptFontSize", value })
          },
        }),
      },
    })
    const bonusSnippetsTotal = computed(() => {
      let count = getScriptEditor.value.bonus?.length || 0
      return count
    })
    const bonusEnableSnippetsTotal = computed(() => {
      let count =
        getScriptEditor.value.bonus?.filter((snippet) => snippet.enable)
          .length || 0
      return count
    })

    const snippetsTotal = computed(() => {
      let count = getScriptEditor.value.snippets?.length || 0
      return count
    })
    const enableSnippetsTotal = computed(() => {
      let count =
        getScriptEditor.value.snippets?.filter((snippet) => snippet.enable)
          .length || 0
      return count
    })

    const keywordsSnippetsTotal = computed(() => {
      let count = getScriptEditor.value.keywords?.length || 0
      return count
    })
    const keywordsEnableSnippetsTotal = computed(() => {
      let count =
        getScriptEditor.value.keywords?.filter((snippet) => snippet.enable)
          .length || 0
      return count
    })

    const modalVisible = ref(false)

    const list = ref(["bonus", "snippets"]) //, "keywords"

    const formSelects = ref({
      bonus: {
        label: "Bonus自动补全",
      },
      snippets: {
        label: "自定义片段",
      },
      keywords: { label: "关键字补全" },
    })

    const targetModal = ref("")
    const openModal = (key) => {
      targetModal.value = key
      modalVisible.value = true
    }

    const columnsSelects = ref({
      bonus: bonusSnippetsColumns,
      snippets: snippetsColumns,
      keywords: keywordsColumns,
    })

    const snippetsTotalSelects = ref({
      bonus: bonusSnippetsTotal,
      snippets: snippetsTotal,
      keywords: keywordsSnippetsTotal,
    })

    const snippetsEnableTotalSelects = ref({
      bonus: bonusEnableSnippetsTotal,
      snippets: enableSnippetsTotal,
      keywords: keywordsEnableSnippetsTotal,
    })

    const insertSelects = {
      bonus: (dataSourceKey) => insertBonusSnippet({ from: "custom" }),
      snippets: (dataSourceKey) => insertSnippet({ from: "custom" }),
      keywords: () => {},
    }

    const updateSelects = {
      bonus: updateBonusSnippet,
      snippets: updateSnippet,
      keywords: updateKeywordsSnippet,
    }

    const delSelects = {
      bonus: delBonusSnippet,
      snippets: delSnippet,
      keywords: delKeywordsSnippet,
    }

    return {
      tabOptions,
      formState,
      modalVisible,
      list,
      formSelects,
      targetModal,
      openModal,
      columnsSelects,
      snippetsTotalSelects,
      snippetsEnableTotalSelects,
      insertSelects,
      updateSelects,
      delSelects,
    }
  },
})
</script>

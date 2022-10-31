<template>
  <a-form
    class="item-db-form"
    :ref="formRef"
    :model="formItem"
    :label-col="labelCol"
    :wrapper-col="wrapperCol"
    style="min-width: 720px"
  >
    <a-collapse
      v-model:activeKey="activeKey"
      expand-icon-position="left"
      :destroyInactivePanel="false"
    >
      <a-collapse-panel key="1" header="Main Attribute">
        <a-form-item label="ID">
          <a-space :size="72">
            <span>{{ formItem.Id }}</span>
            <a-input
              v-if="formItem.Path"
              :value="formItem.Path"
              :disabled="true"
              :addonBefore="'来源:'"
              size="small"
              style="width: 300px"
            />
          </a-space>
        </a-form-item>
        <a-row justify="start">
          <a-col :span="12"
            ><a-form-item
              class="short"
              label="AegisName"
              :label-col="formItemLabelCol.get('AegisName').labelColStyle"
            >
              <a-input
                v-model:value="formItem.AegisName"
                placeholder="AegisName" /></a-form-item
          ></a-col>
          <a-col :span="12"
            ><a-form-item
              class="short flex-label"
              label="Name"
              :label-col="formItemLabelCol.get('Name').labelColStyle"
            >
              <a-input
                v-model:value="formItem.Name"
                placeholder="Name"
              /> </a-form-item
          ></a-col>
        </a-row>
        <a-row justify="start">
          <a-col :span="12"
            ><a-form-item
              class="short"
              label="Type"
              :label-col="formItemLabelCol.get('Type').labelColStyle"
            >
              <a-select
                v-model:value="formItem.Type"
                show-search
                allowClear
                placeholder="Select item type"
                :options="formItem['FormSetting']['Type']"
                :filter-option="filterOption"
              ></a-select> </a-form-item
          ></a-col>
          <a-col :span="12"
            ><a-form-item
              class="short"
              label="SubType"
              :label-col="formItemLabelCol.get('SubType').labelColStyle"
            >
              <a-select
                v-model:value="formItem.SubType"
                show-search
                allowClear
                placeholder="Select item subtype"
                :options="formItem['FormSetting']['SubType']"
                :filter-option="filterOption"
              ></a-select> </a-form-item
          ></a-col>
        </a-row>
        <a-row justify="start">
          <a-col :span="8"
            ><a-form-item
              class="min-short"
              label="Buy"
              :label-col="formItemLabelCol.get('Buy').labelColStyle"
            >
              <a-input-number
                v-model:value="formItem.Buy"
                placeholder=">= 0"
                :allowClear="true"
                :min="0"
              /> </a-form-item
          ></a-col>
          <a-col :span="8"
            ><a-form-item
              class="min-short"
              label="Sell"
              :label-col="formItemLabelCol.get('Sell').labelColStyle"
            >
              <a-input-number
                v-model:value="formItem.Sell"
                placeholder=">= 0"
                :allowClear="true"
                :min="0"
              /> </a-form-item
          ></a-col>
          <a-col :span="8"
            ><a-form-item
              class="min-short"
              label="Weight"
              :label-col="formItemLabelCol.get('Weight').labelColStyle"
            >
              <a-input-number
                v-model:value="formItem.Weight"
                placeholder=">= 0"
                :allowClear="true"
                :min="0"
              /> </a-form-item
          ></a-col>
        </a-row>
        <a-row justify="start">
          <a-col :span="12"
            ><a-form-item
              class="min-short"
              label="Attack"
              :label-col="formItemLabelCol.get('Attack').labelColStyle"
              v-show="!formItem.DefaultTab || formItem.Attack"
            >
              <a-input-number
                v-model:value="formItem.Attack"
                placeholder=">= 0"
                :allowClear="true"
                :min="0"
              /> </a-form-item
          ></a-col>
          <a-col :span="12"
            ><a-form-item
              class="min-short"
              label="MagicAttack"
              :label-col="formItemLabelCol.get('MagicAttack').labelColStyle"
              v-show="!formItem.DefaultTab || formItem.MagicAttack"
            >
              <a-input-number
                v-model:value="formItem.MagicAttack"
                placeholder=">= 0"
                :allowClear="true"
                :min="0"
              /> </a-form-item
          ></a-col>
        </a-row>

        <a-form-item
          class="min-short"
          label="Defense"
          :label-col="formItemLabelCol.get('Defense').labelColStyle"
          v-show="!formItem.DefaultTab || formItem.Defense"
        >
          <a-input-number
            v-model:value="formItem.Defense"
            placeholder=">= 0"
            :allowClear="true"
            :min="0"
          />
        </a-form-item>

        <a-row justify="start">
          <a-col :span="12"
            ><a-form-item
              class="min-short"
              label="Range"
              :label-col="formItemLabelCol.get('Range').labelColStyle"
              v-show="!formItem.DefaultTab || formItem.Range"
            >
              <a-input-number
                v-model:value="formItem.Range"
                placeholder=">= 0"
                :allowClear="true"
                :min="0"
              /> </a-form-item
          ></a-col>
          <a-col :span="12"
            ><a-form-item
              class="min-short"
              label="Slots"
              :label-col="formItemLabelCol.get('Slots').labelColStyle"
              v-show="!formItem.DefaultTab || formItem.Slots"
            >
              <a-input-number
                v-model:value="formItem.Slots"
                placeholder=">= 0"
                :allowClear="true"
                :min="0"
              /> </a-form-item
          ></a-col>
        </a-row>

        <a-form-item
          label="Jobs"
          :label-col="formItemLabelCol.get('Jobs').labelColStyle"
          v-show="!formItem.DefaultTab || formItem.Jobs.length"
        >
          <a-tag
            :closable="tableType === 'edit'"
            v-for="tag in formItem.Jobs"
            :key="tag"
            @close="$emit('tagClose', tag, formItem, 'Jobs')"
          >
            {{ tag }}
          </a-tag>
          <span
            v-if="
              tableType === 'combine-edit' &&
              formItem.Jobs_Comment === notEqualString
            "
            >{{ formItem.Jobs_Comment }}</span
          >
          <a-button
            v-if="tableType === 'edit' || tableType === 'combine-edit'"
            type="dashed"
            shape="circle"
            size="small"
            style="margin-left: +4px"
            @click="$emit('showRefModal', formItem, 'Jobs')"
          >
            <template #icon><PlusOutlined /></template>
          </a-button>
        </a-form-item>
        <a-form-item
          label="Classes"
          :label-col="formItemLabelCol.get('Classes').labelColStyle"
          v-show="!formItem.DefaultTab || formItem.Classes.length"
        >
          <a-tag
            :closable="tableType === 'edit'"
            v-for="tag in formItem.Classes"
            :key="tag"
            @close="$emit('tagClose', tag, formItem, 'Classes')"
          >
            {{ tag }}
          </a-tag>
          <span
            v-if="
              tableType === 'combine-edit' &&
              formItem.Classes_Comment === notEqualString
            "
            >{{ formItem.Classes_Comment }}</span
          >
          <a-button
            v-if="tableType === 'edit' || tableType === 'combine-edit'"
            type="dashed"
            shape="circle"
            size="small"
            style="margin-left: +4px"
            @click="$emit('showRefModal', formItem, 'Classes')"
          >
            <template #icon><PlusOutlined /></template>
          </a-button>
        </a-form-item>
        <a-form-item
          label="Gender"
          :label-col="formItemLabelCol.get('Gender').labelColStyle"
          v-show="
            !formItem.DefaultTab || (formItem.Gender && formItem.Gender.length)
          "
        >
          <a-select
            v-model:value="formItem.Gender"
            show-search
            allowClear
            placeholder="Select gender"
            :options="formItem['FormSetting']['Gender']"
            :filter-option="filterOption"
            style="width: 150px"
          ></a-select>
        </a-form-item>
        <a-form-item
          label="Locations"
          :label-col="formItemLabelCol.get('Locations').labelColStyle"
          v-show="!formItem.DefaultTab || formItem.Locations.length"
        >
          <a-tag
            :closable="tableType === 'edit'"
            v-for="tag in formItem.Locations"
            :key="tag"
            @close="$emit('tagClose', tag, formItem, 'Locations')"
          >
            {{ tag }}
          </a-tag>
          <span
            v-if="
              tableType === 'combine-edit' &&
              formItem.Locations_Comment === notEqualString
            "
            >{{ formItem.Locations_Comment }}</span
          >
          <a-button
            v-if="tableType === 'edit' || tableType === 'combine-edit'"
            type="dashed"
            shape="circle"
            size="small"
            style="margin-left: +4px"
            @click="$emit('showRefModal', formItem, 'Locations')"
          >
            <template #icon><PlusOutlined /></template>
          </a-button>
        </a-form-item>
        <a-form-item
          label="EquipLevel"
          v-show="
            !formItem.DefaultTab ||
            formItem.EquipLevelMin ||
            formItem.EquipLevelMax
          "
        >
          <a-input-group compact>
            <a-input
              v-model:value="formItem.EquipLevelMin"
              style="width: 120px; text-align: center"
              placeholder="EquipLevelMin"
            />
            <a-input
              v-model:value="undefined"
              style="
                width: 30px;
                border-left: 0;
                pointer-events: none;
                background-color: #fff;
              "
              placeholder="~"
              disabled
            />
            <a-input
              v-model:value="formItem.EquipLevelMax"
              style="width: 120px; text-align: center; border-left: 0"
              placeholder="EquipLevelMax"
            />
          </a-input-group>
        </a-form-item>
        <a-row type="flex">
          <a-col :flex="2">
            <a-form-item
              label="WeaponLevel"
              v-show="!formItem.DefaultTab || formItem.WeaponLevel"
            >
              <a-input-number
                v-model:value="formItem.WeaponLevel"
                style="width: 120px; text-align: center"
                placeholder="WeaponLevel"
              />
            </a-form-item>
          </a-col>
          <a-col :flex="2">
            <a-form-item
              label="ArmorLevel"
              v-show="!formItem.DefaultTab || formItem.ArmorLevel"
            >
              <a-input-number
                v-model:value="formItem.ArmorLevel"
                style="width: 120px; text-align: center"
                placeholder="ArmorLevel"
              />
            </a-form-item>
          </a-col>
        </a-row>

        <a-row type="flex">
          <a-col :flex="2">
            <a-form-item
              label="Refineable"
              :label-col="formItemLabelCol.get('Refineable').labelColStyle"
              v-show="!formItem.DefaultTab || formItem.Refineable"
            >
              <a-switch v-model:checked="formItem.Refineable">
                <template #checkedChildren><CheckOutlined /></template>
                <template #unCheckedChildren><CloseOutlined /></template>
              </a-switch>
            </a-form-item>
          </a-col>
          <a-col :flex="2">
            <a-form-item
              label="Gradable"
              :label-col="formItemLabelCol.get('Gradable').labelColStyle"
              v-show="!formItem.DefaultTab || formItem.Gradable"
            >
              <a-switch v-model:checked="formItem.Gradable">
                <template #checkedChildren><CheckOutlined /></template>
                <template #unCheckedChildren><CloseOutlined /></template>
              </a-switch>
            </a-form-item>
          </a-col>
        </a-row>

        <a-form-item
          class="min-short"
          label="View"
          :label-col="formItemLabelCol.get('View').labelColStyle"
          v-show="!formItem.DefaultTab || formItem.View"
        >
          <a-input
            v-model:value="formItem.View"
            placeholder=">= 0"
            :allowClear="true"
          />
        </a-form-item>
        <a-form-item
          label="Flags"
          :label-col="formItemLabelCol.get('Flags').labelColStyle"
          v-show="!formItem.DefaultTab || formItem.Flags.length"
        >
          <a-tag
            :closable="tableType === 'edit'"
            v-for="tag in formItem.Flags"
            :key="tag"
            @close="$emit('tagClose', tag, formItem, 'Flags')"
          >
            {{ tag }}
          </a-tag>
          <a-button
            v-if="tableType === 'edit'"
            type="dashed"
            shape="circle"
            size="small"
            style="margin-left: +4px"
            @click="$emit('showRefModal', formItem, 'Flags')"
          >
            <template #icon><PlusOutlined /></template>
          </a-button>
        </a-form-item>
        <a-form-item
          label="Delay"
          :label-col="formItemLabelCol.get('Delay').labelColStyle"
          v-show="!formItem.DefaultTab || formItem.Delay.length"
        >
          <a-tag
            :closable="tableType === 'edit'"
            v-for="tag in formItem.Delay"
            :key="tag"
            @close="$emit('tagClose', tag, formItem, 'Delay')"
          >
            {{ tag }}
          </a-tag>
          <span
            v-if="
              tableType === 'combine-edit' &&
              formItem.Delay_Comment === notEqualString
            "
            >{{ formItem.Delay_Comment }}</span
          >
          <a-button
            v-if="tableType === 'edit' || tableType === 'combine-edit'"
            type="dashed"
            shape="circle"
            size="small"
            style="margin-left: +4px"
            @click="$emit('showRefModal', formItem, 'Delay')"
          >
            <template #icon><PlusOutlined /></template>
          </a-button>
        </a-form-item>
        <a-form-item
          label="Stack"
          :label-col="formItemLabelCol.get('Stack').labelColStyle"
          v-show="!formItem.DefaultTab || formItem.Stack.length"
        >
          <a-tag
            :closable="tableType === 'edit'"
            v-for="tag in formItem.Stack"
            :key="tag"
            @close="$emit('tagClose', tag, formItem, 'Stack')"
          >
            {{ tag }}
          </a-tag>
          <span
            v-if="
              tableType === 'combine-edit' &&
              formItem.Stack_Comment === notEqualString
            "
            >{{ formItem.Stack_Comment }}</span
          >
          <a-button
            v-if="tableType === 'edit' || tableType === 'combine-edit'"
            type="dashed"
            shape="circle"
            size="small"
            style="margin-left: +4px"
            @click="$emit('showRefModal', formItem, 'Stack')"
          >
            <template #icon><PlusOutlined /></template>
          </a-button>
        </a-form-item>
        <a-form-item
          label="NoUse"
          :label-col="formItemLabelCol.get('NoUse').labelColStyle"
          v-show="!formItem.DefaultTab || formItem.NoUse.length"
        >
          <a-tag
            :closable="tableType === 'edit'"
            v-for="tag in formItem.NoUse"
            :key="tag"
            @close="$emit('tagClose', tag, formItem, 'NoUse')"
          >
            {{ tag }}
          </a-tag>
          <span
            v-if="
              tableType === 'combine-edit' &&
              formItem.NoUse_Comment === notEqualString
            "
            >{{ formItem.NoUse_Comment }}</span
          >
          <a-button
            v-if="tableType === 'edit' || tableType === 'combine-edit'"
            type="dashed"
            shape="circle"
            size="small"
            style="margin-left: +4px"
            @click="$emit('showRefModal', formItem, 'NoUse')"
          >
            <template #icon><PlusOutlined /></template>
          </a-button>
        </a-form-item>
        <a-form-item
          label="Trade"
          :label-col="formItemLabelCol.get('Trade').labelColStyle"
          v-show="!formItem.DefaultTab || formItem.Trade.length"
        >
          <a-tag
            :closable="tableType === 'edit'"
            v-for="tag in formItem.Trade"
            :key="tag"
            @close="$emit('tagClose', tag, formItem, 'Trade')"
          >
            {{ tag }}
          </a-tag>
          <span
            v-if="
              tableType === 'combine-edit' &&
              formItem.Trade_Comment === notEqualString
            "
            >{{ formItem.Trade_Comment }}</span
          >
          <a-button
            v-if="tableType === 'edit' || tableType === 'combine-edit'"
            type="dashed"
            shape="circle"
            size="small"
            style="margin-left: +4px"
            @click="$emit('showRefModal', formItem, 'Trade')"
          >
            <template #icon><PlusOutlined /></template>
          </a-button>
        </a-form-item>
        <template #extra
          ><SettingOutlined @click="handleExpandClick"
        /></template>
      </a-collapse-panel>
      <a-collapse-panel key="2" header="Script">
        <a-form-item
          label="Script"
          :label-col="formItemLabelCol.get('Script').labelColStyle"
        >
          <!-- <a-textarea
            v-model:value="formItem.Script"
            :auto-size="{ minRows: 10 }"
            style="white-space: pre-wrap"
          /> -->
          <ScriptEditor
            ref="scriptEditorRef"
            :content="formItem.Script"
            :placeholder="'Script'"
            :style="'width:550px;height:400px;'"
            :fontSize="scriptEditorFontSize"
            :tab="scriptTabSize"
            :softTab="scriptSoftTab"
            :readOnly="scriptReadOnly"
            @change="onScriptChange"
          />
        </a-form-item>
        <template #extra
          ><SettingOutlined @click="handleExpandClick"
        /></template>
      </a-collapse-panel>
      <a-collapse-panel key="3" header="EquipScript">
        <a-form-item
          label="EquipScript"
          :label-col="formItemLabelCol.get('EquipScript').labelColStyle"
        >
          <!-- <a-textarea
            v-model:value="formItem.EquipScript"
            :auto-size="{ minRows: 10 }"
            style="white-space: pre-wrap"
          /> -->
          <ScriptEditor
            ref="scriptEquipEditorRef"
            :content="formItem.EquipScript"
            :placeholder="'Script'"
            :style="'width:550px;height:400px;'"
            :fontSize="scriptEditorFontSize"
            :tab="scriptTabSize"
            :softTab="scriptSoftTab"
            :readOnly="scriptReadOnly"
            @change="onEquipScriptChange"
          />
        </a-form-item>
        <template #extra
          ><SettingOutlined @click="handleExpandClick"
        /></template>
      </a-collapse-panel>
      <a-collapse-panel key="4" header="UnEquipScript">
        <a-form-item
          label="UnEquipScript"
          :label-col="formItemLabelCol.get('UnEquipScript').labelColStyle"
        >
          <!-- <a-textarea
            v-model:value="formItem.UnEquipScript"
            :auto-size="{ minRows: 10 }"
            style="white-space: pre-wrap"
          /> -->
          <ScriptEditor
            ref="scriptUnEquipEditorRef"
            :content="formItem.UnEquipScript"
            :placeholder="'Script'"
            :style="'width:550px;height:400px;'"
            :fontSize="scriptEditorFontSize"
            :tab="scriptTabSize"
            :softTab="scriptSoftTab"
            :readOnly="scriptReadOnly"
            @change="onUnEquipScriptChange"
          />
        </a-form-item>
        <template #extra
          ><SettingOutlined @click="handleExpandClick"
        /></template>
      </a-collapse-panel>
    </a-collapse>
    <template v-if="tableType === 'edit'">
      <br />
      <a-form-item
        v-if="formItem.DefaultTab"
        :wrapper-col="{ span: 14, offset: 4 }"
      >
        <a-button
          v-if="formItem.Id > 0"
          type="primary"
          @click="$emit('onCreateByThis', formItem)"
          >以此为模板</a-button
        >
        <a-button style="margin-left: 10px" @click="$emit('onCreate')"
          >创建新道具</a-button
        >
      </a-form-item>
      <a-form-item v-else :wrapper-col="{ span: 14, offset: 4 }">
        <a-button type="primary" @click="$emit('onSubmit', formItem)"
          >更新数据</a-button
        >
        <a-button style="margin-left: 10px" @click="$emit('onReset', formItem)"
          >重置改动</a-button
        >
      </a-form-item>
    </template>
  </a-form>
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
import { ref, toRefs, computed } from "vue"
import ScriptEditor from "@/components/editor/ScriptEditorSimple.vue"
import { useStoreState } from "@/hooks/storeState"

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
    ScriptEditor,
  },
  props: {
    formItemData: {
      type: Object,
      required: true,
    },
    labelCol: {
      type: Object,
      default() {
        return {
          class: "item-form",
          style: {
            width: "100px",
          },
        }
      },
    },
    wrapperCol: {
      type: Object,
      default() {
        return {
          class: "item-form",
          style: {
            width: "100px",
          },
        }
      },
    },
    tableType: {
      type: String,
      default: "edit",
    },
    formItemLabelCol: {
      type: Object,
      required: true,
    },
    activeColKey: Array,
    scriptReadOnly: {
      type: Boolean,
      default() {
        return false
      },
    },
  },
  emits: [
    "showRefModal",
    "tagClose",
    "onCreateByThis",
    "OnCreate",
    "onSubmit",
    "onReset",
  ],
  setup(props, context) {
    const { scriptEditor } = useStoreState("userSetting", ["scriptEditor"])
    const filterOption = (input, option) => {
      return (
        option.value.toLowerCase().indexOf(input.toLowerCase()) >= 0 ||
        option.label.toLowerCase().indexOf(input.toLowerCase()) >= 0
      )
    }
    const notEqualString = "(不一致)"
    const { activeColKey, formItemData } = toRefs(props)
    const formItem = formItemData
    ;["Script", "EquipScript", "UnEquipScript"].forEach((attr) => {
      if (formItem.value[attr] === undefined) {
        formItem.value[attr] = ""
      }
    })

    const activeKey = ref(activeColKey.value)
    const formRef = ref()
    const handleExpandClick = (event) => {
      // If you don't want click extra trigger collapse, you can prevent this:
      event.stopPropagation()
    }
    const scriptEditorRef = ref()
    const scriptEquipEditorRef = ref()
    const scriptUnEquipEditorRef = ref()
    const scriptEditorFontSize = computed(() => {
      //强制刷新Script组件内的fontSize
      let ret = scriptEditor.value.itemDB?.scriptFontSize || 16
      scriptEditorRef.value?.refreshFontSize(ret)
      scriptEquipEditorRef.value?.refreshFontSize(ret)
      scriptUnEquipEditorRef.value?.refreshFontSize(ret)
      return ret
    })
    const scriptTabSize = computed(() => {
      let ret = scriptEditor.value.tab || 2
      scriptEditorRef.value?.refreshTabSize(ret)
      scriptEquipEditorRef.value?.refreshTabSize(ret)
      scriptUnEquipEditorRef.value?.refreshTabSize(ret)
      return ret
    })
    const scriptSoftTab = computed(() => {
      let ret = scriptEditor.value.softTab ?? true
      scriptEditorRef.value?.refreshUseSoftTabs(ret)
      scriptEquipEditorRef.value?.refreshUseSoftTabs(ret)
      scriptUnEquipEditorRef.value?.refreshUseSoftTabs(ret)
      return ret
    })
    const onScriptChange = (script) => {
      formItem.value.Script = script
    }
    const onEquipScriptChange = (script) => {
      formItem.value.EquipScript = script
    }
    const onUnEquipScriptChange = (script) => {
      formItem.value.UnEquipScript = script
    }
    const resetContent = (item) => {
      scriptEditorRef.value?.resetContent(formItem.value.Script)
      scriptEquipEditorRef.value?.resetContent(formItem.value.EquipScript)
      scriptUnEquipEditorRef.value?.resetContent(formItem.value.UnEquipScript)
    }
    return {
      filterOption,
      formRef,
      formItem,
      activeKey,
      tval: undefined,
      handleExpandClick,
      notEqualString,
      scriptEditorRef,
      scriptEquipEditorRef,
      scriptUnEquipEditorRef,
      scriptEditorFontSize,
      scriptTabSize,
      scriptSoftTab,
      onScriptChange,
      onEquipScriptChange,
      onUnEquipScriptChange,
      resetContent,
    }
  },
}
</script>

<style lang="scss" scoped>
.item-db-form {
  max-width: 500px;
  .short {
    max-width: 300px;
  }
  .min-short {
    max-width: 250px;
  }
}
</style>

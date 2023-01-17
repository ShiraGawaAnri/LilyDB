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
              :before-upload="loadItemDb"
              :showUploadList="false"
              action=""
            >
              <a-button :loading="spinning">
                <UploadOutlined />
                加载Item Db
              </a-button>
            </a-upload>
            <a-upload
              accept=".yml"
              :before-upload="loadItemCombo"
              :showUploadList="false"
              action=""
            >
              <a-button :loading="spinning">
                <UploadOutlined />
                加载Item Combo(仅参考)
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
    <a-spin :tip="'正在加载中,请稍等...'" :spinning="spinning" size="large">
      <a-layout style="background: #001529">
        <a-layout-content
          style="min-width: 720px; width: 720px; max-width: 720px"
        >
          <a-divider />
          <a-tabs
            :class="['view-database-tab']"
            v-model:activeKey="activeViewTabKey"
            :tab-position="viewTabMode"
            :style="{ height: '100%' }"
            @change="viewTabChange"
            type="editable-card"
            hide-add
            @edit="onTabEdit"
            size="small"
          >
            <a-tab-pane
              v-for="item of viewTabContent"
              :key="item.Key"
              :tab="
                item.DefaultTab
                  ? `预览`
                  : `${
                      item.Type &&
                      ['weapon', 'armor'].includes(item.Type.toLowerCase())
                        ? item.Name +
                          '[' +
                          (item.Slots >= 0 ? item.Slots : 0) +
                          ']'
                        : item.Name
                    }`
              "
              :closable="!item.DefaultTab"
            >
              <ItemDBForm
                :ref="'defaultDBFormRef'"
                :tableType="'edit'"
                :formItemData="item"
                :formItemLabelCol="showKeyToConfig"
                :activeColKey="['1']"
                :labelCol="labelCol"
                :wrapperCol="wrapperCol"
                @show-ref-modal="showRefModal"
                @tag-close="tagClose"
                @on-create-by-this="onCreateByThis"
                @on-create="onCreate"
                @on-submit="onSubmit"
                @on-reset="onReset"
              />
            </a-tab-pane>
          </a-tabs>
        </a-layout-content>

        <a-layout-sider
          width="700"
          class="show-database-tab"
          style="margin-left: 20px"
        >
          <a-divider />
          <a-collapse v-model:activeKey="activeRightColKey" accordion>
            <a-collapse-panel key="1" header="数据总览">
              <a-empty v-if="itemDatas.length === 0" />
              <a-tabs
                v-else
                v-model:activeKey="activeRightTabKey"
                tab-position="top"
                animated
                size="small"
              >
                <template #leftExtra>
                  <a-badge
                    v-if="referList.length"
                    :count="referList.length"
                    color="#f50"
                    :numberStyle="{ top: '5px', zoom: 0.85 }"
                  >
                    <a-button
                      class="tabs-extra-demo-button"
                      size="small"
                      @click="showReferDrawer"
                    >
                      <template #icon><BarsOutlined /></template>
                      展开参照</a-button
                    >
                  </a-badge>
                </template>
                <template #rightExtra>
                  <a-button
                    class="tabs-extra-demo-button"
                    size="small"
                    @click="showDrawer()"
                  >
                    <template #icon><SearchOutlined /></template>
                    高级搜索</a-button
                  >
                  <a-input-search
                    v-model:value="searchValue"
                    placeholder="Id/AegisName/Name"
                    style="width: 200px"
                    @search="onSearch"
                    :allowClear="true"
                    size="small"
                  />
                </template>
                <a-tab-pane
                  v-for="itemDataBase in itemDatas"
                  :key="itemDataBase.path"
                  :tab="`${itemDataBase.name}`"
                >
                  <ItemDBTable
                    :columns="columns"
                    :dataSource="itemDataBase.data"
                    :rowKey="'Id'"
                    :innerColumns="itemComboInnerColumns"
                    :comboDataSource="itemComboDatas"
                    @on-join-view-tab="onJoinViewTab"
                    @on-add-refer="onAddRefer"
                    @on-replace-view="onReplaceView"
                  />
                </a-tab-pane>
              </a-tabs>
            </a-collapse-panel>
            <a-collapse-panel key="2" header="搜索历史结果">
              <a-empty v-if="searchHistory.length === 0" />
              <a-collapse
                v-for="(search, index) of searchHistory"
                :key="search.date"
                v-model:activeKey="activeRightSearchColKey"
              >
                <a-collapse-panel
                  :key="index + 3"
                  :header="`关键字 '${search.val}' 结果:${search.count} (${search.date})`"
                >
                  <div>
                    <div style="margin-bottom: 16px">
                      <a-button
                        type="primary"
                        :disabled="!searchHasSelected"
                        @click="combineEdit(searchSelectedRowKeys)"
                      >
                        批量编辑
                      </a-button>
                      <span style="margin-left: 8px">
                        <template v-if="searchHasSelected">
                          {{ `Selected ${searchSelectedRowKeys.length} items` }}
                        </template>
                      </span>
                    </div>
                  </div>
                  <ItemDBTable
                    :type="'search'"
                    :columns="searchColumns"
                    :dataSource="search.results"
                    :rowKey="'key'"
                    :innerColumns="itemComboInnerColumns"
                    :comboDataSource="itemComboDatas"
                    @on-join-view-tab="onJoinViewTab"
                    @on-add-refer="onAddRefer"
                    @on-replace-view="onReplaceView"
                    @on-search-select-change="onSearchSelectChange"
                  />
                </a-collapse-panel>
              </a-collapse>
            </a-collapse-panel>
          </a-collapse>
        </a-layout-sider>
      </a-layout>
    </a-spin>
  </a-layout>
  <a-modal
    ref="tagModalRef"
    v-model:visible="tagModalVisible"
    :wrap-style="{ overflow: 'hidden' }"
    @ok="handleTagRefOk"
    :afterClose="tagModalRefAfterClose"
    style="min-width: 600px"
  >
    <a-select
      v-model:value="selectedTagItems"
      mode="multiple"
      :placeholder="`Select your ${tagModalRef.Title}`"
      style="width: 100%"
      :options="tagModalRef.Source"
      :filter-option="filterOptionWithEnumVal"
    ></a-select>
    <br />
    <br />
    <a-space direction="vertical">
      <div v-for="addon in tagModalRefAddon" :key="addon.key">
        <span>{{
          `${addon.key}${addon.label ? "(" + addon.label + ")" : ""}`
        }}</span>
        <a-input
          v-model:value="addon.val"
          v-if="addon.type === 'string'"
          size="small"
          style="width: 100%"
        ></a-input>
        <a-input-number
          v-model:value="addon.val"
          v-else-if="addon.type === 'number'"
          size="small"
          style="width: 100%"
        ></a-input-number>
        <a-select
          v-model:value="addon.val"
          v-else-if="addon.type === 'option'"
          size="small"
          style="width: 100%"
          :options="addon.options"
          :filter-option="filterOptionWithEnumVal"
        ></a-select>
      </div>
    </a-space>

    <template #title>
      <div ref="modalTitleRef" style="width: 100%; cursor: move">
        {{ tagModalRef.Title }}
      </div>
    </template>
    <template #modalRender="{ originVNode }">
      <div :style="tagTransformStyle">
        <component :is="originVNode" />
      </div>
    </template>
  </a-modal>
  <a-modal
    v-model:visible="itemModalVisible"
    :wrap-style="{ overflow: 'hidden' }"
    :afterClose="itemModalRefAfterClose"
    title="Create New Item"
    :cancel-button-props="{ style: 'display:none' }"
    :ok-button-props="{ style: 'display:none' }"
  >
    <a-form
      class="item-db-form"
      :ref="createFormRef"
      :model="createNewItem"
      :label-col="labelCol"
      :wrapper-col="wrapperCol"
      style="min-width: 600px"
      @finish="handleItemRefFinish"
    >
      <a-form-item
        class="short"
        label="ID"
        name="Id"
        :label-col="defaultKeyToConfig.get('Id').labelColStyle"
        :rules="[
          {
            required: true,
            message: 'Please input item ID!',
            validator: async (_rule, value) => {
              if (value <= 0) Promise.reject('Invalid Id')
            },
          },
        ]"
      >
        <a-input-number
          v-model:value="createNewItem.Id"
          size="small"
          style="width: 100%"
          :min="1"
        />
      </a-form-item>
      <a-form-item
        class="short"
        label="AegisName"
        :label-col="defaultKeyToConfig.get('AegisName').labelColStyle"
        name="AegisName"
      >
        <a-input
          v-model:value="createNewItem.AegisName"
          placeholder="AegisName"
          size="small"
      /></a-form-item>
      <a-form-item
        class="short flex-label"
        label="Name"
        :label-col="defaultKeyToConfig.get('Name').labelColStyle"
        name="Name"
      >
        <a-input
          v-model:value="createNewItem.Name"
          placeholder="Name"
          size="small"
        />
      </a-form-item>
      <a-form-item
        class="short"
        label="Path"
        :label-col="labelCol"
        :rules="[{ required: true, message: 'Please set save to which file' }]"
        name="Path"
      >
        <a-select
          v-model:value="createNewItem.Path"
          show-search
          placeholder="Select from which file"
          style="width: 350px"
          :options="
            itemDatas.map((itemDataBase) => {
              return {
                value: itemDataBase.path,
                label: itemDataBase.name
                  ? `${itemDataBase.name}(${itemDataBase.path
                      .split('\\')
                      .filter((p, index, _arr) => index >= _arr.length - 3)
                      .join('/')})`
                  : '',
              }
            })
          "
          :filter-option="filterOption"
          size="small"
        ></a-select>
      </a-form-item>
      <a-form-item :wrapper-col="{ offset: 4, span: 16 }">
        <a-button type="primary" html-type="submit">创建并保存</a-button>
      </a-form-item>
    </a-form>
  </a-modal>
  <a-drawer
    :width="500"
    :height="720"
    title="高级搜索"
    placement="top"
    :visible="drawVisible"
    @close="onDrawClose"
    :closable="false"
  >
    <template #footer>
      <a-button
        type="primary"
        style="margin-right: 8px"
        @click="onConditionSearch"
        >按条件搜索</a-button
      >
      <a-button style="margin-right: 8px" @click="onDrawClose">关闭</a-button>
    </template>
    <a-form
      class="item-db-form"
      :ref="searchItemFormRef"
      :model="searchItem"
      :label-col="labelCol"
      :wrapper-col="wrapperCol"
      style="min-width: 800px"
    >
      <a-form-item
        v-for="attr in searchItem"
        :key="attr.key"
        :label="attr.key"
        :name="attr.key"
      >
        <a-space :size="[4, 8]" :wrap="true">
          <a-input
            v-if="attr.type === 'string' || attr.type === 'text-string'"
            v-model:value="attr.val"
            size="small"
            style="width: 100%"
            allowClear
          />
          <template v-else-if="attr.type === 'number'">
            <a-form-item-rest>
              <a-select
                v-if="attr.val !== undefined"
                v-model:value="attr.compare"
                size="small"
                style="width: 100px"
                :options="[{ value: '>=' }, { value: '<=' }, { value: '=' }]"
              />
            </a-form-item-rest>
            <a-input-number
              v-model:value="attr.val"
              size="small"
              style="width: 100%"
            />
          </template>
          <a-select
            v-else-if="
              attr.type === 'option' &&
              attr.prop === 'single' &&
              attr.hasChild === undefined &&
              attr.watch === undefined
            "
            v-model:value="attr.val"
            size="small"
            style="min-width: 120px; width: 100%"
            :options="attr.options"
            :filter-option="filterOption"
            allowClear
            :palceholder="`Select ${attr.type.toLowerCase()}`"
          />
          <a-cascader
            v-else-if="
              attr.type === 'option' &&
              attr.prop === 'single' &&
              attr.hasChild !== undefined
            "
            v-model:value="attr.val"
            size="small"
            style="min-width: 120px; width: 100%"
            :options="attr.options"
            :filter-option="filterOption"
            change-on-select
          />
          <template
            v-else-if="attr.type === 'option' && attr.prop === 'multiple'"
          >
            <a-checkable-tag
              style="min-width: 80px; width: 100%"
              v-for="tag in attr.options.map((o) => {
                return { value: o.value, label: o.label }
              })"
              :key="tag.value"
              :checked="attr.val.indexOf(tag.value) > -1"
              @change="
                (checked) => handleSearchTagChange(attr.key, tag, checked)
              "
            >
              {{ tag.label }}
            </a-checkable-tag>
            <a-form-item-rest
              v-if="Array.isArray(attr.val) && attr.val.length > 0"
            >
              <a-select
                v-model:value="attr.include"
                size="small"
                style="min-width: 160px; width: 100%"
                :options="[
                  { value: 'all', label: '包括全部' },
                  { value: 'one_of_all', label: '包括其中之一' },
                  { value: 'not_of_one', label: '不包括其中之一' },
                  { value: 'equal_all', label: '完全相同' },
                ]"
              />
            </a-form-item-rest>
          </template>
          <a-switch v-else v-model:checked="attr.val">
            <template #checkedChildren><CheckOutlined /></template>
            <template #unCheckedChildren><CloseOutlined /></template>
          </a-switch>
          <a-button
            size="small"
            v-if="
              attr.type === 'number' &&
              (attr.compare !== undefined || attr.val !== undefined)
            "
            @click="onResetSearchVal(attr)"
            >重置</a-button
          >
        </a-space>
      </a-form-item>
    </a-form>
  </a-drawer>
  <a-drawer
    title="参照列表"
    placement="right"
    :visible="referVisible"
    size="large"
    @close="closeReferDrawer"
    :mask="false"
    :maskClosable="false"
  >
    <template #extra>
      <a-button
        v-if="referList.length > 0"
        style="margin-right: 8px"
        @click="onRemoveAllRefer"
        >全部移除</a-button
      >
    </template>
    <a-list :data-source="referList" bordered>
      <template #renderItem="{ item }">
        <a-list-item :key="`a-${item.Key}`">
          <template #actions
            ><a @click="showReferChildrenDrawer(item)">展示内容</a
            ><a @click="onRemoveThisRefer(item)">移除</a></template
          >
          <a-list-item-meta>
            <template #title>
              <a @click="showReferChildrenDrawer(item)">{{
                `Id:${item.Id} Name:${item.Name}`
              }}</a>
            </template>
            <!-- <template #avatar>
              <a-avatar
                src="https://gw.alipayobjects.com/zos/rmsportal/BiazfanxmamNRoxxVxka.png"
              />
            </template> -->
          </a-list-item-meta>
          <div>{{ item.PathName }}</div>
        </a-list-item>
      </template>
    </a-list>
    <a-drawer
      v-model:visible="childrenReferVisible"
      :title="`Id:${referItem.Id} Name:${referItem.Name}`"
      :width="720"
      :mask="false"
      :maskClosable="false"
      :destroyOnClose="true"
    >
      <ItemDBForm
        :tableType="'view'"
        :formItemData="referItem"
        :formItemLabelCol="defaultKeyToConfig"
        :activeColKey="['1']"
        :labelCol="labelCol"
        :wrapperCol="wrapperCol"
        :scriptReadOnly="true"
        @show-ref-modal="() => {}"
        @tag-close="() => {}"
        @on-create-by-this="() => {}"
        @on-create="() => {}"
        @on-submit="() => {}"
        @on-reset="() => {}"
      />
    </a-drawer>
  </a-drawer>
  <a-modal
    ref="combineEditModalRef"
    v-model:visible="combineEditModalVisible"
    @ok="handleCombineEditRefOk"
    :afterClose="combineEditModalRefAfterClose"
    :width="800"
    :okText="'确认批量修改'"
    :cancelText="'取消'"
    :closable="false"
    :maskClosable="false"
    style="top: 25px"
  >
    <ItemDBForm
      :tableType="'combine-edit'"
      :formItemData="combineEditItem"
      :formItemLabelCol="combineEditKeyToConfig"
      :activeColKey="['1']"
      :labelCol="labelCol"
      :wrapperCol="wrapperCol"
      @show-ref-modal="showRefModal"
      @tag-close="() => {}"
      @on-create-by-this="() => {}"
      @on-create="() => {}"
      @on-submit="() => {}"
      @on-reset="() => {}"
    />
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
  watch,
  watchEffect,
  computed,
  nextTick,
  unref,
} from "vue"
import { useStore } from "vuex"
import { message, Upload, Table, notification } from "ant-design-vue"
import { getFileType } from "@/utils"
import { readYamlSync, saveYamlSync, parseItemDbYaml } from "@/utils/yaml"
import { useDraggable } from "@vueuse/core"
import { useFileEncoding } from "@/hooks/index"
import _ from "lodash"
import pingyin from "js-pinyin"
import ItemDBForm from "@/components/item/ItemDBForm.vue"
import ItemDBTable from "@/components/item/ItemDBTable.vue"
const path = window["path"]
const fs = window["fs"]
const __dirname = path.resolve(path.dirname(""))
pingyin.setOptions({ checkPolyphone: false, charCase: 1 })

const defaultKeys = [
  "Id",
  "AegisName",
  "Name",
  "Type",
  "SubType",
  "Buy",
  "Sell",
  "Weight",
  "Attack",
  "MagicAttack",
  "Defense",
  "Range",
  "Slots",
  "Jobs",
  "Classes",
  "Gender",
  "Locations",
  "WeaponLevel",
  "ArmorLevel",
  "EquipLevelMin",
  "EquipLevelMax",
  "Refineable",
  "Gradable",
  "View",
  "AliasName",
  "Flags",
  "Delay",
  "Stack",
  "NoUse",
  "Trade",
  "Script",
  "EquipScript",
  "UnEquipScript",
]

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
    ItemDBForm,
    ItemDBTable,
  },
  setup() {
    const store = useStore()
    const { state, getters } = store
    const fileEncoding = ref("AUTO")
    const { fileEncodingOptions } = useFileEncoding()
    const spinning = ref(false)
    const spinningTip = ref("正在加载中,请稍等...")
    const defaultDBFormRef = ref()
    let settingPath = path.resolve(__dirname, `./config/item_db_settings.json`)
    const settings = reactive(
      JSON.parse(fs.readFileSync(settingPath).toString())
    )
    const _locale = ref("zh-CN")
    const defaultKeyToConfig = reactive(new Map())
    const showKeyToConfig = reactive(new Map())
    const combineEditKeyToConfig = reactive(new Map())
    const baseConfigCopy = (map) => {
      map.set("Id", {
        labelColStyle: {
          class: "item-form",
          style: {
            width: "100px",
          },
        },
      })
      map.set("AegisName", {
        labelColStyle: {
          class: "item-form",
          style: {
            width: "100px",
          },
        },
      })
      map.set("Name", {
        labelColStyle: {
          class: "item-form",
          style: {
            width: "100px",
          },
        },
      })
      map.set("Type", {
        labelColStyle: {
          class: "item-form",
          style: {
            width: "100px",
          },
        },
      })
      map.set("SubType", {
        labelColStyle: {
          class: "item-form",
          style: {
            width: "100px",
          },
        },
      })
      map.set("Buy", {
        labelColStyle: {
          class: "item-form",
          style: {
            width: "100px",
          },
        },
      })
      map.set("Sell", {
        labelColStyle: {
          class: "item-form",
          style: { width: "60px" },
        },
      })
      map.set("Weight", {
        labelColStyle: {
          class: "item-form",
          style: { width: "61px" },
        },
      })
      map.set("Attack", {
        labelColStyle: {
          class: "item-form",
          style: {
            width: "100px",
          },
        },
      })
      map.set("MagicAttack", {
        labelColStyle: {
          class: "item-form",
          style: {
            width: "100px",
          },
        },
      })
      map.set("Defense", {
        labelColStyle: {
          class: "item-form",
          style: {
            width: "100px",
          },
        },
      })
      map.set("Range", {
        labelColStyle: {
          class: "item-form",
          style: {
            width: "100px",
          },
        },
      })
      map.set("Slots", {
        labelColStyle: {
          class: "item-form",
          style: {
            width: "100px",
          },
        },
      })
      map.set("Jobs", {
        labelColStyle: {
          class: "item-form",
          style: {
            width: "100px",
          },
        },
      })
      map.set("Classes", {
        labelColStyle: {
          class: "item-form",
          style: {
            width: "100px",
          },
        },
      })
      map.set("Gender", {
        labelColStyle: {
          class: "item-form",
          style: {
            width: "100px",
          },
        },
      })
      map.set("Locations", {
        labelColStyle: {
          class: "item-form",
          style: {
            width: "100px",
          },
        },
      })
      map.set("WeaponLevel", {
        labelColStyle: {
          class: "item-form",
          style: {
            width: "100px",
          },
        },
      })
      map.set("ArmorLevel", {
        labelColStyle: {
          class: "item-form",
          style: {
            width: "100px",
          },
        },
      })
      map.set("EquipLevel", {
        labelColStyle: {
          class: "item-form",
          style: {
            width: "100px",
          },
        },
      })
      map.set("EquipLevelMin", {
        labelColStyle: {
          class: "item-form",
          style: {
            width: "100px",
          },
        },
      })
      map.set("EquipLevelMax", {
        labelColStyle: {
          class: "item-form",
          style: {
            width: "100px",
          },
        },
      })
      map.set("Refineable", {
        labelColStyle: {
          class: "item-form",
          style: {
            width: "100px",
          },
        },
      })
      map.set("Gradable", {
        labelColStyle: {
          class: "item-form",
          style: {
            width: "100px",
          },
        },
      })
      map.set("View", {
        labelColStyle: {
          class: "item-form",
          style: {
            width: "100px",
          },
        },
      })
      map.set("AliasName", {
        labelColStyle: {
          class: "item-form",
          style: {
            width: "100px",
          },
        },
      })
      map.set("Flags", {
        labelColStyle: {
          class: "item-form",
          style: {
            width: "100px",
          },
        },
      })
      map.set("Delay", {
        labelColStyle: {
          class: "item-form",
          style: {
            width: "100px",
          },
        },
      })
      map.set("Stack", {
        labelColStyle: {
          class: "item-form",
          style: {
            width: "100px",
          },
        },
      })
      map.set("NoUse", {
        labelColStyle: {
          class: "item-form",
          style: {
            width: "100px",
          },
        },
      })
      map.set("Trade", {
        labelColStyle: {
          class: "item-form",
          style: {
            width: "100px",
          },
        },
      })
      map.set("Script", {
        labelColStyle: {
          class: "item-form",
          style: {
            width: "100px",
          },
        },
      })
      map.set("EquipScript", {
        labelColStyle: {
          class: "item-form",
          style: {
            width: "100px",
          },
        },
      })
      map.set("UnEquipScript", {
        labelColStyle: {
          class: "item-form",
          style: {
            width: "100px",
          },
        },
      })
    }
    baseConfigCopy(defaultKeyToConfig)
    baseConfigCopy(showKeyToConfig)
    baseConfigCopy(combineEditKeyToConfig)

    const defaultAttribute = reactive({
      Id: 0,
      AegisName: "",
      Name: "",
      Type: "",
      SubType: "",
      Buy: undefined,
      Sell: undefined,
      Weight: undefined,
      Attack: undefined,
      MagicAttack: undefined,
      Defense: undefined,
      Range: undefined,
      Slots: undefined,
      Jobs: [],
      Classes: [],
      Gender: [],
      Locations: [],
      WeaponLevel: undefined,
      EquipLevelMin: undefined,
      EquipLevelMax: undefined,
      Refineable: false,
      Gradable: false,
      View: undefined,
      AliasName: "",
      Flags: [],
      Delay: [],
      Stack: [],
      NoUse: [],
      Trade: [],
      Script: "",
      EquipScript: "",
      UnEquipScript: "",
    })

    const defaultViewTabContent = reactive({
      NewCreate: false,
      DefaultTab: true,
      Path: undefined,
      Key: "default",
      FormReset: false,
      SourceData: {},
      FormSetting: {},
      Watches: [],
    })

    Object.assign(defaultViewTabContent, defaultAttribute)

    const getChildOption = (childSource, key, showDetail = false) => {
      if (!childSource[key]) return undefined
      let value = key
      let label = key
      let type = childSource[key]["type"]
      let enum_val = childSource[key]["enum_val"]
      if (childSource[key]["i18n"] && childSource[key]["i18n"][_locale.value]) {
        label = childSource[key]["i18n"][_locale.value]
      }

      if (showDetail) {
        label = `${label}(${value}${
          enum_val !== undefined ? `,${enum_val}` : ""
        })`
      }
      let children = []
      if (type === "options") {
        children = []
        for (let optionKey of childSource[key]["options"]) {
          children.push(
            getChildOption(childSource[key]["options"], optionKey, showDetail)
          )
        }
      }
      return { value, label, children }
    }

    const getSettinsOption = (settings, settingName, showDetail = false) => {
      let result = []
      if (!settings || Object.keys(settings).length === 0) return result
      if (!settings[settingName] || !settings[settingName]["options"])
        return result
      let source = settings[settingName]["options"]
      let child = settings[settingName]["hasChild"]
      let keys = Object.keys(source)
      for (let key of keys) {
        let value = key
        let label = key
        let type = source[key]["type"]
        if (source[key]["i18n"] && source[key]["i18n"][_locale.value]) {
          label = source[key]["i18n"][_locale.value]
        }
        let enum_val = source[key]["enum_val"]
        let res = {}
        res.value = value
        res.label = label
        if (enum_val !== undefined) {
          res.enum_val = enum_val
        }
        if (showDetail) {
          res.label = `${res.label}(${res.value}${
            res.enum_val !== undefined ? `,${res.enum_val}` : ""
          })`
        }
        if (type === "option") {
          let cascad = getSettinsOption(source, key, showDetail)
          res.cascad = cascad
        }
        if (child && settings[child] && settings[child]["options"]) {
          let childOptions = settings[child]["options"]
          let childKeys = Object.keys(childOptions).filter((each) => {
            let parent = childOptions[each]["parent-from"]
            if (!parent) return true
            for (let p of parent) {
              if (res.value === p["Value"]) return true
            }
            return false
          })
          res.children = []
          childKeys.forEach((each) => {
            let children = getChildOption(childOptions, each, showDetail)
            res.children.push(children)
          })
        }
        result.push(res)
      }
      return result
    }

    const filterOption = (input, option) => {
      return (
        option.value.toLowerCase().indexOf(input.toLowerCase()) >= 0 ||
        option.label.toLowerCase().indexOf(input.toLowerCase()) >= 0
      )
    }

    const filterOptionWithEnumVal = (input, option) => {
      let _n_val = Number(input)
      if (Number.isNaN(_n_val)) {
        return filterOption(input, option)
      } else
        return (
          option.enum_val !== undefined &&
          (option.enum_val === _n_val ||
            `${option.enum_val}`.indexOf(input) === 0 ||
            (_n_val & option.enum_val) > 0)
        )
    }

    const setViewTabFormSetting = (targetItem) => {
      let optionsKeys = Object.keys(settings)
      for (let key of optionsKeys) {
        if (!settings[key] || settings[key]["type"] !== "option") continue
        let watchTo = settings[key]["watch"]
        if (!watchTo) {
          targetItem["FormSetting"][key] = getSettinsOption(settings, key, true)
        } else {
          targetItem["FormSetting"][key] = computed(() => {
            let result = []
            if (!settings[key]["options"]) return result
            let source = settings[key]["options"]
            let keys = Object.keys(source)
            keys = keys.filter((each) => {
              let parent = source[each]["parent-from"]
              if (!parent) return true
              for (let p of parent) {
                if (targetItem[p["Prop"]] === p["Value"]) return true
              }
              return false
            })
            for (let key of keys) {
              let value = key
              let label = key
              let enum_val = source[key]["enum_val"]
              if (source[key]["i18n"] && source[key]["i18n"][_locale.value]) {
                label = source[key]["i18n"][_locale.value]
              }
              label = `${label}(${value}${
                enum_val !== undefined ? `,${enum_val}` : ""
              })`
              result.push({ value, label })
            }
            return result
          })
          const _watch = watch(
            () => targetItem[watchTo],
            (newVal, oldVal) => {
              if (targetItem.FormReset) {
                targetItem.FormReset = false
                return
              }
              targetItem[key] =
                targetItem["FormSetting"][key][0] &&
                targetItem["FormSetting"][key][0]["value"]
                  ? targetItem["FormSetting"][key][0]["value"]
                  : undefined
            }
          )
          targetItem["Watches"].push(_watch)
        }
      }
    }

    setViewTabFormSetting(defaultViewTabContent)

    ////=================加载相关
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

    const loadItemDb = async (file) => {
      try {
        const newAdd = await loadDb(file, "ITEM_DB", "itemDB")
        if (Array.isArray(newAdd) && newAdd.length > 0) {
          let sum = newAdd.reduce((prev, next) => {
            return (prev && prev.count ? prev.count : 0) + next.count
          }, 0)
          message.success(
            `成功加载${newAdd[0].name}等${newAdd.length}个文件共[ ${sum} ]个道具`
          )
        }
        activeRightTabKey.value = itemDatas.length ? itemDatas[0].path : ""
      } catch (reject) {
        console.log(reject)
      } finally {
        spinning.value = false
      }
      return false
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
            let target = itemComboDatas.find((ic) => ic.path === path)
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

    ////=================Item和Record互换
    const copyFromRecord = (target, record) => {
      for (let key of defaultKeys) {
        let prop = record[key]
        if (Array.isArray(prop)) {
          target[key] = []
        } else if (typeof prop === "object") {
          target[key] = []
          if (Object.keys(prop).length) {
            for (let k2 in prop) {
              if (prop[k2] === true) {
                target[key].push(k2)
              } else if (Number.isInteger(prop[k2])) {
                target[key].push(`${k2}:${prop[k2]}`)
              }
            }
          }
        } else if (prop !== undefined) {
          target[key] = prop
        } else {
          let _type = typeof target[key]
          switch (_type) {
            case "object":
              if (Array.isArray(target[key])) {
                target[key] = []
              }
              break
            default:
              target[key] = prop
              break
          }
        }
      }
    }
    const itemToRecord = (item) => {
      let result = {}
      for (let key of defaultKeys) {
        if (Object.keys(item).includes(key)) {
          let prop = item[key]
          if (Array.isArray(prop)) {
            result[key] = {}
            for (let k2 of prop) {
              if (k2.indexOf(":") > -1) {
                let arr = k2.split(":")
                if (Number.isInteger(Number(arr[1]))) {
                  result[key][arr[0]] = Number(arr[1])
                } else {
                  result[key][arr[0]] = arr[1]
                }
              } else {
                result[key][k2] = true
              }
            }
          } else {
            result[key] = prop
          }
        }
      }
      return result
    }
    const copyFromItem = (target, item) => {
      for (let key in target) {
        if (!defaultKeys.includes(key)) continue
        target[key] = item[key]
      }
    }
    const searchResultToRecord = (searchResult) => {
      const { Id, FullPath } = searchResult
      if (itemDatas.length === 0) return
      let record = {}
      for (let item of itemDatas) {
        if (FullPath !== item.path) continue
        let dp = 0
        let index = _.findIndex(item.data, (o) => {
          if (o.Id === Id) {
            if (searchResult.DP === dp) {
              return true
            } else {
              dp++
              return false
            }
          }
        })
        if (index > -1) {
          record = item.data[index]
          break
        }
      }
      return record
    }

    const itemDatas = computed(() => getters["itemDB/getAllDataSource"]).value
    const itemComboDatas = computed(
      () => getters["itemComboDB/getAllDataSource"]
    ).value

    ////=================Tab相关
    const viewTabContent = reactive([defaultViewTabContent])
    const viewTabMode = ref("top")
    const activeViewTabKey = ref(defaultViewTabContent.Key)
    const viewTabChange = (val) => {
      let item = viewTabContent.find((it) => it.Key === val)
      if (!item) return
      for (let key of defaultKeys) {
        let typeInfo = typeof item[key]
        let diff = false
        if (
          val !== "default" &&
          item.SourceData &&
          Object.keys(item.SourceData).length
        ) {
          switch (typeInfo) {
            case "object":
              diff =
                JSON.stringify(item[key]) !==
                JSON.stringify(item.SourceData[key])
              break
            default:
              diff =
                item.SourceData && item.SourceData[key] === undefined
                  ? !(item[key] === "" || item[key] === undefined)
                  : item[key] !== item.SourceData[key]
              break
          }
        }

        if (diff) {
          //console.log(`Key:${key}内容与原来的不同`)
          if (showKeyToConfig.has(key)) {
            showKeyToConfig.get(key).labelColStyle.style.color =
              "rgba(228, 0, 255, 0.85)"
          }
        } else {
          if (showKeyToConfig.has(key)) {
            showKeyToConfig.get(key).labelColStyle.style.color =
              "rgba(0, 0, 0, 0.85)"
          }
        }
      }
    }
    const viewTabRemove = (targetKey) => {
      let _index = viewTabContent.findIndex(
        (viewItem) => viewItem.Key === targetKey
      )
      //第一个不能删除
      if (_index <= 0) return
      viewTabContent.splice(_index, 1)
      if (activeViewTabKey.value === targetKey) {
        let _cindex = Math.min(viewTabContent.length - 1, _index)
        activeViewTabKey.value = viewTabContent[_cindex].Key
      }
    }
    const activeColKey = ref(["1"])
    const onTabEdit = (targetKey) => {
      viewTabRemove(targetKey)
    }
    ////=================Table相关
    const activeRightTabKey = ref("")
    const activeRightSearchColKey = ref("3")
    const operationColums = [
      {
        title: "操作",
        key: "operation",
        fixed: "right",
        width: 60,
        func: "edit",
        text: "编辑",
      },
      {
        title: "操作",
        key: "operation",
        fixed: "right",
        width: 60,
        func: "refer",
        text: "参照",
      },
    ]
    const columns = reactive([
      {
        title: "Id",
        width: 80,
        dataIndex: "Id",
        fixed: "left",
        sorter: (a, b) => a.Id - b.Id,
      },
      {
        title: "Info",
        width: 150,
        dataIndex: "Name",
        fixed: "left",
        resizable: true,
        customRender: ({ text, record, index, column }) => {
          let type = record.Type ? record.Type.toLowerCase() : record.Type
          switch (type) {
            case "weapon":
            case "armor":
              text += `[${record.Slots >= 0 ? record.Slots : 0}]`
              break
          }
          return text
        },
      },
      {
        title: "Type",
        dataIndex: "Type",
        width: 80,
      },
      ...operationColums,
    ])

    ////=================Item Combo
    const itemComboInnerColumns = [
      {
        title: "Combo Items",
        width: 180,
        dataIndex: "Combo",
        fixed: "left",
        resizable: true,
        customRender: ({ text, record, index, column }) => {
          let { Combos } = record
          if (Array.isArray(Combos) && Combos.length > 0) {
            return Combos.reduce((prev, next) => {
              return prev + next.Combo
                ? next.Combo.filter(
                    (AegisName) => AegisName !== record.MainItem
                  )
                    .map((AegisName) => {
                      if (record.Items) {
                        let item = record.Items[AegisName]
                        if (item) {
                          return `${item.Name}(${AegisName})`
                        }
                      }
                      return AegisName
                    })
                    .join(",")
                : ""
            }, "- ")
          }
          return "Error"
        },
      },
      {
        title: "Script",
        width: 180,
        dataIndex: "Script",
      },
      // {
      //   title: "操作",
      //   width: 60,
      //   key: "operation",
      // },
    ]

    ////=================搜索
    const searchColumns = [
      {
        title: "Id",
        width: 80,
        dataIndex: "Id",
        fixed: "left",
        sorter: (a, b) => a.Id - b.Id,
      },
      {
        title: "Info",
        width: 150,
        dataIndex: "Name",
        fixed: "left",
        resizable: true,
        customRender: ({ text, record, index, column }) => {
          let type = record.Type ? record.Type.toLowerCase() : record.Type
          switch (type) {
            case "weapon":
            case "armor":
              text += `[${record.Slots >= 0 ? record.Slots : 0}]`
              break
          }
          return text
        },
      },
      {
        title: "Source",
        dataIndex: "PathName",
        width: 80,
      },
      ...operationColums,
    ]
    const searchSelectedRowKeys = ref([])
    const onSearchSelectChange = (changableRowKeys) => {
      searchSelectedRowKeys.value = changableRowKeys
    }
    const searchHasSelected = computed(
      () => searchSelectedRowKeys.value.length > 1
    )

    const searchItemFormRef = ref()
    const searchItem = reactive({})
    {
      let optionsKeys = Object.keys(settings)
      for (let key of optionsKeys) {
        if (settings[key]["noConditionSearch"] === true) continue
        if (settings[key]["watch"] !== undefined) continue
        let type = settings[key]["type"]
        searchItem[key] = {}
        searchItem[key]["key"] = key
        searchItem[key]["type"] = type
        searchItem[key]["prop"] = settings[key]["prop"]
        searchItem[key]["hasChild"] = settings[key]["hasChild"]
        searchItem[key]["watch"] = settings[key]["watch"]
        switch (type) {
          case "string":
            break
          case "number":
            break
          case "option":
            searchItem[key]["options"] = getSettinsOption(settings, key)
            searchItem[key].val = []
            searchItem[key].include = "all"
            break
          default:
            break
        }
      }
    }
    const handleSearchTagChange = (key, tag, checked) => {
      const item = searchItem[key]
      const nextSelectedTags = checked
        ? [...item.val, tag.value]
        : item.val.filter((t) => t !== tag.value)
      searchItem[key].val = nextSelectedTags
    }

    const onResetSearchVal = (attr) => {
      attr.compare = undefined
      attr.val = undefined
    }

    const activeRightColKey = ref("1")

    const formRef = ref()
    const createFormRef = ref()
    const createNewItem = reactive({})
    Object.assign(createNewItem, toRaw(defaultViewTabContent))
    const tagClose = (removeTag, item, tag) => {
      item[tag] = item[tag].filter((i) => i != removeTag)
    }
    const itemModalVisible = ref(false)
    const itemModalRefAfterClose = () => {}
    const onCreateByThis = (item) => {
      copyFromItem(createNewItem, item)
      createNewItem.FormSetting = item.FormSetting
      createNewItem.Path = item.Path
      createNewItem.SourceData = item.SourceData
      createNewItem.NewCreate = false
      createNewItem.DefaultTab = false
      itemModalVisible.value = true
    }
    const onCreate = () => {
      createNewItem.NewCreate = true
      createNewItem.DefaultTab = false
      itemModalVisible.value = true
    }
    const getPathFromRecrod = (record) => {
      let path = undefined
      if (record.FullPath && record.FullPath !== "") {
        path = record.FullPath
      } else if (record.Path && record.Path !== "") {
        path = record.Path
      }
      return path
    }
    const onAddRefer = (record) => {
      let fromPath = getPathFromRecrod(record) || activeRightTabKey.value
      if (
        _.findIndex(referList, {
          Path: fromPath,
          Id: record.Id,
        }) === -1
      ) {
        let key = fromPath + record.Id
        const item = Object.assign({}, defaultViewTabContent)
        const sourceData = Object.assign({}, defaultAttribute)
        copyFromRecord(item, record)
        copyFromRecord(sourceData, record)
        item.Path = fromPath
        item.Key = key
        item.SourceData = sourceData
        item.FormSetting = {}
        item.FormReset = false
        item.Watches = []
        referList.unshift(toRaw(item))
      }
    }
    //创建新道具或更新道具
    const handleItemRefFinish = () => {
      let { Id, AegisName, Path } = createNewItem
      //TODO 查找是否有同样Id或同样AegisName的
      let targetItemDataSource = itemDatas.find(
        (itemData) => itemData.path === Path && Array.isArray(itemData.data)
      )
      let diff = targetItemDataSource.data
        .filter((item) => item.Id === Id || item.AegisName === AegisName)
        .find((item) => item.Id !== Id || item.AegisName !== AegisName)
      if (diff) {
        message.warning(
          `追加失败!新道具 ID:${Id} AegisName:${AegisName} 于文件:${Path} 中 发现近似道具! Id,AegisName必须一样或必须不一样!`
        )
        return
      }
      createNewItem["Key"] = Path + Id
      const record = itemToRecord(createNewItem)
      const key = createNewItem["Key"]
      viewTabRemove(key)
      record.FormSetting = createNewItem.FormSetting
      record.Path = createNewItem.Path
      record.NewCreate = false
      record.DefaultTab = false
      record.Key = key
      updateOrSaveItem(record, createNewItem.Path, true)
      let newSource = {}
      Object.assign(newSource, defaultAttribute)
      Object.assign(newSource, record)
      let keys = Object.keys(newSource)
      for (let key of keys) {
        if (!defaultKeys.includes(key)) {
          delete newSource[key]
        }
      }
      record.SourceData = newSource
      onJoinViewTab(record)
      message.info(
        `成功追加新道具 ID:${record.Id} Name:${record.Name} 位于文件:${record.Path}末尾`
      )
      Object.assign(createNewItem, toRaw(defaultViewTabContent))
      itemModalVisible.value = false
      return
    }

    const updateOrSaveItem = (item, path, isNewCreate = false) => {
      for (let itemData of itemDatas) {
        if (
          !(
            itemData.path === path &&
            itemData.data &&
            Array.isArray(itemData.data)
          )
        )
          continue
        if (!isNewCreate) {
          for (let i = itemData.data.length - 1; i >= 0; i--) {
            let data = itemData.data[i]
            if (data.Id !== item.Id) continue
            for (let key of defaultKeys) {
              if (
                !item[key] ||
                (Array.isArray(item[key]) && item[key].length === 0) ||
                (!Array.isArray(item[key]) &&
                  typeof item[key] === "object" &&
                  Object.keys(item[key]).length === 0)
              ) {
                delete data[key]
              } else {
                data[key] = item[key]
              }
            }
            let newData = {}
            for (let key of defaultKeys) {
              if (data[key]) {
                newData[key] = data[key]
              }
              if (settings[key]) {
                if (newData[key] !== undefined) {
                  switch (settings[key]["type"]) {
                    case "text-string":
                      if (
                        typeof newData[key] === "string" &&
                        newData[key] !== "" &&
                        !newData[key].endsWith("\n")
                      ) {
                        newData[key] += "\n"
                      }
                      break
                    case "number":
                      if (
                        typeof newData[key] === "string" &&
                        newData[key] !== "" &&
                        !Number.isNaN(newData[key])
                      ) {
                        newData[key] = Number(newData[key])
                      }

                      break
                  }
                }
              }
            }
            itemData.data[i] = newData
            //只会保存到最后一个找到的上面
            break
          }
        } else {
          let newData = {}
          for (let key of defaultKeys) {
            newData[key] = item[key]
            if (
              !newData[key] ||
              (Array.isArray(newData[key]) && newData[key].length === 0) ||
              (!Array.isArray(item[key]) &&
                typeof item[key] === "object" &&
                Object.keys(item[key]).length === 0)
            ) {
              delete newData[key]
            }
            if (item["NewCreate"]) {
              if (newData[key] === "") {
                delete newData[key]
              }
              if (Array.isArray(newData[key]) && newData[key].length === 0) {
                delete newData[key]
              }
            }
            if (settings[key]) {
              if (newData[key] !== undefined) {
                switch (settings[key]["type"]) {
                  case "text-string":
                    if (
                      typeof newData[key] === "string" &&
                      newData[key] !== "" &&
                      !newData[key].endsWith("\n")
                    ) {
                      newData[key] += "\n"
                    }
                    break
                  case "number":
                    if (
                      typeof newData[key] === "string" &&
                      newData[key] !== "" &&
                      !Number.isNaN(newData[key])
                    ) {
                      newData[key] = Number(newData[key])
                    }
                    break
                }
              }
            }
          }
          itemData.data.push(newData)
        }
        let YAMLOBJECT = {
          Header: itemData.header,
          Body: itemData.data,
          Footer: itemData.footer,
        }
        saveYamlSync(path, YAMLOBJECT, itemData.encoding)
        store.commit(`itemDB/updateCaches`, path)
        refreshHistoryItem(item, path)
      }
    }
    const refreshHistoryItem = (item, path) => {
      if (!searchHistory || searchHistory.length === 0) return
      for (let history of searchHistory) {
        if (history.count === 0 || history.results.length === 0) continue
        let duplicateCheck = new Map()
        for (let result of history.results) {
          if (path !== result.FullPath) continue
          if (item.Id !== result.Id) continue
          let checkDp = 0
          if (duplicateCheck.has(result.Id)) {
            checkDp = duplicateCheck.get(result.Id) + 1
          } else {
            duplicateCheck.set(result.Id, 0)
          }
          if (result.DP !== undefined && checkDp !== result.DP) continue
          for (let key of defaultKeys) {
            result[key] = item[key]
          }
        }
      }
      for (let itemData of itemDatas) {
        if (
          !(
            itemData.path === path &&
            itemData.data &&
            Array.isArray(itemData.data)
          )
        )
          continue
        for (let i = itemData.data.length - 1; i >= 0; i--) {
          let data = itemData.data[i]
          if (data.Id !== item.Id) continue
          for (let key of defaultKeys) {
            if (
              !item[key] ||
              (!Array.isArray(item[key]) &&
                typeof item[key] === "object" &&
                Object.keys(item[key]).length === 0)
            ) {
              delete data[key]
            } else {
              data[key] = item[key]
            }
          }
          let newData = {}
          for (let key of defaultKeys) {
            if (data[key]) {
              newData[key] = data[key]
            }
            if (settings[key]) {
              if (newData[key] !== undefined) {
                switch (settings[key]["type"]) {
                  case "text-string":
                    if (
                      typeof newData[key] === "string" &&
                      newData[key] !== "" &&
                      !newData[key].endsWith("\n")
                    ) {
                      newData[key] += "\n"
                    }
                    break
                  case "number":
                    if (
                      typeof newData[key] === "string" &&
                      newData[key] !== "" &&
                      !Number.isNaN(newData[key])
                    ) {
                      newData[key] = Number(newData[key])
                    }
                    break
                }
              }
            }
          }
          itemData.data[i] = newData
          //只会保存到最后一个找到的上面
          break
        }
      }
    }

    const onSubmit = (item) => {
      let path = item.Path
      let record = itemToRecord(item)
      updateOrSaveItem(record, path)
      let newSource = {}
      Object.assign(newSource, defaultAttribute)
      Object.assign(newSource, item)
      let keys = Object.keys(newSource)
      for (let key of keys) {
        if (!defaultKeys.includes(key)) {
          delete newSource[key]
        }
      }
      item.SourceData = newSource
    }

    const onReset = (item) => {
      for (let key of defaultKeys) {
        if (Object.keys(item).includes(key)) {
          let prop = item.SourceData[key]
          if (Array.isArray(prop)) {
            item[key] = prop
          } else if (typeof prop === "object" && Object.keys(prop).length > 0) {
            item[key] = []
            for (let k2 in prop) {
              if (prop[k2] === true) {
                item[key].push(k2)
              } else if (Number.isInteger(prop[k2])) {
                item[key].push(`${k2}:${prop[k2]}`)
              }
            }
          } else {
            item[key] = prop
          }
        }
      }
      item.FormReset = true
      nextTick(() => {
        item.FormReset = false
      })
    }

    const formItemLayoutWithOutLabel = {
      wrapperCol: {
        xs: {
          span: 24,
          offset: 0,
        },
        sm: {
          span: 20,
          offset: 4,
        },
      },
    }

    const searchValue = ref()
    const lastSearched = reactive([])
    const searchHistory = reactive([])
    const onSearch = () => {
      if (!itemDatas || itemDatas.length === 0) return
      if (!searchValue.value) return
      const isId =
        searchValue.value && Number.isInteger(Number(searchValue.value))
      const val = isId ? Number(searchValue.value) : searchValue.value
      let searchKeys = []
      if (isId) {
        searchKeys.push("Id")
      } else {
        searchKeys.push("AegisName", "Name")
      }
      let now = new Date()
      const searchResult = {
        count: 0,
        val,
        date: `${now.toLocaleDateString()} ${now.toLocaleTimeString()}`,
        results: [],
      }
      const defaultObj = {
        Id: undefined,
        Name: "",
        PathName: "",
        FullPath: "",
        DP: 0,
        key: undefined,
      }
      for (let item of itemDatas) {
        if (item.data && Array.isArray(item.data)) {
          let duplicateCheck = new Map()
          for (let i = 0; i < item.data.length; i++) {
            let found = false
            let t_data = item.data[i]
            if (isId) {
              if (t_data.Id === val) {
                found = true
              }
            } else {
              try {
                if (val && typeof val === "string") {
                  let AegisName = "" + t_data.AegisName
                  let Name = "" + t_data.Name
                  let _val = val.toLowerCase()
                  if (AegisName.indexOf(val) > -1 || Name.indexOf(val) > -1) {
                    found = true
                  } else {
                    //当启用首字母拼音时
                    let full_p = pingyin.getFullChars(Name)
                    let firts_p = pingyin.getCamelChars(Name)
                    if (full_p.toLowerCase() !== Name.toLowerCase()) {
                      found =
                        full_p.indexOf(_val) > -1 || firts_p.indexOf(_val) > -1
                    }
                  }
                }
              } catch (error) {
                message.error(`查询时出现错误于ID:${t_data.Id}`)
              }
            }
            if (!found) continue
            let obj = Object.assign({}, defaultObj)
            for (let key of defaultKeys) {
              obj[key] = t_data[key]
            }
            obj.PathName = item.name
            obj.FullPath = item.path
            if (duplicateCheck.has(obj.Id)) {
              obj.DP = duplicateCheck.get(obj.Id) + 1
            }
            obj.key = `${item.path}|${obj.Id}|${obj.DP}`
            duplicateCheck.set(obj.Id, obj.DP)
            searchResult.count += 1
            searchResult.results.push(obj)
          }
        }
      }
      searchHistory.unshift(searchResult)
      if (searchHistory.length >= 10) {
        searchHistory.pop()
      }
      message.success(`本次查找已找到${searchResult.count}个结果`)
      activeRightColKey.value = "2"
      activeRightSearchColKey.value = "3"
    }

    const onConditionSearch = () => {
      drawVisible.value = false
      if (!itemDatas || itemDatas.length === 0) return
      spinning.value = true
      spinningTip.value = "正在搜索中,请稍等..."
      let keys = Object.keys(searchItem).filter(
        (key) =>
          searchItem[key].val !== undefined &&
          (Number.isInteger(searchItem[key].val)
            ? searchItem[key].compare !== undefined
            : true) &&
          (Array.isArray(searchItem[key].val)
            ? searchItem[key].val.length
            : true) &&
          (settings[key]["type"] === undefined ? searchItem[key].val : true)
      )
      let _val = keys
        .map((o) => {
          let _r = {}
          _r[o] = searchItem[o].val ? searchItem[o].val.toString() : ""
          return `${o}${
            searchItem[o].val
              ? (searchItem[o].compare ? searchItem[o].compare : ":") +
                (searchItem[o].include ? "[" : "") +
                searchItem[o].val.toString() +
                (searchItem[o].include
                  ? "] " + searchItem[o].include.toUpperCase()
                  : "")
              : ""
          }`
        })
        .toString()
      let now = new Date()
      const searchResult = {
        count: 0,
        val: _val,
        date: `${now.toLocaleDateString()} ${now.toLocaleTimeString()}`,
        results: [],
      }
      const defaultObj = {
        Id: undefined,
        Name: "",
        PathName: "",
        FullPath: "",
        DP: 0,
        key: undefined,
      }

      for (let item of itemDatas) {
        if (item.data && Array.isArray(item.data)) {
          let duplicateCheck = new Map()
          for (let i = 0; i < item.data.length; i++) {
            let flag = 1
            let t_data = item.data[i]
            for (let key of keys) {
              let type = settings[key]["type"]
              let compare = searchItem[key].compare
              let include = searchItem[key].include
              let val = searchItem[key].val
              let child = settings[key]["hasChild"]
              let prop = settings[key]["prop"]
              switch (type) {
                case "number":
                  {
                    switch (compare) {
                      case ">=":
                        flag &= t_data[key] >= val ? 1 : 0
                        break
                      case "<=":
                        flag &= t_data[key] <= val ? 1 : 0
                        break
                      case "=":
                        flag &= t_data[key] === val ? 1 : 0
                        break
                    }
                  }
                  break
                case "string":
                case "text-string":
                  switch (key) {
                    case "Name":
                      if (val !== undefined && val !== "") {
                        let _Name = "" + t_data.Name
                        let _val = val.toLowerCase()
                        let founds = []
                        founds.push(_Name.indexOf(val))
                        let full_p = pingyin.getFullChars(_Name)
                        let firts_p = pingyin.getCamelChars(_Name)
                        if (full_p.toLowerCase() !== _Name.toLowerCase()) {
                          let _v =
                            full_p.indexOf(_val) > -1 ||
                            firts_p.indexOf(_val) > -1
                              ? 0
                              : -1
                          founds.push(_v)
                        }
                        flag &= founds.includes(0) ? 1 : 0
                      }
                      break
                    default:
                      flag &=
                        t_data[key] !== undefined &&
                        t_data[key].indexOf(val) > -1
                          ? 1
                          : 0
                      break
                  }

                  break
                case "option":
                  if (prop === "single") {
                    flag &=
                      t_data[key] !== undefined && val.indexOf(t_data[key]) > -1
                        ? 1
                        : 0
                    if (child && val.length > 1) {
                      flag &=
                        t_data[key] !== undefined &&
                        val.indexOf(t_data[child]) > -1
                          ? 1
                          : 0
                    }
                  } else if (prop === "multiple") {
                    switch (include) {
                      case "all":
                        flag &=
                          t_data[key] !== undefined &&
                          _.intersection(val, Object.keys(t_data[key]))
                            .length >= val.length
                            ? 1
                            : 0
                        break
                      case "one_of_all":
                        flag &=
                          t_data[key] !== undefined &&
                          _.intersection(val, Object.keys(t_data[key]))
                            .length >= 1
                            ? 1
                            : 0
                        break
                      case "not_of_one":
                        flag &=
                          t_data[key] !== undefined &&
                          _.intersection(val, Object.keys(t_data[key]))
                            .length >= 1
                            ? 0
                            : 1
                        break
                      case "equal_all":
                        {
                          let _v = 0
                          flag &=
                            t_data[key] !== undefined &&
                            (_v = _.intersection(
                              val,
                              Object.keys(t_data[key])
                            ).length) &&
                            _v === val.length &&
                            _v === Object.keys(t_data[key])
                        }
                        break
                    }
                  }
                  break
                default:
                  flag &= t_data[key] === true ? 1 : 0
                  break
              }
            }
            if (!flag) continue
            let obj = Object.assign({}, defaultObj)
            for (let key of defaultKeys) {
              obj[key] = t_data[key]
            }
            obj.PathName = item.name
            obj.FullPath = item.path
            if (duplicateCheck.has(obj.Id)) {
              obj.DP = duplicateCheck.get(obj.Id) + 1
            }
            obj.key = `${item.path}|${obj.Id}|${obj.DP}`
            duplicateCheck.set(obj.Id, obj.DP)
            searchResult.count += 1
            searchResult.results.push(obj)
          }
        }
      }
      searchHistory.unshift(searchResult)
      if (searchHistory.length >= 6) {
        searchHistory.pop()
      }
      message.success(`本次查找已找到${searchResult.count}个结果`)
      activeRightColKey.value = "2"
      activeRightSearchColKey.value = "3"
      spinning.value = false
    }

    const onJoinViewTab = (record) => {
      let fromPath = getPathFromRecrod(record) || activeRightTabKey.value
      let key = fromPath + record.Id
      let index = _.findIndex(
        viewTabContent,
        (item) =>
          item.Path === fromPath &&
          item.Id === record.Id &&
          item.DefaultTab !== true
      )
      if (index > -1) {
        activeViewTabKey.value = key
        return
      }
      const obj = reactive(Object.assign({}, defaultViewTabContent))
      const sourceData = Object.assign({}, defaultAttribute)
      copyFromRecord(obj, record)
      copyFromRecord(sourceData, record)
      obj.Path = fromPath
      obj.Key = key
      obj.SourceData = sourceData
      obj.FormSetting = {}
      obj.FormReset = false
      obj.Watches = []
      obj.DefaultTab = false
      setViewTabFormSetting(obj)
      let _t = viewTabContent.shift()
      viewTabContent.unshift(obj)
      viewTabContent.unshift(_t)
      activeViewTabKey.value = key
      const _watch = watch(obj, (value) => {
        for (let key of defaultKeys) {
          let typeInfo = typeof value[key]
          let diff = false
          switch (typeInfo) {
            case "object":
              diff =
                JSON.stringify(value[key]) !==
                JSON.stringify(value.SourceData[key])
              break
            default:
              diff =
                value.SourceData[key] === undefined
                  ? !(value[key] === "" || value[key] === undefined)
                  : value[key] !== value.SourceData[key]
              break
          }
          if (diff) {
            //console.log(`Key:${key}内容与原来的不同`)
            if (showKeyToConfig.has(key)) {
              showKeyToConfig.get(key).labelColStyle.style.color =
                "rgba(228, 0, 255, 0.85)"
            }
          } else {
            if (showKeyToConfig.has(key)) {
              showKeyToConfig.get(key).labelColStyle.style.color =
                "rgba(0, 0, 0, 0.85)"
            }
          }
        }
      })
      obj.Watches.push(_watch)
    }

    const onJoinViewTabBySearch = (searchResult) => {
      const record = searchResultToRecord(searchResult)
      if (!record || Object.keys(record).length === 0) return
      onJoinViewTab(record)
    }

    const onReplaceView = (record) => {
      let fromPath = getPathFromRecrod(record) || activeRightTabKey.value
      let key = fromPath + record.Id
      let index = _.findIndex(
        viewTabContent,
        (item) =>
          item.Path === fromPath &&
          item.Id === record.Id &&
          item.DefaultTab !== true
      )
      if (index > -1) {
        activeViewTabKey.value = key
        return
      }
      if (
        viewTabContent[0].Path === fromPath &&
        viewTabContent[0].Id === record.Id
      ) {
        return
      }
      index = 0
      if (viewTabContent[index].Watches.length > 0) {
        viewTabContent[index].Watches.forEach((_watch) => _watch())
      }
      viewTabContent[index] = toRaw(defaultViewTabContent)
      copyFromRecord(viewTabContent[index], record)
      viewTabContent[index].DefaultTab = true
      viewTabContent[index].Key = "default"
      viewTabContent[index].Path = fromPath
      viewTabContent[index].FormSetting = {}
      viewTabContent[index].FormReset = false
      viewTabContent[index].Watches = []
      setViewTabFormSetting(viewTabContent[index])
      activeViewTabKey.value = viewTabContent[index].Key
      if (defaultDBFormRef.value && defaultDBFormRef.value[index]) {
        defaultDBFormRef.value[index].resetContent()
      }
    }
    const onReplaceViewBySearch = (searchResult) => {
      const record = searchResultToRecord(searchResult)
      if (!record || Object.keys(record).length === 0) return
      onReplaceView(record)
    }

    const diffChangeCount = (item) => {
      let count = 0
      for (let key of defaultKeys) {
        let typeInfo = typeof item[key]
        let diff = false
        switch (typeInfo) {
          case "object":
            diff =
              JSON.stringify(item[key]) !== JSON.stringify(item.SourceData[key])
            break
          default:
            diff =
              item.SourceData[key] === undefined
                ? !(item[key] === "" || item[key] === undefined)
                : item[key] !== item.SourceData[key]
            break
        }
        if (diff) {
          count++
        }
      }
      return count
    }

    const selectedTagItems = ref([])
    const tagModalRef = ref({
      Title: "Tags",
      Source: [],
      Key: "",
      Item: undefined,
    })
    const tagModalRefAddon = reactive([])
    const tagModalVisible = ref(false)
    const modalTitleRef = ref(null)

    const showRefModal = (item, key) => {
      tagModalVisible.value = true
      tagModalRef.value.Title = key
      tagModalRef.value.Item = item
      tagModalRef.value.Key = key
      item["FormSetting"][key] = ref(item["FormSetting"][key])
      tagModalRef.value.Source = Array.isArray(item["FormSetting"][key])
        ? item["FormSetting"][key]
        : []
      selectedTagItems.value = []
      if (Array.isArray(item[key])) {
        selectedTagItems.value = [...toRaw(item[key])]
      }
      tagModalVisible.value = true
    }

    const tagModalRefAfterClose = () => {
      selectedTagItems.value = []
      while (tagModalRefAddon.length) {
        tagModalRefAddon.pop()
      }
    }

    const handleTagRefOk = (e) => {
      let item = tagModalRef.value.Item
      let keys = toRaw(selectedTagItems.value)
      let _arr = ref([])
      for (let key of keys) {
        let index = _.findIndex(
          tagModalRefAddon,
          (o) => key.indexOf(o.key) > -1
        )
        if (index > -1) {
          let _addon = tagModalRefAddon[index]
          let realKey = _addon.key
          let val = _addon.val
          _arr.value.push(`${realKey}:${val}`)
        } else {
          _arr.value.push(key)
        }
        if (combineEditModalVisible.value) {
          delete item[`${tagModalRef.value.Key}_Comment`]
        }
      }
      item[tagModalRef.value.Key] = _arr
      tagModalVisible.value = false
    }

    watch(selectedTagItems, (newVal, oldVal) => {
      let key = toRaw(tagModalRef.value.Key)
      if (!settings || !settings[key] || !settings[key]["options"]) return
      let content = []
      while (tagModalRefAddon.length) {
        let temp = tagModalRefAddon.shift()
        if (
          _.findIndex(selectedTagItems, (o) => o.indexOf(temp.key) > -1) > -1
        ) {
          content.unshift(temp)
        }
      }
      while (content.length) {
        tagModalRefAddon.unshift(content.shift())
      }
      let hasKeys = tagModalRefAddon.map((o) => o.key)
      let nowKeys = [...newVal]

      let options = settings[key]["options"]
      let optionsKeys = Object.keys(options)
      for (let nowKey of nowKeys) {
        let realKey = nowKey
        if (_.findIndex(hasKeys, (o) => nowKey.indexOf(o) > -1) > -1) continue
        if (
          _.findIndex(optionsKeys, (o) => {
            if (nowKey.indexOf(o) > -1) {
              realKey = o
              return true
            } else return false
          }) === -1
        )
          continue
        let option = options[realKey]
        if (!option) continue
        let { type, i18n } = option
        let add = {}
        add.type = type
        add.key = realKey
        add.val = undefined
        add.label =
          i18n && i18n[_locale.value] ? i18n[_locale.value] : undefined
        let index = _.findIndex(selectedTagItems.value, (o) => o === nowKey)
        switch (type) {
          case "number":
            {
              let _arr = nowKey.split(":")
              add.key = _arr[0]
              if (_arr.length > 1) {
                add.val = Number(_arr[1])
              }
              tagModalRefAddon.push(add)
              selectedTagItems.value[index] = realKey
            }
            break
          case "string":
            {
              let _arr = nowKey.split(":")
              add.key = _arr[0]
              if (_arr.length > 1) {
                add.val = _arr[1]
              }
              tagModalRefAddon.push(add)
              selectedTagItems.value[index] = realKey
            }
            break
          case "option":
            {
              let _arr = nowKey.split(":")
              add.key = _arr[0]
              if (_arr.length > 1) {
                add.val = _arr[1]
              }
              add.options = []
              let _keys = Object.keys(option["options"])
              for (let key of _keys) {
                let value = key
                let label = key
                if (
                  option["options"][key]["i18n"] &&
                  option["options"][key]["i18n"][_locale.value]
                ) {
                  label = option["options"][key]["i18n"][_locale.value]
                }
                add.options.push({ value, label })
              }
              tagModalRefAddon.push(add)
              selectedTagItems[index] = realKey
            }
            break
          default:
            break
        }
      }
    })

    const setModalDraggable = (modal) => {
      const { x, y, isDragging } = useDraggable(modal)
      const startX = ref(0)
      const startY = ref(0)
      const startedDrag = ref(false)
      const transformX = ref(0)
      const transformY = ref(0)
      const preTransformX = ref(0)
      const preTransformY = ref(0)
      const dragRect = ref({
        left: 0,
        right: 0,
        top: 0,
        bottom: 0,
      })
      watch([x, y], () => {
        if (!startedDrag.value) {
          startX.value = x.value
          startY.value = y.value
          const bodyRect = document.body.getBoundingClientRect()
          const titleRect = modal.value.getBoundingClientRect()
          dragRect.value.right = bodyRect.width - titleRect.width
          dragRect.value.bottom = bodyRect.height - titleRect.height
          preTransformX.value = transformX.value
          preTransformY.value = transformY.value
        }

        startedDrag.value = true
      })
      watch(isDragging, () => {
        if (!isDragging) {
          startedDrag.value = false
        }
      })
      watchEffect(() => {
        if (startedDrag.value) {
          transformX.value =
            preTransformX.value +
            Math.min(
              Math.max(dragRect.value.left, x.value),
              dragRect.value.right
            ) -
            startX.value
          transformY.value =
            preTransformY.value +
            Math.min(
              Math.max(dragRect.value.top, y.value),
              dragRect.value.bottom
            ) -
            startY.value
        }
      })
      return { transformX, transformY }
    }
    const { transformX, transformY } = setModalDraggable(modalTitleRef)

    const tagTransformStyle = computed(() => {
      return {
        transform: `translate(${transformX.value}px, ${transformY.value}px)`,
      }
    })

    ////=================批量编辑
    const notEqualString = "(不一致)"
    const combineEditTargetItems = []
    const combineEdit = (keys) => {
      combineEditTargetItems.splice(0, combineEditTargetItems.length)
      for (let key of keys) {
        let _arr = key.split("|")
        if (_arr.length !== 3) continue
        let Id = Number(_arr[1])
        let Path = _arr[0]
        let DP = Number(_arr[2])
        let index = _.findIndex(
          viewTabContent,
          (item) => item.Path === Path && item.Id === Id
        )
        if (index > -1) {
          combineEditTargetItems.push(viewTabContent[index])
        } else {
          for (let itemData of itemDatas) {
            if (Path != itemData.path) continue
            let dp = 0
            let index = _.findIndex(itemData.data, (o) => {
              if (o.Id === Id) {
                if (DP === dp) {
                  return true
                } else {
                  dp++
                  return false
                }
              }
            })
            if (index > -1) {
              const item = Object.assign({}, defaultViewTabContent)
              copyFromRecord(item, itemData.data[index])
              item.Path = Path
              combineEditTargetItems.push(item)
              break
            }
          }
        }
      }
      if (combineEditTargetItems.length < 2) return
      combineEditModalVisible.value = true
      for (let key of defaultKeys) {
        if (key === "Id") {
          combineEditItem[key] = "(拒绝修改)"
        } else {
          let eo = {}
          eo[key] = combineEditTargetItems[0][key]
          let isEqual = _.every(combineEditTargetItems, eo)
          if (isEqual) {
            combineEditItem[key] = combineEditTargetItems[0][key]
          } else {
            switch (settings[key]["type"]) {
              case "option":
                if (settings[key]["prop"] === "multiple") {
                  combineEditItem[`${key}_Comment`] = notEqualString
                  combineEditItem.SourceData[`${key}_Comment`] =
                    combineEditItem[`${key}_Comment`]
                } else {
                  combineEditItem[key] = notEqualString
                }
                break
              default:
                combineEditItem[key] = notEqualString
                break
            }
          }
        }
        combineEditItem.SourceData[key] = combineEditItem[key]
      }
      checkCombinEditDiff(combineEditItem)
    }
    const activeCombineEditColKey = ref(["1"])
    const combineEditModalRef = ref()
    const combineEditFormRef = ref()
    const combineEditItem = reactive(toRaw(defaultAttribute))
    const checkCombinEditDiff = (value) => {
      for (let key of defaultKeys) {
        let typeInfo = typeof value[key]
        let diff = false
        switch (typeInfo) {
          case "object":
            diff =
              JSON.stringify(value[key]) !==
              JSON.stringify(value.SourceData[key])
            break
          default:
            diff =
              value.SourceData[key] === undefined
                ? !(value[key] === "" || value[key] === undefined)
                : value[key] !== value.SourceData[key]
            break
        }
        if (diff) {
          //console.log(`Key:${key}内容与原来的不同`)
          if (combineEditKeyToConfig.has(key)) {
            combineEditKeyToConfig.get(key).labelColStyle.style.color =
              "rgba(228, 0, 255, 0.85)"
          }
        } else {
          if (combineEditKeyToConfig.has(key)) {
            combineEditKeyToConfig.get(key).labelColStyle.style.color =
              "rgba(0, 0, 0, 0.85)"
          }
        }
      }
    }
    Object.assign(combineEditItem, defaultViewTabContent)
    setViewTabFormSetting(combineEditItem)
    {
      watch(combineEditItem, (value) => {
        checkCombinEditDiff(value)
      })
    }

    const combineEditModalVisible = ref(false)
    const handleCombineEditRefOk = () => {
      if (!combineEditTargetItems.length || !combineEditItem) return
      for (let key of defaultKeys) {
        if (key === "Id" || key === "key") continue
        switch (settings[key]["type"]) {
          case "option":
            if (settings[key]["prop"] === "multiple") {
              if (combineEditItem[`${key}_Comment`] === notEqualString) continue
            } else {
              if (combineEditItem[key] === notEqualString) continue
            }
            break
          default:
            if (combineEditItem[key] === notEqualString) continue
            break
        }
        combineEditTargetItems.forEach((item) => {
          item[key] = combineEditItem[key]
          if (item.SourceData) {
            item.SourceData[key] = item[key]
          }
        })
      }
      let results = []
      combineEditTargetItems.forEach((item) => {
        let path = item.Path
        let record = itemToRecord(item)
        try {
          updateOrSaveItem(record, path)
          results.push({
            Id: item.Id,
            Name: item.Name,
            Path: item.Path,
            Status: 0,
          })
        } catch (error) {
          results.push({
            Id: item.Id,
            Name: item.Name,
            Path: item.Path,
            Status: 1,
            Error: error,
          })
        }
      })
      results.forEach((result) => {
        let type = result.Status ? "error" : "success"
        let message = result.Status ? "修改失败" : "成功修改"
        let duration = result.Status ? 0 : 4
        let path = result.Path ? result.Path.split("\\").pop() : ""
        let description = `目标道具Id:${result.Id}\nName:${result.Name}\n位于:${path}`
        notification[type]({
          message,
          description,
          placement: "topLeft",
          style: { whiteSpace: "pre-wrap" },
          duration,
        })
      })
      combineEditModalVisible.value = false
    }
    const combineEditModalRefAfterClose = () => {
      for (let key of defaultKeys) {
        delete combineEditItem[`${key}_Comment`]
      }
      // if (
      //   combineEditItem &&
      //   combineEditItem.Watches &&
      //   combineEditItem.Watches.length
      // ) {
      //   combineEditItem.Watches.forEach((_watch) => _watch())
      // }
    }

    ////=================参照
    const drawVisible = ref(false)
    const showDrawer = () => {
      drawVisible.value = true
    }

    const onDrawClose = () => {
      drawVisible.value = false
    }

    const referVisible = ref(false)
    const childrenReferVisible = ref(false)
    const showReferDrawer = () => {
      referVisible.value = true
    }
    const closeReferDrawer = () => {
      referVisible.value = false
    }
    const formRefRefer = ref()
    const referItem = reactive(toRaw(defaultAttribute))
    Object.assign(referItem, defaultViewTabContent)
    setViewTabFormSetting(referItem)
    const referList = reactive([])
    const onRemoveAllRefer = () => {
      referList.splice(0, referList.length)
    }
    const showReferChildrenDrawer = (item) => {
      childrenReferVisible.value = true
      copyFromItem(referItem, item)
    }
    const onRemoveThisRefer = (item) => {
      let index = _.findIndex(referList, { Key: item.Key })
      if (index > -1) {
        referList.splice(index, 1)
      }
    }

    return {
      fileEncoding,
      fileEncodingOptions,
      spinning,
      spinningTip,
      defaultDBFormRef,
      settings,
      defaultKeyToConfig,
      showKeyToConfig,
      combineEditKeyToConfig,
      getSettinsOption,
      filterOption,
      filterOptionWithEnumVal,
      diffChangeCount,
      labelCol: {
        class: "item-form",
        style: {
          width: "100px",
        },
      },
      wrapperCol: {
        span: 14,
      },
      viewTabMode,
      activeViewTabKey,
      viewTabChange,
      viewTabRemove,
      onTabEdit,
      activeColKey,
      activeRightTabKey,
      activeRightSearchColKey,
      columns,
      itemComboInnerColumns,
      itemComboDatas,
      searchColumns,
      searchSelectedRowKeys,
      onSearchSelectChange,
      searchHasSelected,
      combineEdit,
      defaultViewTabContent,
      formRef,
      formItemLayoutWithOutLabel,
      itemDatas,
      viewTabContent,
      loadItemDb,
      loadItemCombo,
      tagClose,
      onCreateByThis,
      onCreate,
      onAddRefer,
      onSubmit,
      onReset,
      activeRightColKey,
      searchValue,
      lastSearched,
      searchHistory,
      onSearch,
      searchResultToRecord,
      copyFromRecord,
      itemToRecord,
      onJoinViewTab,
      onJoinViewTabBySearch,
      onReplaceView,
      onReplaceViewBySearch,
      tagModalRef,
      tagModalRefAddon,
      tagModalVisible,
      showRefModal,
      selectedTagItems,
      handleTagRefOk,
      tagModalRefAfterClose,
      modalTitleRef,
      tagTransformStyle,
      createFormRef,
      createNewItem,
      itemModalVisible,
      handleItemRefFinish,
      itemModalRefAfterClose,
      drawVisible,
      showDrawer,
      onConditionSearch,
      onDrawClose,
      searchItemFormRef,
      searchItem,
      handleSearchTagChange,
      onResetSearchVal,
      referVisible,
      childrenReferVisible,
      showReferDrawer,
      referList,
      onRemoveAllRefer,
      closeReferDrawer,
      showReferChildrenDrawer,
      onRemoveThisRefer,
      formRefRefer,
      referItem,
      activeCombineEditColKey,
      combineEditModalRef,
      combineEditFormRef,
      combineEditItem,
      combineEditModalVisible,
      handleCombineEditRefOk,
      combineEditModalRefAfterClose,
      notEqualString,
    }
  },
})
</script>
<style lang="scss" scoped>
.ant-layout-sider,
.ant-layout-header {
  color: #fff;
  // background: #7dbcea;
}
.tools {
  height: 100%;
}

.ant-form-item {
  margin-bottom: 8px;
}

.show-database-tab :deep(.ant-tabs-tab) {
  width: fit-content !important;
  max-width: fit-content !important;
  padding: 8px 12px !important;
}
.show-database-tab.ant-layout-sider {
  flex: 0 0 100% !important;
  width: fit-content !important;
  max-width: 900px !important;
}
.view-database-tab :deep(.ant-tabs-nav-operations) {
  background-color: rgb(255, 255, 255, 0.85);
}
</style>
<style lang="scss">
.ant-form-item-label.item-form > label {
  color: inherit !important;
}
.item-form > .ant-form-item-label {
  & > label {
    color: #fff;
  }
}
</style>

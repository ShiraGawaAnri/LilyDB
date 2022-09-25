<template>
  <a-layout style="max-width: 1600px">
    <a-layout-header class="tools" style="min-width: 1300px">
      <a-upload
        accept=".yml"
        v-model:file-list="fileList"
        :before-upload="beforeUpload"
        :showUploadList="false"
        action="https://www.mocky.io/v2/5cc8019d300000980a055e76"
      >
        <a-button :loading="spinning">
          <upload-outlined></upload-outlined>
          加载Item Db
        </a-button>
      </a-upload>
    </a-layout-header>
    <a-spin :tip="'正在加载中,请稍等...'" :spinning="spinning" size="large">
      <a-layout style="background: #001529">
        <a-layout-content
          style="min-width: 600px; width: 600px; max-width: 600px"
        >
          <a-divider />
          <!-- <a-radio-group v-model:value="viewTabMode" :style="{ marginBottom: '8px' }">
          <a-radio-button value="top">Horizontal</a-radio-button>
          <a-radio-button value="left">Vertical</a-radio-button>
        </a-radio-group> -->

          <a-tabs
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
              v-for="(item, index) of viewTabContent"
              :key="item.Key"
              :tab="item.DefaultTab ? `预览` : `${item.Name}`"
              :closable="!item.DefaultTab"
            >
              <a-form
                class="item-db-form"
                :ref="formRef"
                :model="item"
                :label-col="labelCol"
                :wrapper-col="wrapperCol"
                style="min-width: 600px"
              >
                <a-collapse
                  v-model:activeKey="activeColKey"
                  expand-icon-position="left"
                >
                  <a-collapse-panel key="1" header="Main Attribute">
                    <a-form-item label="ID">
                      <a-space :size="72">
                        <span>{{ item.Id }}</span>
                        <a-input
                          v-if="item.Path"
                          :value="item.Path"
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
                          :label-col="
                            KeyToConfig.get('AegisName').labelColStyle
                          "
                        >
                          <a-input
                            v-model:value="item.AegisName"
                            placeholder="AegisName" /></a-form-item
                      ></a-col>
                      <a-col :span="12"
                        ><a-form-item
                          class="short flex-label"
                          label="Name"
                          :label-col="KeyToConfig.get('Name').labelColStyle"
                        >
                          <a-input
                            v-model:value="item.Name"
                            placeholder="Name"
                          /> </a-form-item
                      ></a-col>
                    </a-row>
                    <a-row justify="start">
                      <a-col :span="12"
                        ><a-form-item
                          class="short"
                          label="Type"
                          :label-col="KeyToConfig.get('Type').labelColStyle"
                        >
                          <a-select
                            v-model:value="item.Type"
                            show-search
                            allowClear
                            placeholder="Select item type"
                            :options="item['FormSetting']['Type']"
                            :filter-option="filterOption"
                          ></a-select> </a-form-item
                      ></a-col>
                      <a-col :span="12"
                        ><a-form-item
                          class="short"
                          label="SubType"
                          :label-col="KeyToConfig.get('SubType').labelColStyle"
                        >
                          <a-select
                            v-model:value="item.SubType"
                            show-search
                            allowClear
                            placeholder="Select item subtype"
                            :options="item['FormSetting']['SubType']"
                            :filter-option="filterOption"
                          ></a-select> </a-form-item
                      ></a-col>
                    </a-row>
                    <a-row justify="start">
                      <a-col :span="8"
                        ><a-form-item
                          class="min-short"
                          label="Buy"
                          :label-col="KeyToConfig.get('Buy').labelColStyle"
                        >
                          <a-input-number
                            v-model:value="item.Buy"
                            placeholder=">= 0"
                            :allowClear="true"
                            :min="0"
                          /> </a-form-item
                      ></a-col>
                      <a-col :span="8"
                        ><a-form-item
                          class="min-short"
                          label="Sell"
                          :label-col="KeyToConfig.get('Sell').labelColStyle"
                        >
                          <a-input-number
                            v-model:value="item.Sell"
                            placeholder=">= 0"
                            :allowClear="true"
                            :min="0"
                          /> </a-form-item
                      ></a-col>
                      <a-col :span="8"
                        ><a-form-item
                          class="min-short"
                          label="Weight"
                          :label-col="KeyToConfig.get('Weight').labelColStyle"
                        >
                          <a-input-number
                            v-model:value="item.Weight"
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
                          :label-col="KeyToConfig.get('Attack').labelColStyle"
                        >
                          <a-input-number
                            v-model:value="item.Attack"
                            placeholder=">= 0"
                            :allowClear="true"
                            :min="0"
                          /> </a-form-item
                      ></a-col>
                      <a-col :span="12"
                        ><a-form-item
                          class="min-short"
                          label="MagicAttack"
                          :label-col="
                            KeyToConfig.get('MagicAttack').labelColStyle
                          "
                        >
                          <a-input-number
                            v-model:value="item.MagicAttack"
                            placeholder=">= 0"
                            :allowClear="true"
                            :min="0"
                          /> </a-form-item
                      ></a-col>
                    </a-row>

                    <a-form-item
                      class="min-short"
                      label="Defense"
                      :label-col="KeyToConfig.get('Defense').labelColStyle"
                    >
                      <a-input-number
                        v-model:value="item.Defense"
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
                          :label-col="KeyToConfig.get('Range').labelColStyle"
                        >
                          <a-input-number
                            v-model:value="item.Range"
                            placeholder=">= 0"
                            :allowClear="true"
                            :min="0"
                          /> </a-form-item
                      ></a-col>
                      <a-col :span="12"
                        ><a-form-item
                          class="min-short"
                          label="Slots"
                          :label-col="KeyToConfig.get('Slots').labelColStyle"
                        >
                          <a-input-number
                            v-model:value="item.Slots"
                            placeholder=">= 0"
                            :allowClear="true"
                            :min="0"
                          /> </a-form-item
                      ></a-col>
                    </a-row>

                    <a-form-item
                      label="Jobs"
                      :label-col="KeyToConfig.get('Jobs').labelColStyle"
                    >
                      <span v-if="!item.Jobs || item.Jobs.length === 0"
                        >全职业 或
                      </span>
                      <a-tag
                        v-else
                        closable
                        v-for="tag in item.Jobs"
                        :key="tag"
                        @close="tagClose(tag, item, 'Jobs')"
                      >
                        {{ tag }}
                      </a-tag>
                      <a-button
                        type="dashed"
                        shape="circle"
                        size="small"
                        style="margin-left: +4px"
                        @click="showRefModal(item, 'Jobs')"
                      >
                        <template #icon><PlusOutlined /></template>
                      </a-button>
                    </a-form-item>
                    <a-form-item
                      label="Classes"
                      :label-col="KeyToConfig.get('Classes').labelColStyle"
                    >
                      <span v-if="!item.Classes || item.Classes.length === 0"
                        >全阶级 或
                      </span>
                      <a-tag
                        v-else
                        closable
                        v-for="tag in item.Classes"
                        :key="tag"
                        @close="tagClose(tag, item, 'Classes')"
                      >
                        {{ tag }}
                      </a-tag>
                      <a-button
                        type="dashed"
                        shape="circle"
                        size="small"
                        style="margin-left: +4px"
                        @click="showRefModal(item, 'Classes')"
                      >
                        <template #icon><PlusOutlined /></template>
                      </a-button>
                    </a-form-item>
                    <a-form-item
                      label="Gender"
                      :label-col="KeyToConfig.get('Gender').labelColStyle"
                    >
                      <a-select
                        v-model:value="item.Gender"
                        show-search
                        allowClear
                        placeholder="Select gender"
                        :options="item['FormSetting']['Gender']"
                        :filter-option="filterOption"
                        style="width: 150px"
                      ></a-select>
                    </a-form-item>
                    <a-form-item
                      label="Locations"
                      :label-col="KeyToConfig.get('Locations').labelColStyle"
                    >
                      <span
                        v-if="!item.Locations || item.Locations.length === 0"
                        >未设定位置 或
                      </span>
                      <a-tag
                        v-else
                        closable
                        v-for="tag in item.Locations"
                        :key="tag"
                        @close="tagClose(tag, item, 'Locations')"
                      >
                        {{ tag }}
                      </a-tag>
                      <a-button
                        type="dashed"
                        shape="circle"
                        size="small"
                        style="margin-left: +4px"
                        @click="showRefModal(item, 'Locations')"
                      >
                        <template #icon><PlusOutlined /></template>
                      </a-button>
                    </a-form-item>
                    <a-form-item label="EquipLevel">
                      <a-input-group compact>
                        <a-input
                          v-model:value="item.EquipLevelMin"
                          style="width: 120px; text-align: center"
                          placeholder="EquipLevelMin"
                        />
                        <a-input
                          v-model:value="tval"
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
                          v-model:value="item.EquipLevelMax"
                          style="
                            width: 120px;
                            text-align: center;
                            border-left: 0;
                          "
                          placeholder="EquipLevelMax"
                        />
                      </a-input-group>
                    </a-form-item>
                    <a-form-item
                      label="Refineable"
                      :label-col="KeyToConfig.get('Refineable').labelColStyle"
                    >
                      <a-switch v-model:checked="item.Refineable">
                        <template #checkedChildren><check-outlined /></template>
                        <template #unCheckedChildren
                          ><close-outlined
                        /></template>
                      </a-switch>
                    </a-form-item>
                    <a-form-item
                      class="min-short"
                      label="View"
                      :label-col="KeyToConfig.get('View').labelColStyle"
                    >
                      <a-input
                        v-model:value="item.View"
                        placeholder=">= 0"
                        :allowClear="true"
                      />
                    </a-form-item>
                    <a-form-item
                      label="Flags"
                      :label-col="KeyToConfig.get('Flags').labelColStyle"
                    >
                      <span v-if="!item.Flags || item.Flags.length === 0"
                        >无约束 或
                      </span>
                      <a-tag
                        v-else
                        closable
                        v-for="tag in item.Flags"
                        :key="tag"
                        @close="tagClose(tag, item, 'Flags')"
                      >
                        {{ tag }}
                      </a-tag>
                      <a-button
                        type="dashed"
                        shape="circle"
                        size="small"
                        style="margin-left: +4px"
                        @click="showRefModal(item, 'Flags')"
                      >
                        <template #icon><PlusOutlined /></template>
                      </a-button>
                    </a-form-item>
                    <a-form-item
                      label="Delay"
                      :label-col="KeyToConfig.get('Delay').labelColStyle"
                    >
                      <span v-if="!item.Delay || item.Delay.length === 0"
                        >无使用延迟 或
                      </span>
                      <a-tag
                        v-else
                        closable
                        v-for="tag in item.Delay"
                        :key="tag"
                        @close="tagClose(tag, item, 'Delay')"
                      >
                        {{ tag }}
                      </a-tag>
                      <a-button
                        type="dashed"
                        shape="circle"
                        size="small"
                        style="margin-left: +4px"
                        @click="showRefModal(item, 'Delay')"
                      >
                        <template #icon><PlusOutlined /></template>
                      </a-button>
                    </a-form-item>
                    <a-form-item
                      label="Stack"
                      :label-col="KeyToConfig.get('Stack').labelColStyle"
                    >
                      <span v-if="!item.Stack || item.Stack.length === 0"
                        >不限制堆叠 或
                      </span>
                      <a-tag
                        v-else
                        closable
                        v-for="tag in item.Stack"
                        :key="tag"
                        @close="tagClose(tag, item, 'Stack')"
                      >
                        {{ tag }}
                      </a-tag>
                      <a-button
                        type="dashed"
                        shape="circle"
                        size="small"
                        style="margin-left: +4px"
                        @click="showRefModal(item, 'Stack')"
                      >
                        <template #icon><PlusOutlined /></template>
                      </a-button>
                    </a-form-item>
                    <a-form-item
                      label="NoUse"
                      :label-col="KeyToConfig.get('NoUse').labelColStyle"
                    >
                      <span v-if="!item.NoUse || item.NoUse.length === 0"
                        >不限制使用 或
                      </span>
                      <a-tag
                        v-else
                        closable
                        v-for="tag in item.NoUse"
                        :key="tag"
                        @close="tagClose(tag, item, 'NoUse')"
                      >
                        {{ tag }}
                      </a-tag>
                      <a-button
                        type="dashed"
                        shape="circle"
                        size="small"
                        style="margin-left: +4px"
                        @click="showRefModal(item, 'NoUse')"
                      >
                        <template #icon><PlusOutlined /></template>
                      </a-button>
                    </a-form-item>
                    <a-form-item
                      label="Trade"
                      :label-col="KeyToConfig.get('Trade').labelColStyle"
                    >
                      <span v-if="!item.Trade || item.Trade.length === 0"
                        >不限制物品移动 或
                      </span>
                      <a-tag
                        v-else
                        closable
                        v-for="tag in item.Trade"
                        :key="tag"
                        @close="tagClose(tag, item, 'Trade')"
                      >
                        {{ tag }}
                      </a-tag>
                      <a-button
                        type="dashed"
                        shape="circle"
                        size="small"
                        style="margin-left: +4px"
                        @click="showRefModal(item, 'Trade')"
                      >
                        <template #icon><PlusOutlined /></template>
                      </a-button>
                    </a-form-item>
                    <template #extra
                      ><setting-outlined @click="handleExpandClick"
                    /></template>
                  </a-collapse-panel>
                  <a-collapse-panel key="2" header="Script">
                    <a-form-item
                      label="Script"
                      :label-col="KeyToConfig.get('Script').labelColStyle"
                    >
                      <a-textarea
                        v-model:value="item.Script"
                        :auto-size="{ minRows: 10 }"
                        style="white-space: pre-wrap"
                      />
                    </a-form-item>
                    <template #extra
                      ><setting-outlined @click="handleExpandClick"
                    /></template>
                  </a-collapse-panel>
                  <a-collapse-panel key="3" header="EquipScript">
                    <a-form-item
                      label="EquipScript"
                      :label-col="KeyToConfig.get('EquipScript').labelColStyle"
                    >
                      <a-textarea
                        v-model:value="item.EquipScript"
                        :auto-size="{ minRows: 10 }"
                        style="white-space: pre-wrap"
                      />
                    </a-form-item>
                    <template #extra
                      ><setting-outlined @click="handleExpandClick"
                    /></template>
                  </a-collapse-panel>
                  <a-collapse-panel key="4" header="UnEquipScript">
                    <a-form-item
                      label="UnEquipScript"
                      :label-col="
                        KeyToConfig.get('UnEquipScript').labelColStyle
                      "
                    >
                      <a-textarea
                        v-model:value="item.UnEquipScript"
                        :auto-size="{ minRows: 10 }"
                        style="white-space: pre-wrap"
                      />
                    </a-form-item>
                    <template #extra
                      ><setting-outlined @click="handleExpandClick"
                    /></template>
                  </a-collapse-panel>
                </a-collapse>
                <br />
                <a-form-item
                  v-if="index === 0"
                  :wrapper-col="{ span: 14, offset: 4 }"
                >
                  <a-button
                    v-if="item.Id > 0"
                    type="primary"
                    @click="onCreateByThis(item)"
                    >以此为模板</a-button
                  >
                  <a-button style="margin-left: 10px" @click="onCreate()"
                    >创建新道具</a-button
                  >
                </a-form-item>
                <a-form-item
                  v-else-if="index > 0"
                  :wrapper-col="{ span: 14, offset: 4 }"
                >
                  <a-button type="primary" @click="onSubmit(item)"
                    >更新数据</a-button
                  >
                  <a-button style="margin-left: 10px" @click="onReset(item)"
                    >重置改动</a-button
                  >
                </a-form-item>
              </a-form></a-tab-pane
            >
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
                  <a-table
                    :columns="columns"
                    :data-source="itemDataBase.data"
                    :scroll="{ x: 200, y: 700 }"
                    :pagination="{
                      responsive: true,
                      hideOnSinglePage: true,
                      showQuickJumper:
                        itemDataBase.data && itemDataBase.data.length >= 2000,
                    }"
                    :customRow="rtCustomRow"
                  >
                    <template #bodyCell="{ column, text, record }">
                      <template v-if="column.key === 'operation'">
                        <a @click="onJoinViewTab(record)">{{
                          !text || "编辑"
                        }}</a>
                      </template>
                    </template>
                  </a-table>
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
                  <a-list
                    item-layout="horizontal"
                    :data-source="search.results"
                    :pagination="{
                      responsive: true,
                      hideOnSinglePage: true,
                      showQuickJumper:
                        search.results && search.results.length >= 2000,
                    }"
                  >
                    <template #renderItem="{ item }">
                      <a-list-item>
                        <template #actions>
                          <a
                            key="list-loadmore-more"
                            @click="onJoinViewTabBySearch(item)"
                            >加入编辑</a
                          >
                        </template>
                        <a-list-item-meta>
                          <template #title>
                            <a @click="onReplaceViewBySearch(item)">{{
                              `Id:${item.Id} Name:${item.Name}`
                            }}</a>
                          </template>
                          <!-- <template #avatar>
                          <a-avatar :src="item.picture.large" />
                        </template> -->
                        </a-list-item-meta>
                        <div>{{ item.PathName }}</div>
                      </a-list-item>
                    </template>
                  </a-list>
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
  >
    <a-select
      v-model:value="selectedTagItems"
      mode="multiple"
      :placeholder="`Select your ${tagModalRef.Title}`"
      style="width: 100%"
      :options="tagModalRef.Source"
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
          :filter-option="filterOption"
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
        :label-col="KeyToConfig.get('Id').labelColStyle"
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
        :label-col="KeyToConfig.get('AegisName').labelColStyle"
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
        :label-col="KeyToConfig.get('Name').labelColStyle"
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
            <template #checkedChildren><check-outlined /></template>
            <template #unCheckedChildren><close-outlined /></template>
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
</template>
<script>
import {
  SettingOutlined,
  UploadOutlined,
  PlusOutlined,
  PlusSquareTwoTone,
  CheckOutlined,
  CloseOutlined,
  SearchOutlined,
  PlusCircleTwoTone,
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
} from "vue"
import { message, Upload } from "ant-design-vue"
import { getFileType } from "@/utils"
import { readYamlSync, saveYamlSync, parseDbYaml_ItemDb } from "@/utils/yaml"
import { useDraggable } from "@vueuse/core"
import _ from "lodash"
const path = window["path"]
const fs = window["fs"]
const __dirname = path.resolve(path.dirname(""))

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
  "EquipLevelMin",
  "EquipLevelMax",
  "Refineable",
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
    SearchOutlined,
    PlusCircleTwoTone,
  },
  setup() {
    const spinning = ref(false)
    const spinningTip = ref("正在加载中,请稍等...")
    let settingPath = path.resolve(__dirname, `./config/item_db_settings.json`)
    const settings = reactive(
      JSON.parse(fs.readFileSync(settingPath).toString())
    )
    const _locale = ref("zh-CN")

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

    const getChildOption = (childSource, key) => {
      if (!childSource[key]) return undefined
      let value = key
      let label = key
      let type = childSource[key]["type"]
      if (childSource[key]["i18n"] && childSource[key]["i18n"][_locale.value]) {
        label = childSource[key]["i18n"][_locale.value]
      }
      let children = []
      if (type === "options") {
        children = []
        for (let optionKey of childSource[key]["options"]) {
          children.push(getChildOption(childSource[key]["options"], optionKey))
        }
      }
      return { value, label, children }
    }

    const getSettinsOption = (settings, settingName) => {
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
        let res = {}
        res.value = value
        res.label = label
        if (type === "option") {
          let cascad = getSettinsOption(source, key)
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
            let children = getChildOption(childOptions, each)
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

    const setViewTabFormSetting = (targetItem, targetViewTabContent) => {
      let optionsKeys = Object.keys(settings)
      for (let key of optionsKeys) {
        if (!settings[key] || settings[key]["type"] !== "option") continue
        let watchTo = settings[key]["watch"]
        if (!watchTo) {
          targetViewTabContent["FormSetting"][key] = getSettinsOption(
            settings,
            key
          )
        } else {
          targetViewTabContent["FormSetting"][key] = computed(() => {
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
              if (source[key]["i18n"] && source[key]["i18n"][_locale.value]) {
                label = source[key]["i18n"][_locale.value]
              }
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
          targetViewTabContent["Watches"].push(_watch)
        }
      }
    }

    setViewTabFormSetting(defaultViewTabContent, defaultViewTabContent)

    const itemDatas = reactive([])

    let viewTabContent = reactive([defaultViewTabContent])

    const viewTabMode = ref("top")
    const activeViewTabKey = ref(defaultViewTabContent.Key)
    const viewTabChange = (val) => {
      //console.log(val)
    }
    const viewTabRemove = (targetKey) => {
      let lastIndex = 0
      let index = 0
      viewTabContent.forEach((item, i) => {
        if (item.Key === targetKey) {
          lastIndex = i - 1
          index = i
        }
      })
      let contents = []
      while (index > 0) {
        contents.push(viewTabContent.shift())
        index--
        if (index == 0) {
          let lost = viewTabContent.shift()
          lost.Watches.forEach((_watch) => _watch())
        }
      }
      while (contents.length) {
        viewTabContent.unshift(contents.pop())
      }
      if (viewTabContent.length && activeViewTabKey.value === targetKey) {
        if (lastIndex >= 0) {
          activeViewTabKey.value = viewTabContent[lastIndex].Key
        } else {
          activeViewTabKey.value = viewTabContent[0].Key
        }
      }
    }

    const activeColKey = ref(["1"])

    const handleExpandClick = (event) => {
      // If you don't want click extra trigger collapse, you can prevent this:
      event.stopPropagation()
    }

    const onTabEdit = (targetKey) => {
      viewTabRemove(targetKey)
    }

    const activeRightTabKey = ref("")
    const activeRightSearchColKey = ref("3")
    const columns = [
      {
        title: "Id",
        width: 80,
        dataIndex: "Id",
        key: "Id",
        fixed: "left",
        sortOrder: true,
      },
      {
        title: "Info",
        width: 180,
        dataIndex: "Name",
        key: "Name",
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
        key: "Type",
        width: 80,
      },
      {
        title: "操作",
        key: "operation",
        fixed: "right",
        width: 60,
      },
    ]

    const activeRightColKey = ref("1")

    const fileList = ref([])

    const beforeUpload = (file) => {
      const isYML = getFileType(file.name).toLowerCase() == "yml"
      if (!isYML) {
        message.error(`${file.name} 只能读取 yml 文件`)
      }
      spinning.value = true
      spinningTip.value = "正在加载中,请稍等..."
      setTimeout(() => {
        const data = readYamlSync(file.path)
        if (!data) {
          message.error(`${file.name} 数据缺失`)
          spinning.value = false
          return false
        }
        const { Header, Footer } = data

        if (!data.Header || (!data.Body && !Footer)) {
          message.error(`${file.name} 数据缺失`)
          spinning.value = false
          return false
        }
        if (Header.Type !== "ITEM_DB") {
          message.error(`${file.name} Header中Type不是ITEM DB`)
          spinning.value = false
          return false
        }
        let prefix = file.path.replace(file.name, "").replaceAll("\\", "/")
        try {
          parseDbYaml_ItemDb(prefix, file.path, itemDatas)
        } catch (error) {
          message.error(
            `加载文件Prefix:${prefix},Path:${file.path}时,遇到预期外的错误${error},请上报给作者`,
            30
          )
        }

        activeRightTabKey.value = itemDatas.length ? itemDatas[0].path : ""
        spinning.value = false
      }, 100)
      return false
    }

    const formRef = ref()
    const createFormRef = ref()
    const createNewItem = reactive({})
    Object.assign(createNewItem, toRaw(defaultViewTabContent))

    const itemModalVisible = ref(false)

    const itemModalRefAfterClose = () => {}
    const onCreateByThis = (item) => {
      copyFromItem(createNewItem, item)
      createNewItem["FormSetting"] = item["FormSetting"]
      createNewItem["Path"] = item["Path"]
      createNewItem["SourceData"] = item["SourceData"]
      createNewItem["NewCreate"] = false
      createNewItem["DefaultTab"] = false

      itemModalVisible.value = true
    }
    const onCreate = () => {
      createNewItem["NewCreate"] = true
      createNewItem["DefaultTab"] = false
      itemModalVisible.value = true
    }

    const handleItemRefFinish = () => {
      itemModalVisible.value = false
      createNewItem["Key"] = createNewItem["Path"] + createNewItem["Id"]
      const record = itemToRecord(createNewItem)
      const key = createNewItem["Key"]
      viewTabRemove(key)
      record.FormSetting = createNewItem.FormSetting
      record.Path = createNewItem.Path
      record.NewCreate = false
      record.DefaultTab = false
      record.Key = key
      for (let itemData of itemDatas) {
        if (
          !(
            itemData.path === createNewItem.Path &&
            itemData.data &&
            Array.isArray(itemData.data)
          )
        )
          continue
        let item = {}
        for (let key of defaultKeys) {
          item[key] = record[key]
          if (item[key] === undefined || item[key] === 0) {
            delete item[key]
          }
          if (createNewItem["NewCreate"]) {
            if (item[key] === "") {
              delete item[key]
            }
            if (Array.isArray(item[key]) && item[key].length === 0) {
              delete item[key]
            }
          }
        }
        itemData.data.push(item)
        let YAMLOBJECT = {
          Header: itemData.header,
          Body: itemData.data,
          Footer: itemData.footer,
        }
        saveYamlSync(createNewItem.Path, YAMLOBJECT)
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
        return
      }
      message.warn(`追加新道具失败 ID:${record.Id} 目标:${record.Path}`)
      Object.assign(createNewItem, toRaw(defaultViewTabContent))
    }

    const onSubmit = (record) => {
      let path = record.Path
      let item = itemToRecord(record)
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
              item[key] === undefined ||
              item[key] === 0 ||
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
          }
          itemData.data[i] = newData
          //只会保存到最后一个找到的上面
          break
        }

        let YAMLOBJECT = {
          Header: itemData.header,
          Body: itemData.data,
          Footer: itemData.footer,
        }
        saveYamlSync(path, YAMLOBJECT)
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
      }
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
    const labelCol = reactive({
      class: "item-form",
      style: {
        width: "100px",
      },
    })
    const IdLabelColStyle = reactive({
      class: "item-form",
      style: {
        width: "100px",
      },
    })
    const AegisNameLabelColStyle = reactive({
      class: "item-form",
      style: {
        width: "100px",
      },
    })
    const NameLabelColStyle = reactive({
      class: "item-form",
      style: {
        width: "100px",
      },
    })
    const TypeLabelColStyle = reactive({
      class: "item-form",
      style: {
        width: "100px",
      },
    })
    const SubTypeLabelColStyle = reactive({
      class: "item-form",
      style: {
        width: "100px",
      },
    })
    const BuyLabelColStyle = reactive({
      class: "item-form",
      style: {
        width: "100px",
      },
    })
    const SellLabelColStyle = reactive({
      class: "item-form",
      style: { width: "60px" },
    })
    const WeightLabelColStyle = reactive({
      class: "item-form",
      style: { width: "61px" },
    })
    const AttackLabelColStyle = reactive({
      class: "item-form",
      style: {
        width: "100px",
      },
    })
    const MagicAttackLabelColStyle = reactive({
      class: "item-form",
      style: {
        width: "100px",
      },
    })
    const DefenseLabelColStyle = reactive({
      class: "item-form",
      style: {
        width: "100px",
      },
    })
    const RangeLabelColStyle = reactive({
      class: "item-form",
      style: {
        width: "100px",
      },
    })
    const SlotsLabelColStyle = reactive({
      class: "item-form",
      style: {
        width: "100px",
      },
    })
    const JobsLabelColStyle = reactive({
      class: "item-form",
      style: {
        width: "100px",
      },
    })
    const ClassesLabelColStyle = reactive({
      class: "item-form",
      style: {
        width: "100px",
      },
    })
    const GenderLabelColStyle = reactive({
      class: "item-form",
      style: {
        width: "100px",
      },
    })
    const LocationsLabelColStyle = reactive({
      class: "item-form",
      style: {
        width: "100px",
      },
    })
    const WeaponLevelLabelColStyle = reactive({
      class: "item-form",
      style: {
        width: "100px",
      },
    })
    const EquipLevelLabelColStyle = reactive({
      class: "item-form",
      style: {
        width: "100px",
      },
    })
    const EquipLevelMinLabelColStyle = reactive({
      class: "item-form",
      style: {
        width: "100px",
      },
    })
    const EquipLevelMaxLabelColStyle = reactive({
      class: "item-form",
      style: {
        width: "100px",
      },
    })
    const RefineableLabelColStyle = reactive({
      class: "item-form",
      style: {
        width: "100px",
      },
    })
    const ViewLabelColStyle = reactive({
      class: "item-form",
      style: {
        width: "100px",
      },
    })
    const AliasNameLabelColStyle = reactive({
      class: "item-form",
      style: {
        width: "100px",
      },
    })
    const FlagsLabelColStyle = reactive({
      class: "item-form",
      style: {
        width: "100px",
      },
    })
    const DelayLabelColStyle = reactive({
      class: "item-form",
      style: {
        width: "100px",
      },
    })
    const StackLabelColStyle = reactive({
      class: "item-form",
      style: {
        width: "100px",
      },
    })
    const NoUseLabelColStyle = reactive({
      class: "item-form",
      style: {
        width: "100px",
      },
    })
    const TradeLabelColStyle = reactive({
      class: "item-form",
      style: {
        width: "100px",
      },
    })
    const ScriptLabelColStyle = reactive({
      class: "item-form",
      style: {
        width: "100px",
      },
    })
    const EquipScriptLabelColStyle = reactive({
      class: "item-form",
      style: {
        width: "100px",
      },
    })
    const UnEquipScriptLabelColStyle = reactive({
      class: "item-form",
      style: {
        width: "100px",
      },
    })
    const KeyToConfig = reactive(new Map())
    KeyToConfig.set("Id", { labelColStyle: IdLabelColStyle })
    KeyToConfig.set("AegisName", { labelColStyle: AegisNameLabelColStyle })
    KeyToConfig.set("Name", { labelColStyle: NameLabelColStyle })
    KeyToConfig.set("Type", { labelColStyle: TypeLabelColStyle })
    KeyToConfig.set("SubType", { labelColStyle: SubTypeLabelColStyle })
    KeyToConfig.set("Buy", { labelColStyle: BuyLabelColStyle })
    KeyToConfig.set("Sell", { labelColStyle: SellLabelColStyle })
    KeyToConfig.set("Weight", { labelColStyle: WeightLabelColStyle })
    KeyToConfig.set("Attack", { labelColStyle: AttackLabelColStyle })
    KeyToConfig.set("MagicAttack", { labelColStyle: MagicAttackLabelColStyle })
    KeyToConfig.set("Defense", { labelColStyle: DefenseLabelColStyle })
    KeyToConfig.set("Range", { labelColStyle: RangeLabelColStyle })
    KeyToConfig.set("Slots", { labelColStyle: SlotsLabelColStyle })
    KeyToConfig.set("Jobs", { labelColStyle: JobsLabelColStyle })
    KeyToConfig.set("Classes", { labelColStyle: ClassesLabelColStyle })
    KeyToConfig.set("Gender", { labelColStyle: GenderLabelColStyle })
    KeyToConfig.set("Locations", { labelColStyle: LocationsLabelColStyle })
    KeyToConfig.set("WeaponLevel", {
      labelColStyle: WeaponLevelLabelColStyle,
    })
    KeyToConfig.set("EquipLevel", {
      labelColStyle: EquipLevelLabelColStyle,
    })
    KeyToConfig.set("EquipLevelMin", {
      labelColStyle: EquipLevelMinLabelColStyle,
    })
    KeyToConfig.set("EquipLevelMax", {
      labelColStyle: EquipLevelMaxLabelColStyle,
    })
    KeyToConfig.set("Refineable", { labelColStyle: RefineableLabelColStyle })
    KeyToConfig.set("View", { labelColStyle: ViewLabelColStyle })
    KeyToConfig.set("AliasName", { labelColStyle: AliasNameLabelColStyle })
    KeyToConfig.set("Flags", { labelColStyle: FlagsLabelColStyle })
    KeyToConfig.set("Delay", { labelColStyle: DelayLabelColStyle })
    KeyToConfig.set("Stack", { labelColStyle: StackLabelColStyle })
    KeyToConfig.set("NoUse", { labelColStyle: NoUseLabelColStyle })
    KeyToConfig.set("Trade", { labelColStyle: TradeLabelColStyle })
    KeyToConfig.set("Script", { labelColStyle: ScriptLabelColStyle })
    KeyToConfig.set("EquipScript", { labelColStyle: EquipScriptLabelColStyle })
    KeyToConfig.set("UnEquipScript", {
      labelColStyle: UnEquipScriptLabelColStyle,
    })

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
        DP: 0,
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
                let AegisName = "" + t_data.AegisName
                let Name = "" + t_data.Name
                if (AegisName.indexOf(val) > -1 || Name.indexOf(val) > -1) {
                  found = true
                }
              } catch (error) {
                message.error(`查询时出现错误于ID:${t_data.Id}`)
              }
            }
            if (!found) continue
            let obj = Object.assign({}, defaultObj)
            obj.Id = t_data.Id
            obj.Name = t_data.Name
            obj.PathName = item.name
            if (duplicateCheck.has(obj.Id)) {
              obj.DP = duplicateCheck.get(obj.Id) + 1
            }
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
    }

    const tagClose = (removeTag, item, tag) => {
      item[tag] = item[tag].filter((i) => i != removeTag)
    }

    const searchResultToRecord = (searchResult) => {
      const { Id, Name, PathName } = searchResult
      if (itemDatas.length === 0) return
      let record = {}
      for (let item of itemDatas) {
        if (PathName != item.name) continue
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

    const copyFromRecord = (target, record) => {
      for (let key in target) {
        if (key === "SourceData") continue
        if (Object.keys(target).includes(key)) {
          let prop = record[key]
          if (Array.isArray(prop)) {
            target[key] = []
          } else if (typeof prop === "object" && Object.keys(prop).length > 0) {
            target[key] = []
            for (let k2 in prop) {
              if (prop[k2] === true) {
                target[key].push(k2)
              } else if (Number.isInteger(prop[k2])) {
                target[key].push(`${k2}:${prop[k2]}`)
              }
            }
          } else {
            target[key] = prop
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

    const onJoinViewTab = (record) => {
      let key = activeRightTabKey.value + record.Id
      let index = _.findIndex(
        viewTabContent,
        (item) =>
          item.Path === activeRightTabKey.value &&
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
      obj.Path = activeRightTabKey
      obj.Key = key
      obj.SourceData = sourceData
      obj.FormSetting = {}
      obj.FormReset = false
      obj.Watches = []
      setViewTabFormSetting(obj, obj)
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
            if (KeyToConfig.has(key)) {
              KeyToConfig.get(key).labelColStyle.style.color =
                "rgba(228, 0, 255, 0.85)"
            }
          } else {
            if (KeyToConfig.has(key)) {
              KeyToConfig.get(key).labelColStyle.style.color =
                "rgba(0, 0, 0, 0.85)"
            }
          }
        }
      })
      obj.Watches.push(_watch)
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

    const onJoinViewTabBySearch = (searchResult) => {
      const record = searchResultToRecord(searchResult)
      if (!record || Object.keys(record).length === 0) return
      onJoinViewTab(record)
    }

    const rtCustomRow = (record) => {
      return {
        onClick: (event) => {
          if (event && event.srcElement.nodeName === "A") return
          onReplaceView(record)
        },
      }
    }
    const onReplaceView = (record) => {
      let key = activeRightTabKey.value + record.Id
      let index = _.findIndex(
        viewTabContent,
        (item) =>
          item.Path === activeRightTabKey.value &&
          item.Id === record.Id &&
          item.DefaultTab !== true
      )
      if (index > -1) {
        activeViewTabKey.value = key
        return
      }
      if (
        viewTabContent[0].Path === activeRightTabKey.value &&
        viewTabContent[0].Id === record.Id
      ) {
        return
      }
      index = 0
      if (viewTabContent[index].Watches.length > 0) {
        viewTabContent[index].Watches.forEach((_watch) => _watch())
      }
      viewTabContent[index] = defaultViewTabContent
      copyFromRecord(viewTabContent[index], record)
      viewTabContent[index].DefaultTab = true
      viewTabContent[index].Key = "default"
      viewTabContent[index].Path = activeRightTabKey.value
      viewTabContent[index].FormSetting = {}
      viewTabContent[index].FormReset = false
      viewTabContent[index].Watches = []
      setViewTabFormSetting(viewTabContent[index], viewTabContent[index])
      activeViewTabKey.value = viewTabContent[index].Key
    }
    const onReplaceViewBySearch = (searchResult) => {
      const record = searchResultToRecord(searchResult)
      if (!record || Object.keys(record).length === 0) return
      onReplaceView(record)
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

    const { x, y, isDragging } = useDraggable(modalTitleRef)

    const handleTagRefOk = (e) => {
      let index = _.findIndex(viewTabContent, { Key: activeViewTabKey.value })
      if (index > -1) {
        let item = viewTabContent[index]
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
        }
        item[tagModalRef.value.Key] = _arr
      }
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
        const titleRect = modalTitleRef.value.getBoundingClientRect()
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
    const tagTransformStyle = computed(() => {
      return {
        transform: `translate(${transformX.value}px, ${transformY.value}px)`,
      }
    })

    const drawVisible = ref(false)

    const showDrawer = () => {
      drawVisible.value = true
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
        DP: 0,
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
                  flag &=
                    t_data[key] !== undefined && t_data[key].indexOf(val) > -1
                      ? 1
                      : 0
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
            obj.Id = t_data.Id
            obj.Name = t_data.Name
            obj.PathName = item.name
            if (duplicateCheck.has(obj.Id)) {
              obj.DP = duplicateCheck.get(obj.Id) + 1
            }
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

    const onDrawClose = () => {
      drawVisible.value = false
    }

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

    return {
      spinning,
      spinningTip,
      settings,
      getSettinsOption,
      filterOption,
      KeyToConfig,
      IdLabelColStyle,
      AegisNameLabelColStyle,
      NameLabelColStyle,
      TypeLabelColStyle,
      SubTypeLabelColStyle,
      BuyLabelColStyle,
      SellLabelColStyle,
      WeightLabelColStyle,
      AttackLabelColStyle,
      MagicAttackLabelColStyle,
      DefenseLabelColStyle,
      RangeLabelColStyle,
      SlotsLabelColStyle,
      JobsLabelColStyle,
      ClassesLabelColStyle,
      GenderLabelColStyle,
      LocationsLabelColStyle,
      WeaponLevelLabelColStyle,
      EquipLevelLabelColStyle,
      EquipLevelMinLabelColStyle,
      EquipLevelMaxLabelColStyle,
      RefineableLabelColStyle,
      ViewLabelColStyle,
      AliasNameLabelColStyle,
      FlagsLabelColStyle,
      DelayLabelColStyle,
      StackLabelColStyle,
      NoUseLabelColStyle,
      TradeLabelColStyle,
      ScriptLabelColStyle,
      EquipScriptLabelColStyle,
      UnEquipScriptLabelColStyle,
      diffChangeCount,
      labelCol,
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
      handleExpandClick,
      defaultViewTabContent,
      formRef,
      formItemLayoutWithOutLabel,
      itemDatas,
      fileList,
      tval: undefined,
      viewTabContent,
      beforeUpload,
      tagClose,
      onCreateByThis,
      onCreate,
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
      rtCustomRow,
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
.item-db-form {
  max-width: 500px;
  .short {
    max-width: 300px;
  }
  .min-short {
    max-width: 250px;
  }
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
</style>
<style lang="scss">
.ant-form-item-label.item-form > label {
  color: inherit !important;
}
</style>

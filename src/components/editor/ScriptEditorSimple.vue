<template>
  <v-ace-editor
    v-model:value="editorContent"
    @init="editorInit"
    :theme="theme"
    :options="options"
    :lang="'javascript'"
    :min-lines="10"
    :style="editorStyle"
    :placeholder="editorPlaceholder"
  />
</template>

<script>
import { ref, toRaw, toRefs, watch } from "vue"
import { VAceEditor } from "vue3-ace-editor"
import { useStoreGetters } from "@/hooks/storeState"
import "./ace-config"

export default {
  components: {
    VAceEditor,
  },
  props: {
    content: String,
    placeholder: String,
    style: String,
    fontSize: Number,
    tab: Number,
    softTab: Boolean,
    readOnly: Boolean,
  },
  emits: ["change"],
  setup(props, context) {
    const { getScriptEditor } = useStoreGetters("userSetting", [
      "getScriptEditor",
    ])
    const editor = ref()
    const data = []
    const editorInit = (e) => {
      editor.value = e
      let list =
        getScriptEditor.value?.bonus?.filter((item) => item.enable) || []
      e.completers.push({
        getCompletions: function (editor, session, pos, prefix, callback) {
          if (prefix.length === 0) {
            return callback(null, [])
          } else {
            return callback(null, list)
          }
        },
      })
      const appendSnippetText = ref("")
      if (getScriptEditor.value?.snippets?.length) {
        appendSnippetText.value = getScriptEditor.value.snippets.reduce(
          (prev, next) => {
            return (
              prev + `#${next.meta}\nsnippet ${next.caption}\n\t${next.value}\n`
            )
          },
          ""
        )
      }
      if (appendSnippetText.value.length) {
        e.addSnippet(appendSnippetText.value)
      }
    }
    const theme = ref("monokai")
    const lang = ref("javascript")
    const { content, placeholder, style, fontSize, readOnly, tab, softTab } =
      toRefs(props)
    const editorContent = ref(content.value)
    const editorPlaceholder = ref(placeholder.value)
    const editorStyle = ref(style.value)
    const options = ref({
      enableSnippets: true,
      enableLiveAutocompletion: true,
      enableBasicAutocompletion: true,
      fontSize: fontSize.value || 22,
      showPrintMargin: false,
      highlightActiveLine: true,
      enableEmmet: true,
      enableMultiselect: true,
      showFoldWidgets: true,
      fadeFoldWidgets: true,
      wrap: false,
      tabSize: tab.value,
      useSoftTabs: softTab.value,
      readOnly: readOnly.value,
    })
    watch(editorContent, () => {
      context.emit("change", editorContent)
    })
    const resetContent = (_content) => {
      editor.value.getSession().setValue(_content)
    }
    const refreshFontSize = (fontSize) => {
      editor.value.setFontSize(fontSize)
    }
    const refreshTabSize = (tabSize) => {
      editor.value.setOption("tabSize", tabSize)
    }
    const refreshUseSoftTabs = (softTab) => {
      editor.value.setOption("useSoftTabs", softTab)
    }
    return {
      editorInit,
      theme,
      lang,
      editorContent,
      editorPlaceholder,
      editorStyle,
      options,
      editor,
      resetContent,
      refreshFontSize,
      refreshTabSize,
      refreshUseSoftTabs,
    }
  },
}
</script>

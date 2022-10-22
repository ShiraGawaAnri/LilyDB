import { ref } from "vue"

export default function () {
  const fileEncodingOptions = [
    { value: "AUTO", label: "自动检测(默认-慢)" },
    { value: "GBK", label: "GBK(推荐-快)" },
    { value: "UTF-8", label: "UTF-8" },
    { value: "Big5", label: "Big5" },
  ]

  return { fileEncodingOptions }
}

import ace from "ace-builds"
ace.define(
  "ace/snippets/javascript.snippets",
  ["require", "exports", "module"],
  function (require, exports, module) {
    module.exports =
      "#if\nsnippet if\n\tif (${1:true}) {\n\t  ${0}\n\t}\n" +
      "#if ... else\nsnippet ife\n\tif (${1:true}) {\n\t  ${2}\n\t} else {\n\t  ${0}\n\t}\n" +
      "#switch\nsnippet switch\n\tswitch (${1:expression}) {\n\t  case '${3:case}':\n\t  \t${4:// code}\n\t  \tbreak;\n\t  ${5}\n\t  default:\n\t  \t${2:// code}\n\t}\n" +
      "#case\nsnippet case\n\tcase '${1:case}':\n\t  ${2:// code}\n\t  break;\n\t${3}\n\n" +
      "#while (...) {...}\nsnippet wh\n\twhile (${1:/* condition */}) {\n\t  ${0:/* code */}\n\t}\n" +
      "#do...while\nsnippet do\n\tdo {\n\t  ${2:/* code */}\n\t} while (${1:/* condition */});\n" +
      "#return\nsnippet ret\n\treturn ${1:result}\n"
  }
)

ace.define(
  "ace/snippets/javascript",
  ["require", "exports", "module", "ace/snippets/javascript.snippets"],
  function (require, exports, module) {
    "use strict"
    exports.snippetText = require("./javascript.snippets")
    exports.scope = "javascript"
  }
)
;(function () {
  ace.require(["ace/snippets/javascript"], function (m) {
    if (typeof module == "object" && typeof exports == "object" && module) {
      module.exports = m
    }
  })
})()

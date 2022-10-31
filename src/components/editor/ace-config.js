import ace from "ace-builds"

let modeJavascriptUrl = require("./mode-javascript")
ace.config.setModuleUrl("ace/mode/javascript", modeJavascriptUrl)

let snippetJavascriptUrl = require("./snippets")
ace.config.setModuleUrl("ace/snippets/javascript", snippetJavascriptUrl)

// import snippetJavascriptUrl from "ace-builds/src-noconflict/snippets/javascript"
// ace.config.setModuleUrl("ace/snippets/javascript", snippetJavascriptUrl)

import themeGithubUrl from "ace-builds/src-noconflict/theme-github"
ace.config.setModuleUrl("ace/theme/github", themeGithubUrl)

import themeChromeUrl from "ace-builds/src-noconflict/theme-chrome"
ace.config.setModuleUrl("ace/theme/chrome", themeChromeUrl)

import themeMonokaiUrl from "ace-builds/src-noconflict/theme-monokai"
ace.config.setModuleUrl("ace/theme/monokai", themeMonokaiUrl)

// import workerJavascriptUrl from "ace-builds/src-noconflict/worker-javascript"
// ace.config.setModuleUrl("ace/mode/javascript_worker", workerJavascriptUrl)

import "ace-builds/src-noconflict/ext-beautify"
import "./ext-language_tools"
import "ace-builds/src-noconflict/ext-searchbox"
import "ace-builds/src-noconflict/ext-emmet"
import "ace-builds/src-noconflict/ext-whitespace"
import "ace-builds/src-noconflict/ext-statusbar"

export default ace

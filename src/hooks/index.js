//import useState from "./useState"
// import useReducer from "./useReducer"
// import useReactive from "./useReactive"
import useFileEncoding from "./useFileEncoding"
import useBonusOptions from "./useBonusOptions"

export function checkType(data) {
  return Object.prototype.toString.call(data)
}

export { useFileEncoding, useBonusOptions }

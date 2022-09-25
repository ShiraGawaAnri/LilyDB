import { Ref, ref } from "vue"

const states: Ref[] = []
const stateSetters: Array<any> = []

let stateIndex: number = 0

function createState<T>(initalState: T, stateIndex: number) {
  const state = ref<T>(initalState)

  return states[stateIndex] !== undefined ? states[stateIndex] : state
}

function createStateSetters(stateIndex: number) {
  return function (newState: any) {
    if (typeof newState === "function") {
      states[stateIndex].value = newState(states[stateIndex])
    } else {
      states[stateIndex].value = newState
    }
  }
}

function useState<T>(initalState: T) {
  states[stateIndex] = createState(initalState, stateIndex)
  if (!stateSetters[stateIndex]) {
    stateSetters.push(createStateSetters(stateIndex))
  }

  const _state = states[stateIndex]
  const _setState = stateSetters[stateIndex]

  stateIndex++
  return [_state, _setState]
}

export default useState

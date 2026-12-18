import {packageIndex} from './tools/package-index.mjs'
// `--mode offline` keeps every lake in one script for the standalone page.
export default ({mode})=>({
  base:'./',
  plugins:mode==='offline'?[]:[packageIndex()],
  build:{chunkSizeWarningLimit:650,rolldownOptions:mode==='offline'?{output:{codeSplitting:false}}:{}}
})

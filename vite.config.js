// `--mode offline` keeps every lake in one script for the standalone page.
export default ({mode})=>({
  base:'./',
  build:{chunkSizeWarningLimit:650,rolldownOptions:mode==='offline'?{output:{codeSplitting:false}}:{}}
})

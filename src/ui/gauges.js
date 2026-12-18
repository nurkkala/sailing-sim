// Keep the actual instrument nodes so their controls and live readings survive reordering.
export function gaugePanel(saved,save){
 const strip=document.querySelector('.readouts'),list=document.getElementById('gaugeList')
 const gauges=new Map([...strip.children].map(el=>[el.querySelector('strong').id,el]))
 const defaults=[...gauges.keys()]
 let order,hidden
 function display(){
  let visible=false
  for(const id of order){
   const el=gauges.get(id)
   el.hidden=hidden.has(id)&&!el.classList.contains('shallow')
   if(!el.hidden)visible=true
  }
  strip.hidden=!visible
 }
 function render(){
  list.replaceChildren()
  for(const [i,id] of order.entries()){
   strip.append(gauges.get(id))
   const row=document.createElement('div'),label=document.createElement('label'),box=document.createElement('input')
   const name=id[0].toUpperCase()+id.slice(1)
   box.type='checkbox'
   box.checked=!hidden.has(id)
   box.onchange=()=>{
    if(box.checked)hidden.delete(id)
    else hidden.add(id)
    display()
    save()
   }
   label.append(box,name)
   row.append(label)
   for(const step of [-1,1]){
    const button=document.createElement('button'),next=i+step
    button.type='button'
    button.textContent=step<0?'↑':'↓'
    button.setAttribute('aria-label','Move '+name+(step<0?' up':' down'))
    button.disabled=!order[next]
    button.onclick=()=>{
     order.splice(next,0,...order.splice(i,1))
     render()
     const buttons=list.children[next].querySelectorAll('button')
     const same=buttons[step<0?0:1]
     if(same.disabled)list.children[next].querySelector('input').focus()
     else same.focus()
     save()
    }
    row.append(button)
   }
   list.append(row)
  }
  display()
 }
 function reset(){
  order=defaults.slice()
  hidden=new Set()
  render()
 }
 document.getElementById('resetGauges').onclick=()=>{reset();save()}
 if(saved){
  order=saved.order.slice()
  hidden=new Set(saved.hidden)
  render()
 }else reset()
 return {display,choice:()=>hidden.size||order.some((id,i)=>id!==defaults[i])?{order,hidden:[...hidden]}:undefined}
}

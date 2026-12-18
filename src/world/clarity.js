// Approximate optical ranges in metres for the artwork, not measured water quality.
const range={apostles:8,portage:2.5,harriet:4,dowling:2}
export function visibility(depth,lake){
 if(!Number.isFinite(depth)||depth<0||!Object.hasOwn(range,lake))return 0
 return Math.exp(-2*depth/range[lake])
}

// A world-aligned grid follows the boat. Only sample newly exposed cells as it moves.
export function bottomGrid(lake,sound){
 const size=33,step=5,half=(size-1)/2
 let x0,z0
 const previous=new Uint8Array(size*size)
 const data=new Uint8Array(size*size)
 function update(x,z){
  const left=Math.round(x/step)-half,top=Math.round(z/step)-half
  if(left===x0&&top===z0)return
  previous.set(data)
  for(let j=0;j<size;j++)for(let i=0;i<size;i++){
   const a=left+i-x0,b=top+j-z0
   data[j*size+i]=a>=0&&a<size&&b>=0&&b<size?previous[b*size+a]:
    Math.round(255*visibility(sound((left+i)*step,(top+j)*step),lake))
  }
  x0=left
  z0=top
  return [(left+half)*step,(top+half)*step,size*step]
 }
 return {size,data,update}
}


(() => {
  const N=5;
  const simples=[
    {name:"1",re:0.80,im:1.00},
    {name:"2",re:-0.20,im:1.25},
    {name:"3",re:0.35,im:1.10},
    {name:"4",re:-0.65,im:0.95},
    {name:"5",re:0.10,im:1.30}
  ];

  const objects=[];
  const idByIJ={};
  const x0=90,dx=165,y0=90,dy=92;
  for(let i=1;i<=N;i++){
    for(let j=i;j<=N;j++){
      const d=Array(N).fill(0);
      for(let k=i;k<=j;k++) d[k-1]=1;
      const id=d.join("");
      idByIJ[`${i},${j}`]=id;
      objects.push({id,label:`M[${i},${j}]`,nodeLabel:id,i,j,d,x:x0+(j-i)*dx,y:y0+(i-1)*dy});
    }
  }

  const edges=[];
  for(const v of objects){
    if(v.i>1) edges.push([v.id,idByIJ[`${v.i-1},${v.j}`]]);
    if(v.i<v.j) edges.push([v.id,idByIJ[`${v.i},${v.j-1}`]]);
  }

  function properSubdims(v){
    const out=[];
    for(let k=v.i+1;k<=v.j;k++){
      const d=Array(N).fill(0);
      for(let t=k;t<=v.j;t++) d[t-1]=1;
      out.push(d);
    }
    return out;
  }

  window.QUIVER_DATA={
    title:"A₅",
    subtitle:"Orientation: 1 → 2 → 3 → 4 → 5.",
    mainTitle:"Auslander–Reiten quiver",
    mode:"ar",
    viewBox:"30 40 940 520",
    underlyingQuiver:"1 → 2 → 3 → 4 → 5",
    note:"Complete AR quiver of <code>rep(A₅)</code> for the linear orientation.",
    simples,objects,edges,properSubdims,
    defaultSelected:idByIJ["1,5"]
  };
})();

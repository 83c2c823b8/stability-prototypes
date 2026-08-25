(() => {
  const N=3;
  const positions=[];
  for(let r=0;r<2;r++) for(let c=0;c<N;c++) positions.push([r,c]);

  const simples=[];
  for(let r=0;r<2;r++){
    for(let c=0;c<N;c++){
      const base=r===0?0.25:-0.25;
      simples.push({
        name:`${r===0?"x":"y"}${c+1}`,
        re:base+(c-(N-1)/2)*0.12,
        im:0.85+((c+r)%3)*0.18
      });
    }
  }

  function idx(r,c){ return r*N+c; }
  function leq(a,b){ return a[0]<=b[0]&&a[1]<=b[1]; }
  const arrows=[];
  for(let r=0;r<2;r++){
    for(let c=0;c<N;c++){
      if(c<N-1) arrows.push([[r,c],[r,c+1]]);
      if(r===0) arrows.push([[0,c],[1,c]]);
    }
  }
  function setFromMask(mask){
    const S=new Set();
    for(let i=0;i<2*N;i++) if(mask&(1<<i)) S.add(i);
    return S;
  }
  function rc(i){ return positions[i]; }
  function connected(S){
    if(S.size<=1) return true;
    const adj=new Map([...S].map(i=>[i,[]]));
    for(const [a0,b0] of arrows){
      const a=idx(...a0),b=idx(...b0);
      if(S.has(a)&&S.has(b)){adj.get(a).push(b);adj.get(b).push(a);}
    }
    const start=[...S][0],seen=new Set([start]),stack=[start];
    while(stack.length){
      const v=stack.pop();
      for(const w of adj.get(v)) if(!seen.has(w)){seen.add(w);stack.push(w);}
    }
    return seen.size===S.size;
  }
  function convex(S){
    const arr=[...S];
    for(const ia of arr) for(const ib of arr){
      const a=rc(ia),b=rc(ib);
      if(leq(a,b)){
        for(let iz=0;iz<positions.length;iz++){
          const z=rc(iz);
          if(leq(a,z)&&leq(z,b)&&!S.has(iz)) return false;
        }
      }
    }
    return true;
  }
  const raw=[];
  for(let mask=1;mask<(1<<(2*N));mask++){
    const S=setFromMask(mask);
    if(connected(S)&&convex(S)) raw.push(S);
  }
  raw.sort((A,B)=>A.size-B.size||[...A].join(",").localeCompare([...B].join(","),undefined,{numeric:true}));
  const objects=raw.map((S,i)=>({
    id:`I${i+1}`, label:`I${i+1}`, S, size:S.size,
    d:positions.map((_,j)=>S.has(j)?1:0)
  }));

  const bySize=new Map();
  for(const object of objects){
    if(!bySize.has(object.size)) bySize.set(object.size,[]);
    bySize.get(object.size).push(object);
  }
  for(const [size,group] of bySize){
    group.forEach((object,i)=>{
      object.x=110+(size-1)*175;
      object.y=90+i*88;
    });
  }
  const edges=[];
  for(const source of objects){
    for(const target of objects){
      if(target.size!==source.size+1) continue;
      if([...source.S].every(i=>target.S.has(i))) edges.push([source.id,target.id]);
    }
  }

  function successorClosed(T,S){
    for(const [a0,b0] of arrows){
      const a=idx(...a0),b=idx(...b0);
      if(S.has(a)&&S.has(b)&&T.has(a)&&!T.has(b)) return false;
    }
    return true;
  }
  function properSubdims(I){
    const arr=[...I.S],out=[],m=arr.length;
    for(let mask=1;mask<(1<<m)-1;mask++){
      const T=new Set();
      for(let j=0;j<m;j++) if(mask&(1<<j)) T.add(arr[j]);
      if(successorClosed(T,I.S)) out.push(positions.map((_,i)=>T.has(i)?1:0));
    }
    return out;
  }
  function supportText(d){
    return d.slice(N).map(x=>x?"●":"·").join(" ")+"\n"+
           d.slice(0,N).map(x=>x?"●":"·").join(" ");
  }
  function dimensionFormatter(d){
    return `(${d.slice(0,N).join("")}; ${d.slice(N).join("")})`;
  }

  window.QUIVER_DATA={
    title:"A₂ ⊗ A₃",
    subtitle:"Commutative ladder; displayed with the y-row above the x-row and vertical arrows pointing upward.",
    mainTitle:"Interval modules",
    mode:"cards",
    tabs:[
      {id:"cards",label:"Interval modules",title:"Interval modules"},
      {id:"ar",label:"AR quiver",title:"Auslander–Reiten quiver"}
    ],
    viewBox:"40 35 1000 560",
    maxSupport:2*N,
    underlyingQuiver:"y\u2081 \u2192 y\u2082 \u2192 y\u2083\n\u2191    \u2191    \u2191\nx\u2081 \u2192 x\u2082 \u2192 x\u2083",
    note:"<code>rep(A\u2082 \u2297 A\u2083)</code> is representation-finite. The AR tab shows the interval-module irreducible-inclusion prototype.",
    simples,objects,edges,properSubdims,supportText,dimensionFormatter,
    defaultSelected:objects[0]?.id
  };
})();

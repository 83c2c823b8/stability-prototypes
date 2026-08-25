
window.Stability = {
  cadd(a,b){ return {re:a.re+b.re, im:a.im+b.im}; },
  cscale(a,k){ return {re:a.re*k, im:a.im*k}; },
  phase(z){
    let a=Math.atan2(z.im,z.re);
    if(a<0) a+=2*Math.PI;
    return a/Math.PI;
  },
  zOfDim(d,simples){
    let z={re:0,im:0};
    d.forEach((n,i)=>{
      z=this.cadd(z,this.cscale(simples[i],n));
    });
    return z;
  },
  fmt(n){ return (Math.round(n*1000)/1000).toFixed(3); },
  phaseColor(p){
    const q=Math.max(0,Math.min(1,p));
    const hue=220-230*q;
    return `hsl(${hue} 76% 65%)`;
  },
  phaseColorLight(p){
    const q=Math.max(0,Math.min(1,p));
    const hue=220-230*q;
    return `hsl(${hue} 76% 88%)`;
  },
  evaluate(obj, simples, properSubsFn){
    const z=this.zOfDim(obj.d,simples), p=this.phase(z), eps=1e-10;
    const equal=[], destabilizing=[];
    for(const d of properSubsFn(obj)){
      const zy=this.zOfDim(d,simples), py=this.phase(zy);
      const item={d,z:zy,p:py};
      if(py>p+eps) destabilizing.push(item);
      else if(Math.abs(py-p)<=eps) equal.push(item);
    }
    const status=destabilizing.length ? "unstable" : equal.length ? "strictly semistable" : "stable";
    return {z,p,status,equal,destabilizing};
  }
};

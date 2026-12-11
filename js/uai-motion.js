const reduceMotion=window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
if(!reduceMotion){
  const nodes=document.querySelectorAll(".uai-hero-content,.uai-hero-photo,.uai-home-heading,.uai-category,.uai-home-product,.card-produto,.card-restaurante,.hero-explorar,.hero-interno");
  const reveal=node=>{
    if(typeof node.animate==="function"){
      node.animate(
        [{opacity:0,transform:"translate3d(0,16px,0)"},{opacity:1,transform:"translate3d(0,0,0)"}],
        {duration:420,easing:"cubic-bezier(.2,.65,.3,1)",fill:"both"}
      );
    }
  };
  if("IntersectionObserver" in window){
    const observer=new IntersectionObserver(entries=>{
      entries.forEach(entry=>{
        if(!entry.isIntersecting)return;
        reveal(entry.target);
        observer.unobserve(entry.target);
      });
    },{threshold:.08});
    nodes.forEach(node=>observer.observe(node));
  }else{
    nodes.forEach(reveal);
  }
}

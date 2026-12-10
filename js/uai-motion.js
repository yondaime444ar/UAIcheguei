import { animate } from "https://cdn.jsdelivr.net/npm/motion@15.0.2/+esm";
if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const nodes = document.querySelectorAll(".uai-hero-content,.uai-hero-photo,.uai-home-heading,.uai-category,.uai-home-product,.card-produto,.card-restaurante,.hero-explorar,.hero-interno");
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        animate(entry.target,{opacity:[0,1],y:[16,0]},{duration:.42,ease:"easeOut"});
        observer.unobserve(entry.target);
      });
    },{threshold:.08});
    nodes.forEach(node => observer.observe(node));
  } else animate(nodes,{opacity:[0,1],y:[16,0]},{duration:.42});
}
(() => {
"use strict";
const STORE={cart:"uaicheguei_cart_v1",orders:"uaicheguei_demo_orders_v1",lastOrder:"uaicheguei_demo_last_order_v1",theme:"uaicheguei_theme_v1"},FEE=410;
const PRODUCTS=[
{id:"x-bacon",name:"X-Bacon especial",category:"Lanches",price:2990,image:"../img/x-bacon.jpg",href:"x-bacon.html",description:"Hambúrguer com queijo, bacon e salada."},
{id:"calabresa",name:"Pizza de calabresa",category:"Pizzas",price:3990,image:"../img/pizza-calabresa.jpg",href:"calabresa.html",description:"Pizza com cobertura caprichada."},
{id:"macarrao",name:"Massa especial",category:"Massas",price:2590,image:"../img/macarrao.jpg",href:"detalhes.html?id=3",detailId:"3",description:"Macarrão com molho da casa."},
{id:"bolo-chocolate",name:"Bolo de chocolate",category:"Quitandas",price:1490,image:"../img/bolo-caseiro.jpg",href:"bolo-chocolate.html",description:"Sobremesa para adoçar o dia."},
{id:"hamburguer",name:"Hambúrguer artesanal",category:"Lanches",price:3090,image:"../img/hamburguer.jpg",href:"hamburguer.html",description:"Lanche com queijo e molho especial."},
{id:"marguerita",name:"Pizza marguerita",category:"Pizzas",price:3590,image:"../img/pizza-marguerita.jpg",href:"marguerita.html",description:"Queijo, tomate e manjericão."},
{id:"batata",name:"Batata frita",category:"Porções",price:1890,image:"../img/batata-frita.jpg",href:"batata.html",description:"Porção crocante para compartilhar."},
{id:"panqueca-doce",name:"Panqueca doce",category:"Sobremesas",price:2190,image:"../img/bolo-caseiro.jpg",href:"detalhes.html?id=8",detailId:"8",description:"Uma opção doce para acompanhar o dia."},
{id:"sushi",name:"Sushi especial",category:"Japonesa",price:4490,image:"../img/yakisoba.jpg",href:"detalhes.html?id=9",detailId:"9",description:"Opção ilustrativa de comida japonesa."},
{id:"salada",name:"Salada da casa",category:"Saudáveis",price:2390,image:"../img/galinhada.jpg",href:"detalhes.html?id=10",detailId:"10",description:"Salada ilustrativa do cardápio."},
{id:"frango-grelhado",name:"Frango grelhado",category:"Refeições",price:3190,image:"../img/galinhada.jpg",href:"detalhes.html?id=11",detailId:"11",description:"Refeição ilustrativa do cardápio."},
{id:"brownie",name:"Brownie de chocolate",category:"Sobremesas",price:1690,image:"../img/bolo-caseiro.jpg",href:"detalhes.html?id=12",detailId:"12",description:"Sobremesa de chocolate."},
{id:"tropeiro",name:"Feijão-tropeiro",category:"Comidas mineiras",price:2890,image:"../img/feijao-tropeiro.jpg",href:"tropeiro.html",description:"Prato tradicional mineiro."},
{id:"pao-queijo",name:"Pão de queijo",category:"Quitandas",price:1490,image:"../img/pao-de-queijo.jpg",href:"pao-queijo.html",description:"Quitanda mineira para qualquer hora."},
{id:"tutu",name:"Tutu de feijão",category:"Comidas mineiras",price:2790,image:"../img/tutu-de-feijao.jpg",href:"tutu.html",description:"Receita tradicional."},
{id:"galinhada",name:"Galinhada mineira",category:"Comidas mineiras",price:2990,image:"../img/galinhada.jpg",href:"galinhada.html",description:"Comida caseira com sabor de Minas."},
{id:"vaca-atolada",name:"Vaca atolada",category:"Comidas mineiras",price:3890,image:"../img/vaca-atolada.jpg",href:"vaca-atolada.html",description:"Prato mineiro tradicional."},
{id:"suco",name:"Suco natural",category:"Bebidas",price:990,image:"../img/suco-de-laranja.jpg",href:"suco.html",description:"Suco natural de laranja."},
{id:"limonada",name:"Limonada",category:"Bebidas",price:890,image:"../img/limonada.jpg",href:"limonada.html",description:"Limonada gelada."},
{id:"sorvete",name:"Sorvete de chocolate",category:"Sorvetes",price:1290,image:"../img/sorvete.jpg",href:"sorvete-chocolate.html",description:"Sobremesa gelada de chocolate."},
{id:"baunilha",name:"Sorvete de baunilha",category:"Sorvetes",price:1190,image:"../img/sorvete.jpg",href:"baunilha.html",description:"Sorvete de baunilha."},
{id:"acai-tigela",name:"Açaí na tigela",category:"Açaí",price:1990,image:"../img/acai.jpg",href:"acai-tigela.html",description:"Açaí servido na tigela."},
{id:"acai-frutas",name:"Açaí com frutas",category:"Açaí",price:2390,image:"../img/acai.jpg",href:"acai-frutas.html",description:"Açaí com frutas."},
{id:"macarrao-caseiro",name:"Macarrão ao molho",category:"Massas",price:2590,image:"../img/macarrao.jpg",href:"macarrao.html",description:"Macarrão ao molho da casa."},
{id:"espaguete",name:"Espaguete",category:"Massas",price:2790,image:"../img/macarrao.jpg",href:"espaguete.html",description:"Espaguete ao molho."},
{id:"bolo-fuba",name:"Bolo de fubá",category:"Quitandas",price:1190,image:"../img/bolo-caseiro.jpg",href:"bolo-fuba.html",description:"Bolo caseiro de fubá."},
{id:"batata-porcao",name:"Batata para compartilhar",category:"Porções",price:2490,image:"../img/batata-frita.jpg",href:"batata-porcao.html",description:"Porção de batata para compartilhar."}
];
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>Array.from(r.querySelectorAll(s));
const read=(k,d)=>{try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch{return d}};
const write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch{toast("Não foi possível salvar no navegador.");return false}};
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const norm=v=>String(v||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().trim();
const slug=v=>norm(v).replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
const money=v=>new Intl.NumberFormat("pt-BR",{style:"currency",currency:"BRL"}).format((Number(v)||0)/100);
const parseMoney=v=>{let x=String(v||"").replace(/[^\d,.]/g,"");if(x.includes(","))x=x.replace(/\./g,"").replace(",",".");const n=Number(x);return Number.isFinite(n)&&n>0?Math.round(n*100):0};
const inPages=()=>location.pathname.includes("/paginas/");
const pageHref=v=>inPages()?v:"paginas/"+v;
const imageHref=v=>inPages()?v:v.replace(/^\.\.\//,"");
const readCart=()=>{const v=read(STORE.cart,[]);return Array.isArray(v)?v.filter(x=>x&&x.id&&x.name&&Number(x.priceCents)>0).map(x=>({id:String(x.id),name:String(x.name),category:String(x.category||"Produto"),priceCents:Math.round(Number(x.priceCents)),image:String(x.image||"../img/logo.png"),qty:Math.max(1,Math.min(99,Math.floor(Number(x.qty)||1)))})):[]};
const saveCart=v=>{write(STORE.cart,v);badges()};
let toastTimer;
function toast(message){let e=$("#uai-toast");if(!e){e=document.createElement("div");e.id="uai-toast";e.className="uai-toast";e.setAttribute("role","status");e.setAttribute("aria-live","polite");document.body.appendChild(e)}e.textContent=message;e.classList.add("is-visible");clearTimeout(toastTimer);toastTimer=setTimeout(()=>e.classList.remove("is-visible"),2500)}
function badges(){const n=readCart().reduce((s,x)=>s+x.qty,0);$('a[href*="carrinho.html"]')&&$$('a[href*="carrinho.html"]').forEach(a=>{let b=$(".uai-cart-badge",a);if(!b){b=document.createElement("span");b.className="uai-cart-badge";b.setAttribute("aria-label","itens no carrinho");a.appendChild(b)}b.textContent=n;b.hidden=!n})}
function theme(){
const root=document.documentElement,stored=read(STORE.theme,null),prefersDark=window.matchMedia?.("(prefers-color-scheme: dark)")?.matches;
const button=document.createElement("button");button.type="button";button.className="botao-tema-uai";button.title="Alternar tema claro e escuro";button.addEventListener("click",()=>apply(root.dataset.tema==="escuro"?"light":"dark",true));document.body.appendChild(button);
function apply(mode,persist=false){
const dark=mode==="dark";root.dataset.tema=dark?"escuro":"claro";root.style.colorScheme=dark?"dark":"light";document.body.classList.toggle("uai-dark",dark);
Array.from(document.querySelectorAll('img[src*="logo.png"],img[data-uai-logo]')).forEach(img=>{const src=img.getAttribute("src")||"";if(!img.dataset.uaiLogoLight&&/logo\.png/i.test(src)){img.dataset.uaiLogoLight=src.replace(/logo\.png/i,"logo-light.svg");img.dataset.uaiLogoDark=src.replace(/logo\.png/i,"logo-dark.svg")}const next=dark?img.dataset.uaiLogoDark:img.dataset.uaiLogoLight;if(next&&img.getAttribute("src")!==next)img.setAttribute("src",next)});img.dataset.uaiLogoDark=src.replace(/logo\.png/i,"logo-dark.svg")}const next=dark?img.dataset.uaiLogoDark:img.dataset.uaiLogoLight;if(next&&img.getAttribute("src")!==next)img.setAttribute("src",next)});
button.innerHTML=dark?'<span aria-hidden="true">☀</span>':'<span aria-hidden="true">☾</span>';button.setAttribute("aria-label",dark?"Ativar tema claro":"Ativar tema escuro");button.setAttribute("aria-pressed",String(dark));if(persist)write(STORE.theme,mode);
}
apply(stored==="dark"||stored==="light"?stored:(prefersDark?"dark":"light"));
}
function search(){const form=$(".cliente-busca"),input=$('input[type="search"]',form||document);if(!form||!input)return;let panel=$(".uai-search-results");if(!panel){panel=document.createElement("section");panel.className="uai-search-results";panel.hidden=true;panel.setAttribute("aria-live","polite");panel.innerHTML='<h2>Resultados da busca</h2><p class="uai-search-count"></p><div class="uai-search-grid"></div>';const h=$(".cliente-cabecalho");if(h)h.insertAdjacentElement("afterend",panel);else document.body.insertBefore(panel,document.body.firstChild)}
const items=PRODUCTS.slice();$$(".produto-categoria,.card-produto.card-link").forEach(card=>{const name=$("h2,h3",card)?.textContent.trim(),price=parseMoney($("strong",card)?.textContent),image=$("img",card)?.getAttribute("src"),href=card.getAttribute("href");if(name&&!items.some(p=>norm(p.name)===norm(name)))items.push({id:slug(name),name,category:"Cardápio",price,image:image||"../img/logo.png",href:href||"ofertas.html"})});
let fuse=window.Fuse?new window.Fuse(items,{keys:["name","category","description"],threshold:.38,ignoreLocation:true,minMatchCharLength:2}):null;
const run=()=>{const q=input.value.trim();if(q.length<2){panel.hidden=true;return}const hits=fuse?fuse.search(q).map(x=>x.item):items.filter(x=>norm(x.name+" "+x.category).includes(norm(q)));const found=hits.slice(0,6);$(".uai-search-count",panel).textContent=found.length?found.length+" resultado(s) para “"+q+"”":"Nenhum resultado. Tente outro nome ou categoria.";$(".uai-search-grid",panel).innerHTML=found.map(p=>'<a class="uai-search-card" href="'+esc(pageHref(p.href||"ofertas.html"))+'"><img src="'+esc(imageHref(p.image||"../img/logo.png"))+'" alt="" loading="lazy"><span><strong>'+esc(p.name)+'</strong><small>'+esc(p.category)+'</small><b>'+(p.price?money(p.price):"Ver cardápio")+'</b></span></a>').join("");panel.hidden=false};
input.addEventListener("input",run);form.addEventListener("submit",e=>{e.preventDefault();run();if(!panel.hidden)panel.scrollIntoView({behavior:"smooth",block:"nearest"})});if(!fuse){import("https://cdn.jsdelivr.net/npm/fuse.js@7.5.0/dist/fuse.mjs").then(module=>{const Fuse=module.default;fuse=new Fuse(items,{keys:["name","category","description"],threshold:.38,ignoreLocation:true,minMatchCharLength:2});if(input.value.trim().length>1)run()}).catch(()=>{})}const q=new URLSearchParams(location.search).get("busca");if(q){input.value=q;run()}}
function currentProduct(){const name=$("#detalhe-nome"),price=$("#detalhe-preco"),image=$("#detalhe-imagem");if(!name||!price||!image)return null;const n=name.textContent.trim(),p=parseMoney(price.textContent);if(!n||!p)return null;const match=PRODUCTS.find(x=>norm(x.name)===norm(n));return{id:match?.id||slug(n),name:n,category:$("#detalhe-categoria")?.textContent.trim()||match?.category||"Comida",priceCents:p,image:image.getAttribute("src")||"../img/logo.png"}}
function addProduct(p){const c=readCart(),old=c.find(x=>x.id===p.id);if(old)old.qty=Math.min(99,old.qty+1);else c.push({...p,qty:1});saveCart(c);toast(p.name+" foi adicionado ao carrinho.")}
function details(){if(location.pathname.endsWith("/detalhes.html")){const id=new URLSearchParams(location.search).get("id"),p=PRODUCTS.find(x=>x.detailId===id);if(p){const set=(s,v)=>{const n=$(s);if(n)n.textContent=v};set("#detalhe-nome",p.name);set("#nome-trilha",p.name);set("#detalhe-categoria",p.category.toUpperCase());set("#detalhe-resumo",p.description);set("#detalhe-preco",money(p.price));set("#detalhe-descricao",p.description);set("#detalhe-ingredientes","Consulte o restaurante sobre ingredientes e possíveis alergênicos.");const img=$("#detalhe-imagem");if(img){img.src=p.image;img.alt=p.name}}}
const p=currentProduct(),area=$(".detalhe-botoes")||$(".detalhe-info");if(!p||!area||$(".uai-add-cart",area))return;const b=document.createElement("button");b.type="button";b.className="uai-add-cart";b.textContent="Adicionar ao carrinho · "+money(p.priceCents);b.addEventListener("click",()=>addProduct(p));area.appendChild(b);const note=document.createElement("p");note.className="uai-demo-note";note.textContent="Carrinho salvo neste navegador. Não há cobrança nem envio de pedido real.";area.appendChild(note)}
function cartMarkup(c){if(!c.length)return'<section class="uai-cart-empty" style="grid-column:1/-1"><strong>Seu carrinho está vazio, uai!</strong><p>Escolha um prato no cardápio e adicione por aqui.</p><a href="ofertas.html">Explorar ofertas</a></section>';const count=c.reduce((s,x)=>s+x.qty,0),subtotal=c.reduce((s,x)=>s+x.priceCents*x.qty,0),rows=c.map(x=>'<article class="cp-produto"><img src="'+esc(x.image.startsWith("../img/")?x.image:"../img/logo.png")+'" alt="" loading="lazy"><div class="cp-produto-info"><h3>'+esc(x.name)+'</h3><p>'+esc(x.category)+'</p><div class="uai-cart-tools"><button class="uai-qty" type="button" data-cart-action="minus" data-id="'+esc(x.id)+'" aria-label="Diminuir quantidade">−</button><strong>'+x.qty+'</strong><button class="uai-qty" type="button" data-cart-action="plus" data-id="'+esc(x.id)+'" aria-label="Aumentar quantidade">+</button><button class="uai-remove" type="button" data-cart-action="remove" data-id="'+esc(x.id)+'">Remover</button></div></div><strong class="cp-valor">'+money(x.priceCents*x.qty)+'</strong></article>').join("");return'<section class="cp-painel cp-itens"><div class="cp-cabecalho"><h2>Produtos do carrinho</h2><span class="cp-contagem">'+count+' item(ns)</span></div><div class="cp-loja"><span class="cp-loja-icone">UA</span><div><strong>UAIcheguei</strong><small>Itens da demonstração</small></div></div>'+rows+'<a class="cp-adicionar" href="ofertas.html">+ Adicionar mais produtos</a></section><aside class="cp-painel cp-resumo"><h2>Resumo do pedido</h2><div class="cp-linha"><span>Subtotal ('+count+' itens)</span><strong>'+money(subtotal)+'</strong></div><div class="cp-linha"><span>Entrega (exemplo)</span><strong>'+money(FEE)+'</strong></div><div class="cp-divisor"></div><div class="cp-linha cp-total"><span>Total</span><strong>'+money(subtotal+FEE)+'</strong></div><a class="cp-botao" href="pagamento.html">Continuar para demonstração →</a><p class="cp-aviso">Carrinho salvo neste navegador. Nenhuma cobrança será feita.</p></aside>'}
function cart(){const layout=$(".cp-layout");if(!layout||!location.pathname.endsWith("/carrinho.html"))return;layout.innerHTML=cartMarkup(readCart());layout.addEventListener("click",e=>{const b=e.target.closest("[data-cart-action]");if(!b)return;const c=readCart(),item=c.find(x=>x.id===b.dataset.id);if(!item)return;if(b.dataset.cartAction==="plus")item.qty=Math.min(99,item.qty+1);if(b.dataset.cartAction==="minus")item.qty--;const next=b.dataset.cartAction==="remove"||item.qty<1?c.filter(x=>x.id!==item.id):c;saveCart(next);layout.innerHTML=cartMarkup(next)})}
function checkout(){if(!location.pathname.endsWith("/pagamento.html"))return;const area=$("#resumo-pagamento");if(!area)return;const c=readCart();if(!c.length){area.innerHTML='<p>Seu carrinho está vazio.</p><a class="uai-botao" href="ofertas.html">Voltar ao cardápio</a>';return}const subtotal=c.reduce((s,x)=>s+x.priceCents*x.qty,0),count=c.reduce((s,x)=>s+x.qty,0);area.innerHTML='<p><strong>Resumo da demonstração</strong></p>'+c.map(x=>'<div class="uai-linha"><span>'+esc(x.name)+' × '+x.qty+'</span><strong>'+money(x.priceCents*x.qty)+'</strong></div>').join("")+'<div class="uai-linha"><span>Entrega (exemplo)</span><strong>'+money(FEE)+'</strong></div><div class="uai-linha total"><span>Total</span><strong>'+money(subtotal+FEE)+'</strong></div><button class="uai-checkout-action" type="button" id="uai-confirm-order">Salvar pedido de demonstração</button>';
$("#uai-confirm-order").addEventListener("click",()=>{const name=$('input[name="nome"]')?.value.trim(),address=$('input[name="endereco"]')?.value.trim(),method=$('input[name="metodo"]:checked')?.value;if(!name||!address||!method){toast("Preencha nome, endereço e forma de pagamento para a demonstração.");return}const all=read(STORE.orders,[]),order={id:"DEMO-"+Date.now().toString().slice(-6),name,address,method,items:c,totalCents:subtotal+FEE,createdAt:new Date().toISOString()};all.unshift(order);write(STORE.orders,all);write(STORE.lastOrder,order);saveCart([]);location.href="confirmado.html"})}
function confirmation(){if(!location.pathname.endsWith("/confirmado.html"))return;const o=read(STORE.lastOrder,null),p=$("#confirmacao-texto");if(o&&p){p.textContent="Pedido "+o.id+" salvo nesta demonstração para "+o.name+". Itens: "+o.items.map(x=>x.name+" × "+x.qty).join(", ")+". Total ilustrativo: "+money(o.totalCents)+". Forma escolhida: "+o.method+".";const n=$(".uai-nota");if(n)n.textContent="Este pedido existe apenas neste navegador. Nenhuma loja recebeu o pedido e nenhum pagamento ou entrega foi realizado."}}
function orders(){if(!location.pathname.endsWith("/pedidos.html"))return;const list=$(".cp-lista"),data=read(STORE.orders,[]);if(!list||!Array.isArray(data)||!data.length)return;const old=list.innerHTML;list.innerHTML=data.map(o=>'<article class="cp-pedido"><div class="cp-pedido-corpo"><div class="cp-pedido-linha"><span class="cp-numero">PEDIDO '+esc(o.id)+'</span><span class="cp-status preparo">Demonstração local</span></div><h3>Pedido salvo neste navegador</h3><p>'+o.items.map(x=>esc(x.name)+" × "+x.qty).join(", ")+'</p><div class="cp-pedido-meta"><span>'+new Date(o.createdAt).toLocaleString("pt-BR")+'</span><strong>'+money(o.totalCents)+'</strong></div></div></article>').join("")+old}
function chartPanel(anchor,id,title,description,labels,values,type="line"){
if(!anchor||$(".uai-chart-panel",anchor.parentElement))return;
const panel=document.createElement("section");panel.className="uai-chart-panel";
panel.innerHTML='<h2>'+esc(title)+'</h2><p>'+esc(description)+'</p><div class="uai-chart-wrap"><canvas id="'+esc(id)+'" aria-label="'+esc(title)+'"></canvas></div>';
anchor.insertAdjacentElement("afterend",panel);
const canvas=$("#"+id);
if(window.Chart){
new Chart(canvas,{type,data:{labels,datasets:[{label:"Dados de demonstração",data:values,borderColor:"#FF6B00",backgroundColor:type==="line"?"rgba(255,107,0,.14)":"rgba(255,107,0,.72)",fill:type==="line",tension:.35,pointRadius:3,borderRadius:7}]},options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{display:false}},scales:{y:{beginAtZero:true,ticks:{precision:0}}}}});
return;
}
const draw=()=>{const ctx=canvas.getContext("2d");if(!ctx)return;const w=canvas.clientWidth||600,h=canvas.clientHeight||260,dpr=window.devicePixelRatio||1;canvas.width=w*dpr;canvas.height=h*dpr;ctx.scale(dpr,dpr);const max=Math.max(1,...values)*1.2,left=34,bottom=30,top=12,right=12,step=(w-left-right)/Math.max(1,values.length-1);ctx.font="11px Poppins, sans-serif";ctx.fillStyle="#667085";ctx.strokeStyle="#e7e9ed";ctx.lineWidth=1;for(let n=0;n<4;n++){const y=top+(h-top-bottom)*n/3;ctx.beginPath();ctx.moveTo(left,y);ctx.lineTo(w-right,y);ctx.stroke()}ctx.strokeStyle="#FF6B00";ctx.fillStyle="#FF6B00";ctx.lineWidth=3;ctx.beginPath();values.forEach((v,i)=>{const x=left+step*i,y=top+(h-top-bottom)*(1-v/max);i?ctx.lineTo(x,y):ctx.moveTo(x,y)});ctx.stroke();values.forEach((v,i)=>{const x=left+step*i,y=top+(h-top-bottom)*(1-v/max);ctx.beginPath();ctx.arc(x,y,4,0,Math.PI*2);ctx.fill();ctx.fillStyle="#667085";ctx.fillText(labels[i]||"",x-10,h-8);ctx.fillStyle="#FF6B00"})};draw();if("ResizeObserver" in window)new ResizeObserver(draw).observe(canvas.parentElement);
}
function adminChart(){
const path=location.pathname;
if(path.endsWith("/admin.html")){
const anchor=$(".uai-estatisticas");if(!anchor)return;
const orders=read(STORE.orders,[]),labels=["Seg","Ter","Qua","Qui","Sex","Sáb","Dom"];
const values=labels.map((_,index)=>orders.filter(order=>new Date(order.createdAt).getDay()===(index+1)%7).length);
chartPanel(anchor,"uai-admin-chart","Movimento da plataforma",orders.length?"Pedidos de demonstração salvos neste navegador.":"Indicadores fictícios para apresentar o painel; não representam vendas reais.",labels,orders.length?values:[8,12,9,16,13,20,15],"line");
}else if(path.endsWith("/restaurante.html")){
chartPanel($(".rp-numeros"),"uai-restaurant-chart","Resumo de pedidos","Dados ilustrativos do painel do restaurante.",["Seg","Ter","Qua","Qui","Sex","Sáb","Dom"],[5,8,6,9,7,11,8],"bar");
}else if(path.endsWith("/entregador.html")){
chartPanel($(".ent-resumo"),"uai-driver-chart","Entregas na semana","Dados ilustrativos; nenhuma entrega real é atribuída.",["Seg","Ter","Qua","Qui","Sex","Sáb","Dom"],[2,3,2,4,3,5,4],"bar");
}}
function embla(){const view=$(".uai-embla-viewport");if(!view||!window.EmblaCarousel)return;const api=window.EmblaCarousel(view,{align:"start",containScroll:"trimSnaps"});$("[data-uai-prev]")?.addEventListener("click",()=>api.scrollPrev());$("[data-uai-next]")?.addEventListener("click",()=>api.scrollNext())}
function setupIcons(){
const icons=[
['.cliente-acoes a[href*="carrinho.html"]','shopping-bag'],['.cliente-acoes a[href*="conta.html"]','user-round'],
['.cliente-menu a[href*="categorias.html"]','layout-grid'],['.cliente-menu a[href*="ofertas.html"]','tag'],
['.cliente-menu a[href*="restaurantes.html"]','store'],['.cliente-menu a[href*="pedidos.html"]','clipboard-list'],
['.adm-nav a[data-aba="dashboard"]','layout-dashboard'],['.adm-nav a[data-aba="pedidos"]','shopping-bag'],
['.adm-nav a[data-aba="clientes"]','users'],['.adm-nav a[data-aba="entregadores"]','bike'],
['.adm-nav a[data-aba="restaurantes"]','store'],['.adm-nav a[data-aba="produtos"]','utensils'],
['.adm-nav a[data-aba="cupons"]','ticket'],['.adm-nav a[data-aba="relatorios"]','chart-no-axes-combined'],
['.adm-nav a[data-aba="permissoes"]','settings']
];
icons.forEach(([selector,name])=>$$(selector).forEach(link=>{
if(!$('i[data-lucide]',link)){const icon=document.createElement("i");icon.setAttribute("data-lucide",name);icon.setAttribute("aria-hidden","true");icon.className="uai-inline-icon";link.insertBefore(icon,link.firstChild)}
}));
window.lucide?.createIcons?.();
}
function setupProductCardActions(){
$$(".produto-categoria,.card-produto.card-link").forEach(card=>{
let shell=card.parentElement?.classList.contains("uai-product-wrap")?card.parentElement:null;
if(!shell){shell=document.createElement("div");shell.className="uai-product-wrap";card.parentNode.insertBefore(shell,card);shell.appendChild(card)}
const name=$("h2,h3",card)?.textContent.trim();if(!name)return;
const price=parseMoney($(".valores strong",card)?.textContent||$("strong",card)?.textContent);
const match=PRODUCTS.find(item=>norm(item.name)===norm(name));
const label=$(".mini-label",card)?.textContent.trim();const category=!label||label.toUpperCase()==="CARDÁPIO"?match?.category||"Cardápio":label;
const image=$("img",card)?.getAttribute("src")||match?.image||"../img/logo.png";
const product={id:match?.id||slug(name),name,category,priceCents:price||match?.price||0,image,href:card.getAttribute("href")||match?.href||"ofertas.html"};
shell.dataset.uaiName=name;shell.dataset.uaiCategory=category;shell.dataset.uaiPrice=String(product.priceCents);
if(product.priceCents&&!$(".uai-quick-add",shell)){
const actions=document.createElement("div");actions.className="uai-card-actions";
const add=document.createElement("button");add.type="button";add.className="uai-quick-add";add.textContent="Adicionar";add.setAttribute("aria-label","Adicionar "+name+" ao carrinho");
add.addEventListener("click",event=>{event.preventDefault();event.stopPropagation();addProduct(product)});
const favorite=document.createElement("button");favorite.type="button";favorite.className="uai-favorite";favorite.setAttribute("aria-label","Salvar "+name+" nos favoritos");
const saved=read("uaicheguei_favorites_v1",[]);favorite.textContent=saved.includes(product.id)?"♥":"♡";favorite.setAttribute("aria-pressed",String(saved.includes(product.id)));
favorite.addEventListener("click",event=>{event.preventDefault();event.stopPropagation();const list=read("uaicheguei_favorites_v1",[]),index=list.indexOf(product.id);if(index>=0)list.splice(index,1);else list.push(product.id);write("uaicheguei_favorites_v1",list);favorite.textContent=index>=0?"♡":"♥";favorite.setAttribute("aria-pressed",String(index<0));toast(index>=0?"Removido dos favoritos.":"Adicionado aos favoritos.")});
actions.append(add,favorite);shell.appendChild(actions);
}
});
}
function setupCatalogControls(){
$$(".grade-promocoes,.grade-restaurantes-fixa,.grade-produtos,.grade-destaques-fixa").forEach(grid=>{
if(grid.dataset.uaiCatalogReady)return;grid.dataset.uaiCatalogReady="true";
const parent=grid.parentElement,cards=Array.from(grid.children);
cards.forEach((card,i)=>{
let shell=card.classList.contains("uai-product-wrap")?card:null;
if(!shell){shell=document.createElement("div");shell.className="uai-product-wrap";grid.insertBefore(shell,card);shell.appendChild(card)}
shell.dataset.uaiIndex=String(i);
if(!shell.dataset.uaiCategory)shell.dataset.uaiCategory=$(".mini-label",shell)?.textContent.trim()||"Outros";
if(!shell.dataset.uaiPrice){const price=parseMoney($(".valores strong",shell)?.textContent||$("strong",shell)?.textContent);shell.dataset.uaiPrice=String(price||0)}
});
const shells=()=>Array.from(grid.children).filter(node=>node.classList.contains("uai-product-wrap"));
const categories=[...new Set(shells().map(node=>node.dataset.uaiCategory).filter(Boolean))];
const toolbar=document.createElement("div");toolbar.className="uai-filter-toolbar";
const chips=document.createElement("div");chips.className="uai-filter-chips";
const controls=document.createElement("div");controls.className="uai-filter-sort";
const select=document.createElement("select");select.setAttribute("aria-label","Ordenar produtos");
select.innerHTML='<option value="default">Ordenar: recomendados</option><option value="low">Menor preço</option><option value="high">Maior preço</option><option value="name">Nome: A a Z</option>';
controls.appendChild(select);toolbar.append(chips,controls);parent.insertBefore(toolbar,grid);
const applyCategory=category=>{
$$("button",chips).forEach(button=>{const active=button.dataset.filter===category;button.classList.toggle("is-active",active);button.setAttribute("aria-pressed",String(active))});
shells().forEach(node=>{node.hidden=category!=="all"&&node.dataset.uaiCategory!==category});
const api=grid._uaiEmbla;if(api)api.reInit();
};
const makeChip=(label,value)=>{const button=document.createElement("button");button.type="button";button.textContent=label;button.dataset.filter=value;button.className="uai-filter-chip";button.setAttribute("aria-pressed",String(value==="all"));button.addEventListener("click",()=>applyCategory(value));chips.appendChild(button)};
makeChip("Todos","all");if(categories.length>1)categories.forEach(category=>makeChip(category,category));
select.addEventListener("change",()=>{
const all=shells(),mode=select.value;
all.sort((a,b)=>{
if(mode==="low")return Number(a.dataset.uaiPrice)-Number(b.dataset.uaiPrice);
if(mode==="high")return Number(b.dataset.uaiPrice)-Number(a.dataset.uaiPrice);
if(mode==="name")return a.dataset.uaiName?.localeCompare(b.dataset.uaiName||"","pt-BR")||0;
return Number(a.dataset.uaiIndex)-Number(b.dataset.uaiIndex);
}).forEach(node=>grid.appendChild(node));
if(grid._uaiEmbla)grid._uaiEmbla.reInit();
});
});
}
function setupCarousels(){
const views=[];$$(".uai-embla-viewport").forEach(view=>views.push(view));
$$(".grade-promocoes,.grade-restaurantes-fixa,.grade-produtos,.grade-destaques-fixa").forEach(grid=>{
if(grid.parentElement?.classList.contains("uai-embla-viewport"))return;
const viewport=document.createElement("div");viewport.className="uai-embla-viewport uai-catalog-carousel";
grid.parentNode.insertBefore(viewport,grid);viewport.appendChild(grid);grid.classList.add("uai-embla-container");
const controls=document.createElement("div");controls.className="uai-carousel-controls";
const prev=document.createElement("button"),next=document.createElement("button");prev.type=next.type="button";prev.textContent="‹";next.textContent="›";
prev.setAttribute("aria-label","Anterior");next.setAttribute("aria-label","Próximo");controls.append(prev,next);viewport.insertAdjacentElement("afterend",controls);views.push(viewport);
});
if(!window.EmblaCarousel)return;
views.forEach(view=>{
const api=window.EmblaCarousel(view,{align:"start",containScroll:"trimSnaps",dragFree:true});
const grid=$(".uai-embla-container",view);if(grid)grid._uaiEmbla=api;
const controls=view.nextElementSibling,prev=controls?.querySelector("[data-uai-prev]")||controls?.querySelector("button:first-child"),next=controls?.querySelector("[data-uai-next]")||controls?.querySelector("button:last-child");
prev?.addEventListener("click",()=>api.scrollPrev());next?.addEventListener("click",()=>api.scrollNext());
});
}
function setupProfile(){
const form=$("#form-conta");if(!form)return;
const saved=read("uaicheguei_profile_v1",null);
if(saved){["nome","nascimento","usuario","endereco","email","telefone","complemento"].forEach(name=>{const field=form.elements.namedItem(name);if(field&&saved[name])field.value=saved[name]})}
form.addEventListener("submit",event=>{event.preventDefault();const data={};["nome","nascimento","usuario","endereco","email","telefone","complemento"].forEach(name=>{const field=form.elements.namedItem(name);if(field)data[name]=field.value.trim()});write("uaicheguei_profile_v1",data);const note=$("#aviso-conta");if(note)note.textContent="Dados de demonstração salvos somente neste navegador. Não foram enviados a um servidor."});
}
function setupRestaurantSettings(){
const form=$("#rp-form");if(!form)return;
const button=$('button[disabled]',form);if(button){button.disabled=false;button.type="submit";button.title="Salvar configuração nesta demonstração local"}
const saved=read("uaicheguei_restaurant_settings_v1",null);
if(saved)Object.keys(saved).forEach(name=>{const field=form.elements.namedItem(name);if(field&&field.type==="checkbox")field.checked=Boolean(saved[name]);else if(field&&saved[name])field.value=saved[name]});
form.addEventListener("submit",event=>{event.preventDefault();const data={};Array.from(form.elements).forEach(field=>{if(field.name)data[field.name]=field.type==="checkbox"?field.checked:field.value.trim()});write("uaicheguei_restaurant_settings_v1",data);const note=$("#rp-config-feedback");if(note)note.textContent="Configurações salvas apenas neste navegador. Não alteram um restaurante real ou os dados do servidor."});
}
function init(){theme();badges();setupIcons();search();details();setupProductCardActions();setupCatalogControls();cart();checkout();confirmation();orders();setupProfile();setupRestaurantSettings();adminChart();setupCarousels();window.lucide?.createIcons?.()}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init();
})();
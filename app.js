(function(){
'use strict';
var WHATSAPP='920000000000'; // apna number yahan likhein (country code ke saath, + ke baghair)
var $=function(s){return document.querySelector(s)};
var money=function(n){return 'Rs '+n.toLocaleString('en-US')};

var PRODUCTS=[
 {id:'elf',photo:'1602751584552-8ba73aad10e1',cat:'Rings',name:'Elven Leaf Ring',price:3490,model:'elf',tilt:.5,desc:'Detailed leaf band with a clear stone. Stainless steel, water safe.'},
 {id:'halo',photo:'1605100804763-247f67b3557e',cat:'Rings',name:'Halo Stone Ring',price:2990,model:'halo',tilt:.5,desc:'A bright centre stone circled by smaller stones. Does not tarnish.'},
 {id:'solitaire',photo:'1603561591411-07134e71a2a9',cat:'Rings',name:'Classic Solitaire Ring',price:2490,model:'solitaire',tilt:.5,desc:'Simple solitaire for everyday wear. Light and comfortable.'},
 {id:'hoops',photo:'1617038220319-276d3cfab638',cat:'Earrings',name:'Steel Hoop Earrings',price:1490,model:'hoops',tilt:.15,desc:'Smooth hoops with a rose-tone bead. Hypoallergenic posts.'},
 {id:'pendant',photo:'1588444837495-c6cfeb53f32d',cat:'Pendants',name:'Teardrop Pendant',price:2290,model:'pendant',tilt:0,desc:'Teardrop stone on a fine steel chain. Adjustable length.'},
 {id:'bangle',photo:'1611591437281-460bfbe1220a',cat:'Bangles',name:'Twin Line Bangle',price:1990,model:'bangle',tilt:1.05,desc:'Steel bangle with a slim rose-tone line. Waterproof and tarnish free.'},
 {id:'claw',cat:'Hair claws',name:'Steel Hair Claw',price:1290,model:'claw',tilt:1.0,desc:'Strong-grip hair claw in brushed steel. Holds thick hair all day.'},
 {id:'claw2',cat:'Hair claws',name:'Rose Tone Hair Claw',price:1390,model:'claw',rose:true,tilt:1.0,desc:'The same strong grip with a warm rose finish.'}
];
function ph(p,w){return p.photo?'https://images.unsplash.com/photo-'+p.photo+'?auto=format&fit=crop&w='+w+'&q=80':''}
var CATS=['All','Rings','Earrings','Pendants','Bangles','Hair claws'];
var state={cat:'All',cart:{}};
try{state.cart=JSON.parse(localStorage.getItem('mavera-cart')||'{}')||{}}catch(e){}
function save(){try{localStorage.setItem('mavera-cart',JSON.stringify(state.cart))}catch(e){}}
function count(){return Object.keys(state.cart).reduce(function(a,k){return a+state.cart[k]},0)}
function prod(id){return PRODUCTS.filter(function(p){return p.id===id})[0]}
function toast(t){var el=$('#toast');el.textContent=t;el.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(function(){el.classList.remove('on')},1800)}

/* ---------- 3D ---------- */
var T=window.THREE,R=null,env=null,scene,camera,thumbs={},frames={};
var glbCache={},hero=[];
function initGL(){
  if(!T)return false;
  try{R=new T.WebGLRenderer({canvas:$('#gl'),antialias:true,alpha:true})}catch(e){return false}
  R.setPixelRatio(Math.min(devicePixelRatio,2));
  scene=new T.Scene();camera=new T.PerspectiveCamera(35,1,.1,60);camera.position.set(0,0,9);
  var c=document.createElement('canvas');c.width=1024;c.height=512;var g=c.getContext('2d');
  var gr=g.createLinearGradient(0,0,0,512);gr.addColorStop(0,'#59606b');gr.addColorStop(.5,'#2a2d33');gr.addColorStop(1,'#15161a');g.fillStyle=gr;g.fillRect(0,0,1024,512);
  [[100,60,300,90,'#fff'],[520,30,380,70,'#eef3fa'],[860,150,120,260,'#fbeede'],[260,300,340,60,'#c4ccd8'],[680,380,260,40,'#fff'],[0,200,110,120,'#e3e9f2']].forEach(function(r){g.fillStyle=r[4];g.fillRect(r[0],r[1],r[2],r[3])});
  var tex=new T.CanvasTexture(c);tex.mapping=T.EquirectangularReflectionMapping;
  env=new T.PMREMGenerator(R).fromEquirectangular(tex).texture;scene.environment=env;
  var key=new T.DirectionalLight(0xffffff,1.1);key.position.set(3,4,5);scene.add(key);scene.add(new T.HemisphereLight(0xffffff,0x444455,.7));
  return true;
}
var M={};
function mats(){
  M.steel=new T.MeshStandardMaterial({color:0xe3e7ee,metalness:1,roughness:.2,envMapIntensity:1.6});
  M.rose=new T.MeshStandardMaterial({color:0xe6c3b4,metalness:1,roughness:.22,envMapIntensity:1.6});
  M.gem=new T.MeshStandardMaterial({color:0xffffff,metalness:.9,roughness:.04,flatShading:true,envMapIntensity:2.2});
}
function mk(geo,m,x,y,z){var o=new T.Mesh(geo,m);o.position.set(x||0,y||0,z||0);return o}
var BUILD={
 hoops:function(){var g=new T.Group();[-1.1,1.1].forEach(function(x){var h=mk(new T.TorusGeometry(.95,.1,32,96),M.steel,x,0,0);h.rotation.y=x<0?.5:-.5;g.add(h);g.add(mk(new T.SphereGeometry(.14,24,24),M.rose,x,.95,0))});return g},
 pendant:function(){var g=new T.Group();var ch=mk(new T.TorusGeometry(1.5,.04,12,160),M.steel,0,.5,0);ch.scale.y=1.15;g.add(ch);
  g.add(mk(new T.TorusGeometry(.17,.05,16,32),M.rose,0,-1.3,0));
  var d=mk(new T.OctahedronGeometry(.6,1),M.gem,0,-1.95,0);d.scale.set(.75,1.25,.75);g.add(d);g.scale.setScalar(.85);return g},
 bangle:function(){var g=new T.Group();g.add(mk(new T.TorusGeometry(1.7,.16,32,128),M.steel));g.add(mk(new T.TorusGeometry(1.7,.05,16,128),M.rose,0,0,.4));return g},
 claw:function(rose){var g=new T.Group(),m=rose?M.rose:M.steel,N=9,r=1.5;
  [0,1].forEach(function(side){var half=new T.Group();
    half.add(mk(new T.TorusGeometry(r,.13,16,64,Math.PI),m));
    for(var i=0;i<N;i++){var th=Math.PI*(i+.5+side*.5)/N*0.98+.03;var cone=mk(new T.ConeGeometry(.12,.75,12),m,(r-.38)*Math.cos(th),(r-.38)*Math.sin(th),0);cone.rotation.z=th+Math.PI/2;half.add(cone)}
    half.rotation.z=side?Math.PI:0;half.position.z=side?.38:0;g.add(half)});
  g.add(mk(new T.CylinderGeometry(.14,.14,.9,16),m,r,0,.19).rotateX(Math.PI/2));g.add(mk(new T.CylinderGeometry(.14,.14,.9,16),m,-r,0,.19).rotateX(Math.PI/2));
  return g}
};
function normalize(obj){
  obj.traverse(function(o){if(o.isMesh&&o.material&&o.material.transparent){o.material=M.gem.clone();o.material.side=T.DoubleSide;return}
    if(o.isMesh&&o.material&&'envMapIntensity' in o.material){o.material.envMapIntensity=2.4;if(o.material.metalness>.6)o.material.roughness=Math.min(o.material.roughness,.28)}});
  var box=new T.Box3().setFromObject(obj),s=box.getSize(new T.Vector3()),c=box.getCenter(new T.Vector3());
  obj.position.sub(c);
  var inner=new T.Group();inner.add(obj);
  var min=Math.min(s.x,s.y,s.z);                         // thinnest axis = finger hole axis, point it at the camera
  if(min===s.y)inner.rotation.x=-Math.PI/2;else if(min===s.x)inner.rotation.y=Math.PI/2;
  var outer=new T.Group();outer.add(inner);outer.scale.setScalar(3.2/Math.max(s.x,s.y,s.z));
  var wrap=new T.Group();wrap.add(outer);return wrap;
}
function loadGLB(name){
  return new Promise(function(res){
    if(!T.GLTFLoader){res(null);return}
    var l=new T.GLTFLoader(),done=function(gltf){res(gltf?normalize(gltf.scene):null)};
    if(window.MAVERA_MODELS&&window.MAVERA_MODELS[name]){
      var b=atob(window.MAVERA_MODELS[name]),u=new Uint8Array(b.length);for(var i=0;i<b.length;i++)u[i]=b.charCodeAt(i);
      l.parse(u.buffer,'',done,function(){res(null)});
    }else l.load('models/'+name+'.glb',done,undefined,function(){res(null)});
  });
}
function instance(p){
  var t=glbCache[p.model];
  if(t)return t.clone(true);
  if(BUILD[p.model])return BUILD[p.model](p.rose);
  return BUILD.bangle();
}
function snap(model,tilt,spin,S){
  var g=new T.Group();g.add(model);g.rotation.set(tilt,spin,0);scene.add(g);
  var hv=hero.map(function(h){var v=h.visible;h.visible=false;return v});
  R.setSize(S,S,false);camera.aspect=1;camera.updateProjectionMatrix();R.render(scene,camera);
  var url=R.domElement.toDataURL('image/png');hero.forEach(function(h,i){h.visible=hv[i]});scene.remove(g);g.remove(model);return url;
}
function resize(){if(!R)return;R.setSize(innerWidth,innerHeight,false);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()}
function makeThumbs(){
  if(!R)return;
  PRODUCTS.forEach(function(p){var m=instance(p);m.scale.multiplyScalar(1.15);thumbs[p.id]=snap(m,p.tilt,.5,520)});
  resize();
}
function makeFrames(p){
  if(frames[p.id]||!R)return frames[p.id]||[];
  var out=[],N=12;
  for(var i=0;i<N;i++){var m=instance(p);m.scale.multiplyScalar(1.15);out.push(snap(m,p.tilt,i/N*Math.PI*2,640))}
  frames[p.id]=out;resize();return out;
}

/* ---------- Hero scroll scene ---------- */
function initHero(){
  ['elf','halo','solitaire'].forEach(function(k){var g=new T.Group();g.add(instance(prod(k)));scene.add(g);hero.push(g)});
  var t0=performance.now(),last=t0,spin=0,tgt=0,cur=0,mx=0,my=0,ld=0,reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
  addEventListener('mousemove',function(e){mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5});
  (function frame(now){
    requestAnimationFrame(frame);
    if(document.body.dataset.view!=='home'){return}
    var max=document.documentElement.scrollHeight-innerHeight;tgt=(max>0?scrollY/max:0)*(hero.length-1);cur+=(tgt-cur)*.07;
    var t=(now-t0)/1000,dt=Math.min(.1,(now-last)/1000),small=innerWidth<700;
    last=now;
    ld+=((document.body.classList.contains('loading')?1:0)-ld)*.06;
    spin+=dt*(reduce?0:.35+ld*4);
    hero.forEach(function(g,i){
      var d=cur-i,vis=Math.max(0,1-Math.abs(d)*1.15);g.visible=vis>.01;
      g.scale.setScalar((.25+vis*.75)*(small?.62:1)*1.1*(1+.1*ld));
      g.position.set(((small?0:(i%2?-2.3:2.3))-d*2.5)*(1-ld),(small?1.4:0)*(1-ld)+.9*ld+Math.sin(t+i)*.12,0);
      g.rotation.y=d*1.6+spin+mx*.8;g.rotation.x=.45+my*.4;
    });
    R.render(scene,camera);
  })(performance.now());
}

/* ---------- Shop ---------- */
function renderFilters(){
  $('#filters').innerHTML=CATS.map(function(c){return '<button class="pill'+(c===state.cat?' on':'')+'" data-c="'+c+'">'+c+'</button>'}).join('');
}
function renderGrid(){
  var list=PRODUCTS.filter(function(p){return state.cat==='All'||p.cat===state.cat});
  $('#grid').innerHTML=list.map(function(p){
    var img=p.photo?'<img class="photo" src="'+ph(p,600)+'" alt="'+p.name+'" loading="lazy">':(thumbs[p.id]?'<img src="'+thumbs[p.id]+'" alt="'+p.name+'" loading="lazy">':'');
    return '<article class="prod"><button class="pic" data-open="'+p.id+'" aria-label="View '+p.name+'">'+img+'</button><div class="info"><span class="cat">'+p.cat+'</span><h3>'+p.name+'</h3><div class="row"><span class="price">'+money(p.price)+'</span><button class="add" data-add="'+p.id+'">Add to cart</button></div></div></article>';
  }).join('');
}
function openModal(id){
  var p=prod(id),f=makeFrames(p),m=$('#modal'),idx=0;
  m.innerHTML='<div class="sheet"><div class="turn">'+(p.photo?'<img class="photo" alt="'+p.name+'" src="'+ph(p,900)+'">':'')+(f.length?'<img class="d3" alt="'+p.name+' 3D view" src="'+f[0]+'"'+(p.photo?' hidden':'')+'><small'+(p.photo?' hidden':'')+'>Drag to turn</small>':'')+(p.photo&&f.length?'<button class="view-tog" data-tog>View in 3D</button>':'')+'</div><div class="detail"><button class="close" data-close>Close</button><span class="cat">'+p.cat+'</span><h2>'+p.name+'</h2><p>'+p.desc+'</p><p>Material: stainless steel. Waterproof and tarnish free.</p><span class="price" style="font-size:24px">'+money(p.price)+'</span><button class="add" data-add="'+p.id+'" style="padding:14px;font-size:15px">Add to cart</button></div></div>';
  m.classList.add('open');
  var turn=m.querySelector('.turn'),img=turn.querySelector('img.d3');if(!img)return;
  var tog=turn.querySelector('[data-tog]');if(tog)tog.onpointerdown=function(e){e.stopPropagation()};if(tog)tog.onclick=function(e){e.stopPropagation();var on=img.hidden;img.hidden=!on;turn.querySelector('small').hidden=!on;turn.querySelector('.photo').hidden=on;tog.textContent=on?'View photo':'View in 3D'};
  var down=false,x0=0,i0=0;
  turn.onpointerdown=function(e){down=true;x0=e.clientX;i0=idx;turn.setPointerCapture(e.pointerId)};
  turn.onpointerup=function(){down=false};
  turn.onpointermove=function(e){if(!down)return;idx=((i0-Math.round((e.clientX-x0)/28))%f.length+f.length)%f.length;img.src=f[idx]};
}
function closeModal(){$('#modal').classList.remove('open')}
function add(id){state.cart[id]=(state.cart[id]||0)+1;save();upd();toast('Added to cart')}
function upd(){$('#count').textContent=count();if(document.body.dataset.view==='cart')renderCart()}

/* ---------- Cart ---------- */
function renderCart(){
  var ids=Object.keys(state.cart).filter(function(k){return prod(k)}),b=$('#cartbody');
  if(!ids.length){b.innerHTML='<div class="empty">Your cart is empty.<br><br><a class="pill solid" href="#shop">Browse the shop</a></div>';return}
  var sub=0;
  var lines=ids.map(function(id){var p=prod(id),q=state.cart[id];sub+=p.price*q;
    return '<div class="line"><img src="'+(p.photo?ph(p,200):(thumbs[id]||''))+'" alt=""><div><h3>'+p.name+'</h3><span class="cat">'+money(p.price)+'</span><div class="qty"><button data-q="'+id+':-1" aria-label="Less">−</button><span>'+q+'</span><button data-q="'+id+':1" aria-label="More">+</button><button class="rm" data-q="'+id+':x">Remove</button></div></div><span class="price">'+money(p.price*q)+'</span></div>'}).join('');
  b.innerHTML='<div class="cartwrap"><div>'+lines+'</div><div class="sum"><div class="t"><span>Subtotal</span><span>'+money(sub)+'</span></div><div class="t"><span>Delivery</span><span>Confirmed on WhatsApp</span></div><div class="t tot"><span>Total</span><span>'+money(sub)+'</span></div><input id="cn" placeholder="Full name" autocomplete="name"><input id="cp" placeholder="Phone number" autocomplete="tel" inputmode="tel"><textarea id="ca" rows="3" placeholder="Delivery address" autocomplete="street-address"></textarea><button class="add" id="order" style="padding:14px;font-size:15px">Place order on WhatsApp</button></div></div>';
}
function order(){
  var n=$('#cn').value.trim(),ph=$('#cp').value.trim(),a=$('#ca').value.trim();
  if(!n||!ph||!a){toast('Please fill name, phone and address');return}
  var tot=0,txt='New Mavera order%0A'+Object.keys(state.cart).map(function(id){var p=prod(id),q=state.cart[id];tot+=p.price*q;return q+' x '+p.name+' ('+money(p.price*q)+')'}).join('%0A');
  txt+='%0A%0ATotal: '+money(tot)+'%0AName: '+encodeURIComponent(n)+'%0APhone: '+encodeURIComponent(ph)+'%0AAddress: '+encodeURIComponent(a);
  window.open('https://wa.me/'+WHATSAPP+'?text='+txt,'_blank','noopener');
}

/* ---------- Router + events ---------- */
function route(){
  var v=location.hash.slice(1);if(['home','shop','cart'].indexOf(v)<0)v='home';
  document.body.dataset.view=v;scrollTo(0,0);
  if(v==='shop'){renderFilters();renderGrid()}
  if(v==='cart')renderCart();
}
document.addEventListener('click',function(e){
  var t=e.target.closest('[data-c],[data-open],[data-add],[data-close],[data-q],#order,.card[data-cat]');
  if(e.target.id==='modal'){closeModal();return}
  if(!t)return;
  if(t.dataset.cat){state.cat=t.dataset.cat==='Bangles'?'Bangles':t.dataset.cat}
  else if(t.dataset.c){state.cat=t.dataset.c;renderFilters();renderGrid()}
  else if(t.dataset.open)openModal(t.dataset.open);
  else if(t.dataset.add)add(t.dataset.add);
  else if(t.dataset.close!==undefined)closeModal();
  else if(t.dataset.q){var a=t.dataset.q.split(':'),id=a[0];
    if(a[1]==='x')delete state.cart[id];else{state.cart[id]+=+a[1];if(state.cart[id]<1)delete state.cart[id]}
    save();upd()}
  else if(t.id==='order')order();
});
addEventListener('keydown',function(e){if(e.key==='Escape')closeModal()});
addEventListener('hashchange',route);
addEventListener('resize',resize);

function start(){
  var gl=initGL();
  var go=function(){if(gl){mats();}};
  go();
  var names=['elf','halo','solitaire'];
  var minT=new Promise(function(res){setTimeout(res,1800)});
  var pc=$('.pl-count b'),pc0=performance.now();
  (function count(now){var p=Math.min(1,(now-pc0)/1800);pc.textContent=String(Math.round(p*100)).padStart(2,'0');if(p<1)requestAnimationFrame(count)})(pc0);
  var models=Promise.all(gl?names.map(loadGLB):[]).then(function(r){
    r.forEach(function(m,i){if(m)glbCache[names[i]]=m});
    if(gl){makeThumbs();resize();initHero()}
    upd();route();
  });
  Promise.all([models,minT]).then(function(){document.body.classList.remove('loading')});
}
start();
})();

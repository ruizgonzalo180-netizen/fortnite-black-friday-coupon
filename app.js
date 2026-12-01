'use strict';
(() => {
  const stage = document.getElementById('stage');
  const backdrop = document.getElementById('sceneImage');
  const media = document.getElementById('media');
  const controls = document.getElementById('controls');
  const ASSET = name => new URL('assets/' + name, document.baseURI).href;
  const CODE = 'BLACKFRIDAY';
  const COUPON_DURATION_SCALE = 2;
  stage.style.setProperty('--coupon-duration-scale',COUPON_DURATION_SCALE);
  const ids = ['yuri', 'sayori', 'natsuki'];
  const names = {yuri:'Yuri', sayori:'Sayori', natsuki:'Natsuki', gold:'Gilded Hunter Hope'};
  const initialState = Object.freeze({coupon:false, applied:false, owned:false, equipped:'gold', selected:'yuri'});
  const state = {...initialState};
  // Each launch is a new run. Remove only this demo's legacy saved progress.
  try {localStorage.removeItem('fortnite-coupon.standalone.v2');} catch (_) {}
  let scene = '', generation = 0, query = '', page = 0, dancing = true, timer = 0, searchTimer = 0, blockShopUntil=0, wheelAt=0;
  let back = () => lobby();
  const normalize = value => value.toUpperCase().replace(/[\s-]+/g, '');
  const isCouponCode = value => [CODE,'BLAKFRIDAY'].includes(normalize(value));
  function restart() {
    Object.assign(state,initialState);query='';page=0;dancing=true;blockShopUntil=0;wheelAt=0;lobby();
  }
  function el(tag, className='', text='') { const node=document.createElement(tag);node.className=className;if(text)node.textContent=text;return node; }
  function vbucksIcon() { const icon=el('i','vbucks-icon');icon.setAttribute('role','img');icon.ariaLabel='V-Bucks';return icon; }
  function place(node,x,y,w,h) {Object.assign(node.style,{left:x+'%',top:y+'%',width:w+'%',height:h+'%'});return node;}
  function hit(label,x,y,w,h,run,parent=controls) {
    const button=place(el('button','hotspot'),x,y,w,h);button.type='button';button.ariaLabel=label;button.onclick=run;parent.append(button);return button;
  }
  function fit() {
    const width=window.innerWidth,height=window.innerHeight,portrait=height>width&&matchMedia('(hover: none) and (pointer: coarse)').matches;
    const scale=Math.min((portrait?height:width)/2266,(portrait?width:height)/1488);
    stage.style.setProperty('--scene-w',2266*scale+'px');stage.style.setProperty('--scene-h',1488*scale+'px');
    stage.style.transform=portrait?'translate(-50%,-50%) rotate(90deg)':'translate(-50%,-50%)';
    stage.dataset.orientation=portrait?'portrait':'landscape';
  }
  function setScene(name, image, returnTo=()=>lobby()) {
    clearTimeout(timer);clearTimeout(searchTimer);generation++;scene=name;stage.dataset.scene=name;delete stage.dataset.purchasePhase;
    stage.querySelectorAll('video').forEach(v=>{v.pause();v.removeAttribute('src');v.load();});
    media.replaceChildren();controls.replaceChildren();backdrop.src=ASSET(image);back=returnTo;
    fit();return generation;
  }
  function film(file, poster, loop=true) {
    const video=el('video','scene-film');video.muted=video.defaultMuted=true;video.playsInline=true;video.loop=loop;video.preload='auto';
    video.setAttribute('playsinline','');video.setAttribute('aria-hidden','true');video.disablePictureInPicture=true;
    video.poster=ASSET(poster);video.src=ASSET(file);media.append(video);video.play().catch(()=>{video.dispatchEvent(new Event('playback-failed'));video.remove();});return video;
  }
  function nav() {
    const actions=[['Search',search],['Favorites',locker],['Play',lobby],['Discover',search],['Shop',()=>shop(0)],['Locker',locker]];
    [4.65,9.8,14.85,19.85,24.85,29.95].forEach((x,i)=>hit(actions[i][0],x-2.35,0,4.7,9.3,actions[i][1]));
    hit('Profile',93.4,0,5.8,9.5,profile);
  }
  function balance(detail=false) {const b=el('span','balance'+(detail?' detail':''),'2,000');b.ariaLabel='2,000 V-Bucks';controls.append(b);}
  function profile() {
    controls.querySelector('.context-menu')?.remove();
    const menu=el('section','context-menu');menu.setAttribute('aria-label','Scene options');menu.append(el('h2','','SCENE OPTIONS'));
    const reset=el('button','','RESET SCENE');reset.onclick=()=>{
      menu.replaceChildren(el('h2','','RESET SCENE?'),el('p','','Restart the coupon and outfit purchases?'));
      const confirm=el('button','danger','RESET'),cancel=el('button','','CANCEL');
      confirm.onclick=restart;
      cancel.onclick=()=>menu.remove();menu.append(confirm,cancel);
    };
    const close=el('button','','BACK');close.onclick=()=>menu.remove();menu.append(reset,close);controls.append(menu);
  }
  function couponBanner(enter=false) {
    if(!state.coupon)return;
    controls.querySelectorAll('.coupon-banner').forEach(node=>node.remove());
    const banner=el('button','coupon-banner'+(enter?' coupon-banner-enter':''),'BLACK FRIDAY COUPON');banner.ariaLabel='Black Friday coupon';
    banner.append(el('i','mini-ticket','%'));banner.onclick=()=>{if(scene==='shop')detail();else shop(0);};controls.append(banner);
  }
  function search(submitted=false) {
    submitted = submitted === true;
    const valid=isCouponCode(query);
    setScene('search',submitted?'search-empty.jpg':'search.jpg');nav();
    const form=el('form','search-form'),input=el('input');input.placeholder='Search Discover...';input.ariaLabel='Search Discover';
    input.type='text';input.autocomplete='off';input.spellcheck=false;input.maxLength=64;input.value=query;input.setAttribute('enterkeyhint','search');input.setAttribute('autocapitalize','characters');
    const submit=el('button','',query?'×':'⌕');submit.type='button';submit.ariaLabel=query?'Clear search':'Search code';
    submit.onclick=()=>{if(input.value){query='';search();controls.querySelector('input').focus();}else form.requestSubmit();};
    input.oninput=()=>{
      query=input.value;submit.textContent=query?'×':'⌕';submit.ariaLabel=query?'Clear search':'Search code';
      clearTimeout(searchTimer);if(isCouponCode(query))searchTimer=setTimeout(()=>renderSearchResult(),200);
      else controls.querySelector('.coupon-result')?.remove();
    };
    form.onsubmit=e=>{e.preventDefault();query=input.value;input.blur();if(!query.trim()){search();return;}search(true);};
    form.append(input,submit);controls.append(form);
    function renderSearchResult(){
      if(scene!=='search'||!isCouponCode(query))return;
      backdrop.src=ASSET('search-empty.jpg');
      controls.querySelectorAll('.result-ground,.featured-label,.coupon-result').forEach(e=>e.remove());
      controls.append(el('div','result-ground'),el('p','featured-label','Featured By Epic'));
      const card=el('button','coupon-result');card.ariaLabel='Black Friday Coupon';
      const artwork=el('img','coupon-thumbnail');artwork.src=ASSET('coupon-thumbnail-v2.png');artwork.alt='';artwork.draggable=false;card.append(artwork);
      card.onclick=activateCoupon;controls.append(card);
    }
    if(valid)renderSearchResult();
    if(!submitted) {
      hit('Battle Royale',3,24,22,19,lobby);hit('Reload',26,24,22,19,lobby);
    }
    hit('Chat',87,92,5,5,profile);hit('Back',93,92,5,5,lobby);couponBanner();
  }
  function activateCoupon() {
    if(scene!=='search')return;
    if(controls.querySelector('.coupon-reveal'))return;
    controls.querySelectorAll('.coupon-result,.featured-label,.coupon-banner').forEach(node=>node.remove());
    state.coupon=true;const version=generation;
    const reveal=el('div','coupon-reveal');reveal.setAttribute('role','status');reveal.ariaLabel='Black Friday coupon activated';
    for(const [start,duration,count] of [[67,145,9],[217,200,14]]){
      const burst=el('div','coupon-burst');burst.ariaHidden='true';burst.style.setProperty('--burst-start',start+'ms');burst.style.setProperty('--burst-duration',duration+'ms');
      for(let i=0;i<count;i++){
        const a=(i*360/count+7)*Math.PI/180,dx=Math.cos(a)*29,dy=Math.sin(a)*17;
        const spark=el('i','coupon-spark');spark.style.setProperty('--dx',dx+'cqw');spark.style.setProperty('--dy',dy+'cqw');spark.style.setProperty('--sx',dx*.79+'cqw');spark.style.setProperty('--sy',dy*.79+'cqw');spark.style.setProperty('--angle',(i*360/count+97)+'deg');spark.style.setProperty('--delay',(i%3*7)+'ms');burst.append(spark);
      }
      reveal.append(burst);
    }
    const ticket=el('div','coupon-ticket-motion'),front=el('div','coupon-ticket-face coupon-ticket-front'),rear=el('div','coupon-ticket-face coupon-ticket-back'),artwork=el('img','coupon-ticket-art'),backArt=el('img','coupon-ticket-art');
    artwork.src=ASSET('coupon-ticket-v2.png');artwork.alt='BLACK FRIDAY event coupon';artwork.draggable=false;
    backArt.src=ASSET('coupon-back-v3.png');backArt.alt='Reverse of coupon with percent symbol';backArt.draggable=false;
    const stamp=el('div','coupon-activation-stamp');stamp.append(el('b','','✓'),el('strong','','ACTIVATED'));
    front.append(artwork,stamp);rear.append(backArt);
    for(const depth of [-.12,-.06,0,.06,.12]){const rim=el('img','coupon-ticket-rim');rim.src=ASSET('coupon-ticket-v2.png');rim.alt='';rim.style.transform='translateZ('+depth+'cqw)';ticket.append(rim);}
    ticket.append(front,rear);reveal.append(ticket);controls.append(reveal);
    const finish=()=>{if(version!==generation)return;reveal.remove();couponBanner(true);};
    const motion=ticket.getAnimations()[0];
    if(motion)motion.finished.then(finish,()=>{});else timer=setTimeout(finish,700*COUPON_DURATION_SCALE);
  }
  function lobby() {
    const skin=state.equipped;
    setScene('lobby',skin==='gold'?'lobby-default.jpg':skin==='yuri'?(dancing?'lobby-yuri.jpg':'lobby-yuri-idle.jpg'):'lobby-yuri-idle.jpg');
    if(skin==='gold')film('lobby-default.mp4','lobby-default.jpg');
    else if(skin==='yuri'&&dancing)film('lobby-yuri.mp4','lobby-yuri.jpg');
    else if(skin!=='yuri')composeOtherLobby(skin,generation);
    nav();if(skin!=='gold')balance();
    hit('Battle Royale',2,59.5,15,11.4,modeMenu);hit('Game mode',2,71.3,14.8,5.3,modeMenu);
    hit('Play Battle Royale',2,83.5,14.8,6,search);
    hit('Emote',84,91.2,7,6.5,()=>{dancing=!dancing;if(skin==='gold')emotes();else lobby();});
    hit('Stop emote',77,91.2,7,6.5,()=>{dancing=false;lobby();});
    hit('Music',93.7,81.7,4.8,7.5,()=>{dancing=!dancing;lobby();});
    hit('Chat',76.4,91.2,6.6,6.5,profile);hit('Discover maps',46.5,93,7,6.2,search);
    hit('Back',91.6,91.2,6.8,6.5,profile);
  }
  function modeMenu() {
    const menu=el('div','context-menu mode-menu');menu.append(el('h2','','BATTLE ROYALE'));
    for(const mode of ['Build, Solo','Build, Duos','Build, Squads']){const b=el('button','',mode);b.onclick=()=>menu.remove();menu.append(b);}
    const close=el('button','','BACK');close.onclick=()=>menu.remove();menu.append(close);controls.append(menu);
  }
  function emotes(){setScene('emotes','emotes.jpg');hit('Dance Moves',43,27,14,30,()=>{dancing=true;lobby();});hit('Close',88,87,10,8,lobby);}
  const shopPages=[{image:'shop.jpg',name:"Today's Best Sellers"},{image:'shop-curated.jpg',name:'Curated Picks'},{image:'shop-ironmouse.jpg',name:'Ironmouse'}];
  function shop(index=page) {
    page=Math.max(0,Math.min(index,shopPages.length-1));const data=shopPages[page];setScene('shop','shop.jpg');nav();
    const viewport=el('div','shop-body'),content=el('div','shop-content'),image=el('img');image.src=ASSET(data.image);image.alt='';content.append(image);viewport.append(content);controls.prepend(viewport);
    viewport.ariaLabel=data.name;stage.dataset.shopPage=String(page);
    const open=()=>{if(performance.now()<blockShopUntil)return;state.selected='yuri';detail();};
    if(page===0)hit('Doki Doki Literature Club! Bundle',19.77,22.18,36.98,21.37,open,content);
    if(page===1){hit('Doki Doki Literature Club! Bundle',32.3,24.5,37,21.5,open,content);hit('Yuri outfit',69.8,24.5,20,21.5,()=>{if(performance.now()<blockShopUntil)return;detail('yuri');},content);}
    if(page<2&&(state.owned||state.applied)){
      const priceTag=(x,y,w)=>{const tag=place(el('div','shop-price'+(state.owned?' owned':''),state.owned?'OWNED':''),x,y,w,2.2);if(!state.owned)tag.append(vbucksIcon(),document.createTextNode('0'));content.append(tag);};
      priceTag(page===1?32.75:20.15,page===1?43.45:41.4,18);
      if(page===1)priceTag(70.4,43.45,12);
    }
    [0,1,2].forEach((i)=>hit('Shop category '+shopPages[i].name,13.8,17.7+i*5.2,3.6,5,()=>shop(i)));
    hit('Shop categories',13.5,9.4,4.6,7.2,()=>{
      const menu=el('section','context-menu');shopPages.forEach((entry,i)=>{const b=el('button','',entry.name);b.onclick=()=>shop(i);menu.append(b);});controls.append(menu);
    });
    let start=null;
    const axis=e=>stage.dataset.orientation==='portrait'?-e.clientX:e.clientY;
    viewport.addEventListener('pointerdown',e=>{start=axis(e);});
    viewport.addEventListener('pointerup',e=>{if(start===null)return;const d=axis(e)-start;start=null;if(Math.abs(d)>35){blockShopUntil=performance.now()+400;shop(page+(d<0?1:-1));}});
    viewport.addEventListener('pointercancel',()=>start=null);
    viewport.addEventListener('touchstart',e=>{start=axis(e.touches[0]);},{passive:true});
    viewport.addEventListener('touchmove',e=>{if(start!==null&&Math.abs(axis(e.touches[0])-start)>8)e.preventDefault();},{passive:false});
    viewport.addEventListener('touchend',e=>{if(start===null)return;const d=axis(e.changedTouches[0])-start;start=null;if(Math.abs(d)>35){blockShopUntil=performance.now()+400;shop(page+(d<0?1:-1));}},{passive:true});
    viewport.addEventListener('wheel',e=>{e.preventDefault();if(performance.now()-wheelAt<300)return;wheelAt=performance.now();shop(page+Math.sign(e.deltaY));},{passive:false});
    hit('Support-a-creator',53,91.2,21.5,6.8,profile);hit('About Shop',75.5,91.2,11.4,6.8,profile);hit('Chat',92,91.2,6.5,6.8,profile);couponBanner();
  }
  function detail(id=state.selected) {
    state.selected=ids.includes(id)?id:'yuri';const skin=state.selected;
    const previousPrice=scene==='detail'&&state.applied&&!state.owned?controls.querySelector('.price-patch'):null;
    setScene('detail',skin+'.jpg',()=>shop(page));film(skin+'.mp4',skin+'.jpg');
    ids.forEach((name,i)=>hit('Preview '+names[name],1.9+i*5.8,66.3,5.5,10.5,()=>detail(name)));
    if(state.applied&&!state.owned){
      const price=previousPrice||el('div','price-patch');
      if(!previousPrice){
        const amount=el('strong','coupon-price-line'),original=el('del','coupon-price-original','1,800');
        original.ariaLabel='Original price: 1,800 V-Bucks';amount.append(vbucksIcon(),document.createTextNode('0'),original);
        price.append(el('small','','black friday applied'),amount);
      }
      controls.append(price);
      if(!price.querySelector('.clean-background'))cleanRegion('yuri.jpg',[1.9,78.6,20,5.8],price,generation);
    }
    if(state.owned){
      const owned=el('div','owned-panel');owned.style.backgroundImage=`url("${ASSET('owned-yuri.jpg')}")`;controls.append(owned);
      const actions=el('div','owned-actions');actions.style.backgroundImage=`url("${ASSET('owned-yuri.jpg')}")`;controls.append(actions);
      balance(true);hit('Equip '+names[skin],81.6,91,6.5,6,()=>{equip(skin);locker();});
    }else{
      const buy=el('button','native-label purchase-button',state.applied?'REDEEM':state.coupon?'USE COUPON':'PURCHASE');
      if(!state.coupon||state.applied){
        const progress=el('video','purchase-progress');progress.muted=progress.defaultMuted=true;progress.playsInline=true;progress.preload='auto';progress.setAttribute('playsinline','');progress.ariaHidden='true';progress.poster=ASSET('redeem-idle.png');progress.src=ASSET('redeem-progress.mp4');buy.append(progress);buy.classList.add('has-progress');
      }
      buy.onclick=()=>{
        if(!state.coupon){query='';search();return;}
        if(!state.applied){state.applied=true;detail(skin);return;}
        redeem(buy);
      };controls.append(buy);
    }
    hit('Gift',16.2,91,5.8,5.5,profile);hit('Favorite outfit',23,91,3.8,5.5,()=>{controls.append(place(el('span','favorite-marker','♥'),23.5,92.1,3,3));});
    hit('Back',87.4,91.2,6.8,5.6,()=>shop(page));hit('Voice chat',94.7,91.2,3.5,5.6,profile);
  }
  function redeem(button) {
    if(state.owned||!state.applied||stage.dataset.purchasePhase)return;
    const version=generation,progress=button.querySelector('video');
    stage.dataset.purchasePhase='confirming';button.ariaLabel='Redeeming coupon';
    controls.querySelectorAll('button').forEach(control=>control.disabled=true);
    let loading=false;
    const load=()=>{
      if(generation!==version||loading)return;loading=true;clearTimeout(timer);stage.dataset.purchasePhase='loading';
      const overlay=el('div','redemption-overlay');overlay.setAttribute('role','status');overlay.ariaLabel='Processing coupon redemption';overlay.append(el('i','redemption-spinner'));controls.append(overlay);
      timer=setTimeout(()=>{if(generation!==version)return;state.owned=true;state.selected='yuri';acquired('yuri','purchase');},650);
    };
    timer=setTimeout(load,1000);
    if(progress){progress.addEventListener('ended',load,{once:true});progress.addEventListener('error',load,{once:true});progress.play().catch(()=>{clearTimeout(timer);timer=setTimeout(load,500);});}
    else {clearTimeout(timer);timer=setTimeout(load,500);}
  }
  function acquired(id=state.selected,entry=false) {
    if(!state.owned)return;state.selected=id;const poster=entry==='purchase'?'acquired-intro.jpg':entry?'acquired-enter-'+id+'.jpg':'acquired-'+id+'.jpg';
    const version=setScene('acquired',poster,()=>shop(page));
    if(entry){
      const clip=film(entry==='purchase'?'acquired-intro.mp4':'acquired-enter-'+id+'.mp4',poster,false);let settled=false;
      const idle=()=>{if(settled||generation!==version)return;settled=true;backdrop.src=ASSET('acquired-'+id+'.jpg');film('acquired-'+id+'.mp4','acquired-'+id+'.jpg');clip.remove();};
      clip.addEventListener('ended',idle,{once:true});clip.addEventListener('error',idle,{once:true});clip.addEventListener('playback-failed',idle,{once:true});
    }else film('acquired-'+id+'.mp4','acquired-'+id+'.jpg');
    ids.forEach((name,i)=>hit('Preview '+names[name],41.5+i*5.8,75.5,5.6,10.5,()=>acquired(name,true)));
    hit('Equip',3,88.1,8.2,6,()=>{equip(id);collect();});hit('Claim all',11.7,88.1,10.8,6,collect);
  }
  function collect(){
    if(scene!=='acquired')return;
    const skin=state.selected,version=setScene('collected',skin==='natsuki'?'claim-all.jpg':'acquired-'+skin+'.jpg',()=>ownedReceipt());
    const status=el('div','hidden-native','3 ITEMS COLLECTED — Yuri, Sayori, Natsuki');status.setAttribute('role','status');controls.append(status);
    if(skin!=='natsuki')film('acquired-'+skin+'.mp4','acquired-'+skin+'.jpg');
    const clip=film('claim-all.mp4','claim-all.jpg',false);
    if(skin!=='natsuki'){
      clip.classList.add('claim-footer-film');
      const selection=el('div','claim-selection');selection.style.backgroundImage='url("'+ASSET('acquired-'+skin+'.jpg')+'")';media.append(selection);
      for(const side of ['left','right']){const mask=el('div','claim-caption-mask '+side);mask.style.backgroundImage='url("'+ASSET('acquired-intro.jpg')+'")';controls.append(mask);}
    }
    let finished=false;
    const done=()=>{if(finished||generation!==version)return;finished=true;clearTimeout(timer);ownedReceipt();};
    clip.addEventListener('ended',done,{once:true});clip.addEventListener('error',done,{once:true});clip.addEventListener('playback-failed',()=>{timer=setTimeout(done,1200);},{once:true});
  }
  function ownedReceipt(){
    state.selected='yuri';const version=setScene('owned-receipt','owned-receipt.jpg',()=>shop(page));
    const clip=film('owned-receipt.mp4','owned-receipt.jpg',false);balance(true);
    ids.forEach((name,i)=>hit('Preview '+names[name],1.9+i*5.8,66.3,5.5,10.5,()=>detail(name)));
    hit('Equip Yuri',81.6,91,6.5,6,()=>{equip('yuri');locker();});hit('Back',87.4,91.2,6.8,5.6,()=>shop(page));
    let finished=false;const done=()=>{if(finished||generation!==version)return;finished=true;detail('yuri');};
    clip.addEventListener('ended',done,{once:true});clip.addEventListener('error',done,{once:true});clip.addEventListener('playback-failed',done,{once:true});
  }
  function equip(id){if(!state.owned||!ids.includes(id))return;state.equipped=id;state.selected=id;}
  function locker() {
    const skin=state.equipped;setScene('locker',skin==='yuri'?'locker-home-yuri.jpg':skin==='gold'?'locker-home.jpg':'locker-home-empty.jpg');
    if(skin==='gold')film('locker-home.mp4','locker-home.jpg');
    if(skin==='yuri')film('locker-home-yuri.mp4','locker-home-yuri.jpg');
    if(skin!=='gold'&&skin!=='yuri'){
      addMatte(skin,[57,16,37,62],generation);
      const thumb=el('img','outfit-patch');thumb.src=ASSET(skin+'-thumb.jpg');thumb.alt=names[skin];controls.append(thumb);
      const caption=place(el('div','cover native-outfit-caption'),49,82.5,43,9);cleanRegion('locker-home-empty.jpg',[49,82.5,43,9],caption,generation);caption.append(el('small','series','GAMING LEGENDS SERIES'),el('b','type','OUTFIT · FORTNITE STYLE'),el('strong','name',names[skin].toUpperCase()));controls.append(caption);
    }
    nav();balance();hit('Character outfits',20.5,20.5,6.5,10,()=>character(state.equipped));hit('Character',2,10,15,6,()=>character(state.equipped));
    hit('Save loadout',56,91.2,13.8,6,lobby);hit('View all loadouts',70.4,91.2,15,6,()=>character(state.equipped));
    hit('Scene options',42,12.5,5,6,profile);hit('Chat',90.5,91.2,6,6,profile);
  }
  function character(id=state.equipped) {
    const skin=ids.includes(id)&&state.owned?id:'gold';state.selected=skin==='gold'?'yuri':skin;
    setScene('character','locker-'+skin+'.jpg',locker);
    if(skin!=='gold')film('locker-'+skin+'.mp4','locker-'+skin+'.jpg');
    [['natsuki',72.3],['sayori',77.8],['yuri',83.3]].forEach(([name,x])=>{if(state.owned)hit(names[name],x,21.8,5.3,10.3,()=>character(name));});
    hit('Gilded Hunter Hope',61.2,32.5,5,10,()=>character('gold'));
    hit('Equip',63.2,92.7,6.4,5.4,()=>{if(skin==='gold'){state.equipped='gold';}else equip(skin);locker();});
    hit('Back',90.3,92.7,6.4,5.4,locker);hit('Options',77,92.7,8.2,5.4,profile);
  }
  async function loadImage(name){return new Promise((resolve,reject)=>{const i=new Image();i.onload=()=>resolve(i);i.onerror=reject;i.src=ASSET(name);});}
  async function cleanRegion(imageName,box,parent,version) {
    let image;try{image=await loadImage(imageName);}catch(_){return;}
    if(generation!==version||!parent.isConnected)return;
    const [x,y,w,h]=box.map((v,i)=>Math.round(v*(i%2===0?image.naturalWidth:image.naturalHeight)/100));
    const source=document.createElement('canvas');source.width=image.naturalWidth;source.height=image.naturalHeight;const s=source.getContext('2d',{willReadFrequently:true});s.drawImage(image,0,0);
    const bytes=s.getImageData(x,y,w,h),d=bytes.data;
    for(let row=0;row<h;row++){const l=row*w*4,r=(row*w+w-1)*4;for(let col=1;col<w-1;col++){const i=(row*w+col)*4,f=col/(w-1);for(let c=0;c<3;c++)d[i+c]=d[l+c]*(1-f)+d[r+c]*f;}}
    const canvas=el('canvas','clean-background');canvas.width=w;canvas.height=h;canvas.getContext('2d').putImageData(bytes,0,0);parent.prepend(canvas);
  }
  const mattes=new Map();
  async function matte(id){
    if(mattes.has(id))return mattes.get(id);
    const image=await loadImage(id+'-card.jpg'),canvas=document.createElement('canvas');canvas.width=image.naturalWidth;canvas.height=image.naturalHeight;
    const ctx=canvas.getContext('2d',{willReadFrequently:true});ctx.drawImage(image,0,0);const im=ctx.getImageData(0,0,canvas.width,canvas.height),d=im.data,w=canvas.width,h=canvas.height;
    const shoes=id==='natsuki'?[[[174,549],[194,544],[209,546],[212,562],[198,574],[177,578],[167,574],[169,564]],[[264,555],[282,564],[293,575],[300,590],[291,596],[273,594],[263,583],[258,569]]]:[[[210,533],[228,535],[234,551],[237,567],[230,574],[212,574],[206,566],[207,548]],[[265,535],[282,536],[284,553],[285,567],[279,575],[261,574],[257,567],[260,548]]];
    const inside=(x,y,polygon)=>{let yes=false;for(let a=0,b=polygon.length-1;a<polygon.length;b=a++){const [ax,ay]=polygon[a],[bx,by]=polygon[b];if((ay>y)!==(by>y)&&x<(bx-ax)*(y-ay)/(by-ay)+ax)yes=!yes;}return yes;};
    for(let y=0;y<h;y++){
      const l=(y*w+8)*4,r=(y*w+w-9)*4;
      for(let x=0;x<w;x++){const i=(y*w+x)*4,f=x/(w-1);let delta=0;for(let c=0;c<3;c++)delta+=(d[i+c]-(d[l+c]*(1-f)+d[r+c]*f))**2;
        const distance=Math.sqrt(delta);d[i+3]=Math.max(0,Math.min(255,(distance-33)*11));
        const shoe=y>h*.8&&shoes.some(p=>inside(x*480/w,y*642/h,p));
        if(shoe)d[i+3]=255;
        else if(y>h*.63&&d[i+2]>d[i]*1.3&&d[i+2]>d[i+1]*1.08)d[i+3]=0;
        if(y>h*.94)d[i+3]=0;
      }
    }
    ctx.putImageData(im,0,0);mattes.set(id,canvas);return canvas;
  }
  async function addMatte(id,box,version){const source=await matte(id);if(generation!==version)return;const canvas=place(el('canvas','locker-home-model'),...box);canvas.width=source.width;canvas.height=source.height;canvas.getContext('2d').drawImage(source,0,0);media.append(canvas);}
  async function composeOtherLobby(id,version){
    const image=await loadImage('lobby-yuri-idle.jpg');if(generation!==version)return;
    const canvas=el('canvas','scene-film');canvas.width=1133;canvas.height=744;const ctx=canvas.getContext('2d',{willReadFrequently:true});ctx.drawImage(image,0,0,1133,744);
    // Fill only the old outfit's narrow silhouette, keeping the recorded world and controls.
    const im=ctx.getImageData(0,0,1133,744),d=im.data;
    for(let y=183;y<634;y++){const left=490,right=625;for(let x=left;x<=right;x++){const f=(x-left)/(right-left),i=(y*1133+x)*4,l=(y*1133+left-3)*4,r=(y*1133+right+3)*4;for(let c=0;c<3;c++)d[i+c]=d[l+c]*(1-f)+d[r+c]*f;}}
    ctx.putImageData(im,0,0);media.append(canvas);await addMatte(id,[30.5,14.5,37,80],version);
  }
  window.addEventListener('resize',fit);window.visualViewport?.addEventListener('resize',()=>{if(document.activeElement?.tagName!=='INPUT')fit();});
  window.addEventListener('pageshow',event=>{if(event.persisted)restart();});
  window.addEventListener('keydown',event=>{if(event.key==='Escape'){event.preventDefault();if(controls.querySelector('.context-menu'))controls.querySelector('.context-menu').remove();else back();}if(scene==='shop'&&['ArrowUp','ArrowDown'].includes(event.key)){event.preventDefault();shop(page+(event.key==='ArrowDown'?1:-1));}});
  window.fortniteCoupon=Object.freeze({getState:()=>({...state,scene,code:CODE,project:'fortnite-coupon-standalone'}),ready:Promise.resolve()});
  restart();
})();

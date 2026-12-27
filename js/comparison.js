(() => {
  'use strict';
  for(const wrapper of document.querySelectorAll('[data-comparison]')){
    const slider=wrapper.querySelector('input[type=range]');
    const stops=wrapper.querySelectorAll('[data-reveal]');
    const before=wrapper.querySelector('.comparison-before');
    const after=wrapper.querySelector('.comparison-after');
    const tray=wrapper.querySelector('.transformation-track');
    function paint(){
      const value=slider.valueAsNumber;
      wrapper.style.setProperty('--reveal',value+'%');
      wrapper.style.setProperty('--rail-position-number',String(1-value/100));
      slider.setAttribute('aria-valuetext',value+' percent before, '+(100-value)+' percent after');
      for(const b of stops)b.setAttribute('aria-pressed',String(Number(b.dataset.reveal)===value));
      if(!tray){
        const width=before.getBoundingClientRect().width;
        for (const [panel,portion] of [[before,value],[after,100-value]]){
          const tag=panel.querySelector('.compare-tag');
          tag.style.visibility=width*portion/100>=tag.offsetWidth+36?'visible':'hidden';
        }
      }
    }
    function set(value){slider.value=value;paint()}
    for(const button of stops)button.addEventListener('click',()=>set(button.dataset.reveal));
    slider.addEventListener('input',paint);
    window.addEventListener('resize',paint);
    paint();
    if(!tray)continue;
    function updateImage(container,src,alt){
      const img=container.querySelector('img');
      img.alt=alt;
      img.srcset=src.replace('.webp','-mobile.webp')+' 600w, '+src+' 724w';
      img.src=src;
    }
    tray.addEventListener('click',e=>{
      const selected=e.target.closest('[data-transformation-scene]');
      if(!selected)return;
      const d=selected.dataset;
      for(const card of tray.querySelectorAll('[data-transformation-scene]')){
        card.setAttribute('aria-pressed',String(card.dataset.key===d.key));
      }
      updateImage(before,d.before,d.beforeAlt);
      updateImage(after,d.after,d.afterAlt);
      wrapper.querySelector('[data-scene-title]').textContent=d.title+'.';
      wrapper.querySelector('[data-scene-status]').textContent=d.title+'.';
      slider.setAttribute('aria-label','Explore '+d.title.toLowerCase()+' comparison');
      set(50);
    });
  }
})();

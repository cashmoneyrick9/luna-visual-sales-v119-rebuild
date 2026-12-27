(() => {
  'use strict';
  const one = selector => document.querySelector(selector);
  const all = selector => [...document.querySelectorAll(selector)];

  // The same public folder also works as an offline, unzipped file preview.
  if (location.protocol === 'file:') {
    const base = new URL('../', document.currentScript.src);
    for (const link of all('a[href^="/"]')) {
      const [path, parameters] = link.getAttribute('href').slice(1).split('?');
      link.href = new URL(path+'index.html'+(parameters ? '?'+parameters : ''),base);
    }
  }
  const menu = one('#mobile-menu');
  const opener = one('.menu-button');
  const page = one('main');
  const header = one('.header');
  const footer = one('.footer');
  const screen = matchMedia('(max-width:680px)');
  let y = 0;
  function showMenu(open) {
    if (open === !menu.hidden) return;
    if (open) {
      y = window.scrollY;
      document.body.style.setProperty('--menu-scrollbar-width',(innerWidth-document.documentElement.clientWidth)+'px');
      document.body.style.setProperty('--mobile-menu-top',header.offsetHeight+'px');
      document.body.style.top = -y+'px';
    }
    document.body.classList.toggle('menu-open',open);
    menu.hidden = !open;
    opener.setAttribute('aria-expanded',String(open));
    opener.setAttribute('aria-label',open?'Close menu':'Open menu');
    page.inert = footer.inert = one('.skip-link').inert = open;
    if (!open) {
      document.body.style.removeProperty('top');
      document.body.style.removeProperty('--menu-scrollbar-width');
      document.body.style.removeProperty('--mobile-menu-top');
      window.scrollTo({top:y,behavior:'instant'});
      if (screen.matches) opener.focus({preventScroll:true});
    }
  }
  opener.addEventListener('click',()=>showMenu(menu.hidden));
  document.addEventListener('keydown',e=>{
    if(menu.hidden) return;
    if(e.key==='Escape') showMenu(false);
    if(e.key==='Tab'){
      const first=header.querySelector('a'),last=menu.querySelector('a:last-of-type');
      if(e.shiftKey && document.activeElement===first){e.preventDefault();last.focus()}
      else if(!e.shiftKey && document.activeElement===last){e.preventDefault();first.focus()}
    }
  });
  screen.addEventListener('change',()=>showMenu(false));
  window.addEventListener('pagehide',()=>showMenu(false));
  menu.addEventListener('click',e=>{if(e.target.closest('a'))showMenu(false)});

  for(const dialog of all('dialog')){
    dialog.querySelector('.dialog-close').addEventListener('click',()=>dialog.close());
    dialog.addEventListener('click',e=>{
      if(e.target!==dialog) return;
      const rect=dialog.getBoundingClientRect();
      if(e.clientX<rect.left || e.clientX>rect.right || e.clientY<rect.top || e.clientY>rect.bottom)dialog.close();
    });
  }
  one('[data-preview-details]').addEventListener('click',()=>one('#preview-dialog').showModal());
  for(const button of all('[data-view-image]')){
    button.addEventListener('click',()=>{
      const image=one('#lightbox-image');
      image.src=button.dataset.viewImage;
      image.alt=button.querySelector('img').alt;
      one('#lightbox-caption').textContent=button.dataset.imageCaption;
      one('#image-dialog').showModal();
    });
  }
  const filters=all('[data-filter]');
  for(const button of filters){
    button.addEventListener('click',()=>{
      const selected=button.dataset.filter;
      for(const filter of filters){
        filter.classList.toggle('active',filter===button);
        filter.setAttribute('aria-pressed',String(filter===button));
      }
      let count=0;
      for(const card of all('.portfolio-grid [data-category]')){
        card.hidden=selected!=='all' && selected!==card.dataset.category;
        if(!card.hidden)count++;
      }
      one('.result-count').textContent=count+' project'+(count===1?'':'s');
    });
  }

  // Nothing in this form is sent to a server or written to browser storage.
  const form=one('#estimate-form');
  if(!form) return;
  const success=one('#form-success');
  const service=one('#project-service');
  const initial=new URLSearchParams(location.search).get('service');
  if([...service.options].some(o=>o.value===initial)) service.value=initial;
  const fields={service,area:one('#property-area'),notes:one('#project-notes'),
    timing:one('#project-timing'),budget:one('#project-budget'),
    name:one('#contact-name'),email:one('#contact-email')};
  for(const field of Object.values(fields)){
    field.addEventListener('input',()=>field.setCustomValidity(''));
  }
  function bringIntoView(target){
    target.focus({preventScroll:true});
    target.scrollIntoView({behavior:'instant',block:'start'});
  }
  form.addEventListener('submit',event=>{
    event.preventDefault();
    for(const [key,field] of Object.entries(fields)){
      const value=field.value.trim();
      if(field.required && !value){
        field.setCustomValidity('Please fill out this field.');
        field.reportValidity();
        return;
      }
      one('#preview-'+key).textContent=value;
      const row=one('#preview-'+key+'-row');
      if(row)row.hidden=!value;
    }
    form.hidden=true;
    success.hidden=false;
    bringIntoView(success);
  });
  one('#try-again').addEventListener('click',()=>{
    form.reset();
    for(const value of all('.request-preview dd'))value.textContent='';
    form.hidden=false;
    success.hidden=true;
    bringIntoView(service);
  });
})();

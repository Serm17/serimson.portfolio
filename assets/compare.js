(()=>{
  const root=document.querySelector('#compare');
  const modal=root.querySelector('dialog');
  const viewport=modal.querySelector('.scrollview');
  const canvas=viewport.firstElementChild;
  const zoom=modal.querySelector('#zoom');
  let full=false;
  const fit=()=>{
    if(!modal.open)return;
    const frame=canvas.firstElementChild;
    const w=full?1440:Math.min(1440,viewport.clientWidth);
    const h=Math.max(900,frame.contentDocument?.body?.scrollHeight||0);
    frame.style.height=h+'px';
    frame.style.transform='scale('+w/1440+')';
    canvas.style.width=w+'px';
    canvas.style.height=Math.ceil(h*w/1440)+'px';
    zoom.textContent=full?'화면 맞춤':'원본 크기';
  };
  new ResizeObserver(fit).observe(viewport);
  zoom.onclick=()=>{full=!full;fit()};
  modal.querySelector('#dismiss').onclick=()=>modal.close();
  modal.onclose=()=>canvas.replaceChildren();
  root.querySelectorAll('.snapshot').forEach(box=>{
    const preview=box.querySelector('iframe');
    new ResizeObserver(()=>preview.style.transform='scale('+box.clientWidth/1440+')').observe(box);
    box.querySelector('button').onclick=()=>{
      modal.querySelector('strong').textContent=box.previousElementSibling.textContent;
      const frame=preview.cloneNode(false);
      frame.onload=()=>{fit();frame.contentDocument?.fonts.ready.then(fit)};
      canvas.replaceChildren(frame);
      full=false;
      modal.showModal();
      viewport.scrollTo(0,0);
      fit();
    };
  });
})();

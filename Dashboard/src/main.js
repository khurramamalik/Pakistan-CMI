/* ===== boot ===== */
(function(){
  const h=location.hash.slice(1); if(h&&PAGES.some(p=>p.id===h))state.page=h;
  initControls(); refresh();
})();

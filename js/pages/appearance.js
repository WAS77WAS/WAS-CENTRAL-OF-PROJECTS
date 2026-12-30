// Read before paint. Keep the storefront's resolved theme separate from system preference.
(()=>{
 const root=document.documentElement, media=matchMedia("(prefers-color-scheme: dark)");
 let mode="dark";
 try{
   const read=k=>JSON.parse(localStorage.getItem("gz."+k)||"null");
   mode=read("followOS")?"system":read("theme")==="light"||(!read("theme")&&read("light"))?"light":"dark";
   if(read("lang")==="ar"){root.lang="ar";root.dir="rtl"}
 }catch{}
 function paint(){
   const theme=mode==="system"?(media.matches?"dark":"light"):mode;
   root.dataset.theme=theme; root.style.colorScheme=theme;
   if(window.GZ?.state)GZ.state.theme=theme;
 }
 window.wasAppearance={get mode(){return mode},set(v){
   if(!["light","dark","system"].includes(v))return;
   mode=v;paint();GZ.save("followOS",mode==="system");GZ.save("theme",root.dataset.theme);
 }};
 media.addEventListener("change",paint);paint();
})();

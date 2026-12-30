import { ARRIVING_FOR, ARRIVING_KEY } from "@/lib/sections";

/**
 * Tiny <head> script for a guest whose tap in another page's menu ended in a full page load
 * (see `navigateToInvitation`): hides the closed envelope until <Experience> has put the
 * invitation in its place. The 5 s limit means the page can never stay hidden.
 */
export function ArrivalHead() {
  const script = `(function(){try{
if(location.pathname!=="/")return;
var s=JSON.parse(sessionStorage.getItem(${JSON.stringify(ARRIVING_KEY)})||"null");
if(!s||Date.now()-s.at>${ARRIVING_FOR})return;
var h=document.documentElement;h.setAttribute("data-ea-arriving","");
setTimeout(function(){h.removeAttribute("data-ea-arriving")},5000)
}catch(e){}})();`;
  return <script id="ea-arrival-boot" dangerouslySetInnerHTML={{ __html: script }} />;
}

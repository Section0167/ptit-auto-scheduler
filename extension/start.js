const REPO_URL='https://github.com/Section0167/ptit-auto-scheduler'
const RELEASE_API='https://api.github.com/repos/Section0167/ptit-auto-scheduler/releases/latest'
const RELEASES_PAGE=REPO_URL+'/releases/latest'

function cmpVer(a,b){
  const pa=String(a||'').replace(/^v/i,'').split('.').map(n=>parseInt(n,10)||0)
  const pb=String(b||'').replace(/^v/i,'').split('.').map(n=>parseInt(n,10)||0)
  for(let i=0;i<Math.max(pa.length,pb.length,3);i++){
    const d=(pa[i]||0)-(pb[i]||0)
    if(d)return d>0?1:-1
  }
  return 0
}

async function checkUpdate(){
  const current=chrome.runtime.getManifest().version
  try{
    const res=await fetch(RELEASE_API,{headers:{Accept:'application/vnd.github+json'},cache:'no-store'})
    if(!res.ok)throw Error('HTTP '+res.status)
    const data=await res.json()
    const latest=String(data.tag_name||'').replace(/^v/i,'')
    if(!latest)throw Error('Thiếu mã phiên bản')
    const htmlUrl=typeof data.html_url==='string'&&data.html_url.startsWith(REPO_URL+'/')?data.html_url:RELEASES_PAGE
    const zipAsset=Array.isArray(data.assets)?data.assets.find(a=>typeof a?.name==='string'&&a.name.endsWith('.zip')&&typeof a.browser_download_url==='string'&&a.browser_download_url.startsWith(REPO_URL+'/')):null
    return {
      ok:true,
      current,
      latest,
      hasUpdate:cmpVer(latest,current)>0,
      releaseUrl:htmlUrl,
      downloadUrl:zipAsset?.browser_download_url||''
    }
  }catch(e){
    return {ok:false,current,releaseUrl:RELEASES_PAGE,error:e?.message||'Lỗi kết nối'}
  }
}

async function inject(tab) {
  if (!/^https:\/\/dkmh\.ptit\.edu\.vn\/course-registration\/?([?#]|$)/.test(tab.url || '')) return
  await chrome.scripting.executeScript({target:{tabId:tab.id},files:['engine.js','panel.js']})
}
chrome.runtime.onInstalled.addListener(async () => {
  const tabs = await chrome.tabs.query({url:'https://dkmh.ptit.edu.vn/course-registration*'})
  await Promise.allSettled(tabs.map(inject))
})
chrome.action.onClicked.addListener(async tab=>{
  if(!tab.url?.startsWith('https://dkmh.ptit.edu.vn/course-registration'))return
  await inject(tab)
  await chrome.scripting.executeScript({target:{tabId:tab.id},func:()=>{
    const button=document.querySelector('#ptit-fast')?.shadowRoot?.querySelector('#open')
    if(!button)return
    if(!button.disabled)return button.click()
    const ready=new MutationObserver(()=>{ready.disconnect();button.click()})
    ready.observe(button,{attributes:true,attributeFilter:['disabled']})
  }})
})
chrome.runtime.onMessage.addListener((msg,_sender,sendResponse)=>{
  if(msg?.type==='ptit-check-update'){
    checkUpdate().then(sendResponse)
    return true
  }
})

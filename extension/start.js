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

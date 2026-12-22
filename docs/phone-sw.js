// Push only. Leave private content, authentication and asset updates to the browser.
self.addEventListener('install',event=>event.waitUntil(self.skipWaiting()));
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()));
const home=self.registration.scope;
self.addEventListener('push',event=>{
  let message={};
  try {message=event.data?.json()||{};} catch { /* show a generic alert */ }
  if(message.badge&&'setAppBadge' in self.navigator)event.waitUntil(self.navigator.setAppBadge(message.badge).catch(()=>{}));
  event.waitUntil(self.registration.showNotification('我们的小窝',{
    body:message.body||'小窝有新动态，打开看看吧。',
    icon:new URL('nest-192.png',home).href,tag:message.tag,data:{href:message.href}
  }));
});
self.addEventListener('notificationclick',event=>{
  event.notification.close();
  const href=event.notification.data?.href;
  const path=typeof href==='string'&&/^\/(?:memories|wishes|invitations|anniversaries)?(?:\?[a-z]+=[0-9a-f-]{36})?$/.test(href)?href:'/';
  const target=home+'#'+path;
  event.waitUntil((async()=>{
    const windows=await self.clients.matchAll({type:'window',includeUncontrolled:true});
    const client=windows.find(c=>c.url.split('#')[0]===home);
    if(!client)return self.clients.openWindow(target);
    await client.focus();
    client.postMessage({type:'open-notification',path});
  })());
});

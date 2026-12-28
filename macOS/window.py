import AppKit as A, WebKit as W, objc
from Foundation import NSObject,NSURL,NSURLRequest,NSData
from pathlib import Path
import json,os
app=A.NSApplication.sharedApplication()
app.setActivationPolicy_(A.NSApplicationActivationPolicyRegular)
class StudioController(NSObject, protocols=[objc.protocolNamed('WKUIDelegate'),objc.protocolNamed('WKScriptMessageHandler'),objc.protocolNamed('NSWindowDelegate'),objc.protocolNamed('NSApplicationDelegate')]):
    def applicationWillTerminate_(self,n):
        stopServer()
    def windowWillClose_(self,n):
        app.terminate_(None)
    def folder_(self,sender):
        A.NSWorkspace.sharedWorkspace().openURL_(NSURL.fileURLWithPath_(str(config)))
    def userContentController_didReceiveScriptMessage_(self,controller,msg):
        if not msg.frameInfo().isMainFrame() or not str(msg.frameInfo().request().URL().absoluteString()).startswith('http://127.0.0.1:8765/'):return
        if msg.name() in ('configuration','grade'):
            grade=msg.name()=='grade'
            path=config/('plc.json' if grade else 'skills.json')
            try:
                body=str(msg.body())
                if body=='load':
                    payload=json.loads(path.read_text('utf-8-sig'))
                    view.evaluateJavaScript_completionHandler_('loadPLC('+json.dumps(payload)+')',None)
                    return
                data=json.loads(body)
                keys={prefix+str(i+1).zfill(2) for prefix,n in [('IN',21),('OUT',16)] for i in range(n)}
                if grade:keys={prefix+format(i,'o') for prefix in 'XY' for i in range(16)}
                if grade and 'EPC_Req' in data['nodes']:keys.update('EPC_Done EPC_Error EPC_Rx EPC_Req EPC_Write EPC_Tx'.split())
                if not data['endpoint'].startswith('opc.tcp://') or set(data['nodes'])!=keys or len(set(data['nodes'].values()))!=len(keys):raise ValueError()
                tmp=path.with_suffix('.tmp')
                tmp.write_text(json.dumps(data,ensure_ascii=False,indent=2))
                os.replace(tmp,path)
                status='已儲存，請重新連線'
            except Exception:
                status='讀寫失敗，請檢查設定檔'
            view.evaluateJavaScript_completionHandler_("document.getElementById('cfgMsg').textContent="+json.dumps(status),None)
            return
        body=msg.body()
        name=Path(str(body['name'])).name
        if not name.endswith(('.json','.csv')):return
        panel=A.NSSavePanel.savePanel()
        panel.setNameFieldStringValue_(name)
        if name=='skills.json':panel.setDirectoryURL_(NSURL.fileURLWithPath_(str(config)))
        if panel.runModal()==A.NSModalResponseOK:
            data=NSData.alloc().initWithBase64EncodedString_options_(body['data'],0)
            if data is None or not data.writeToURL_atomically_(panel.URL(),True):
                alert('無法寫入，請改選其他資料夾。')
    def webView_runOpenPanelWithParameters_initiatedByFrame_completionHandler_(self,v,p,frame,done):
        panel=A.NSOpenPanel.openPanel()
        panel.setAllowsMultipleSelection_(False)
        done(panel.URLs() if panel.runModal()==A.NSModalResponseOK else None)
    def webView_runJavaScriptAlertPanelWithMessage_initiatedByFrame_completionHandler_(self,v,msg,frame,done):
        alert(msg);done()
    def webView_runJavaScriptConfirmPanelWithMessage_initiatedByFrame_completionHandler_(self,v,msg,frame,done):
        done(alert(msg,True))
    def webView_createWebViewWithConfiguration_forNavigationAction_windowFeatures_(self,v,c,action,f):
        link=action.request().URL()
        if link.scheme()=='https':A.NSWorkspace.sharedWorkspace().openURL_(link)
        return None

def alert(msg,confirm=False):
    a=A.NSAlert.alloc().init()
    a.setMessageText_(msg);a.addButtonWithTitle_('確定')
    if confirm:a.addButtonWithTitle_('取消')
    return a.runModal()==A.NSAlertFirstButtonReturn

controller=StudioController.alloc().init()
app.setDelegate_(controller)
menu=A.NSMenu.alloc().init()
app.setMainMenu_(menu)
def group(title,items):
    top=menu.addItemWithTitle_action_keyEquivalent_(title,None,'')
    sub=A.NSMenu.alloc().initWithTitle_(title);top.setSubmenu_(sub)
    for label,action,key in items:
        item=sub.addItemWithTitle_action_keyEquivalent_(label,action,key)
        if action=='folder:':item.setTarget_(controller)
group('SimLab Studio',[('開啟 PLC 設定資料夾','folder:',','),('隱藏 SimLab Studio','hide:','h'),('結束 SimLab Studio','terminate:','q')])
group('編輯',[('剪下','cut:','x'),('複製','copy:','c'),('貼上','paste:','v'),('全選','selectAll:','a')])
group('視窗',[('最小化','performMiniaturize:','m'),('關閉','performClose:','w')])
frame=A.NSScreen.mainScreen().visibleFrame()
win=A.NSWindow.alloc().initWithContentRect_styleMask_backing_defer_(frame,15,A.NSBackingStoreBuffered,False)
win.setFrame_display_(frame,True)
win.setTitle_('SimLab Studio    |    Industry 4.0')
win.setReleasedWhenClosed_(False)
win.setDelegate_(controller)
cfg=W.WKWebViewConfiguration.alloc().init()
cfg.userContentController().addScriptMessageHandler_name_(controller,'saveFile')
cfg.userContentController().addScriptMessageHandler_name_(controller,'configuration')
cfg.userContentController().addScriptMessageHandler_name_(controller,'grade')
js="""const clickLink=HTMLAnchorElement.prototype.click;
HTMLAnchorElement.prototype.click=function(){
 if(!this.download||this.protocol!=='blob:')return clickLink.call(this);
 const name=this.download;
 fetch(this.href).then(r=>r.blob()).then(b=>{
 const reader=new FileReader();
 reader.onload=()=>window.webkit.messageHandlers.saveFile.postMessage({name,data:reader.result.split(',')[1]});
 reader.readAsDataURL(b)
 }).catch(()=>alert('儲存失敗'))
}"""
cfg.userContentController().addUserScript_(W.WKUserScript.alloc().initWithSource_injectionTime_forMainFrameOnly_(js,W.WKUserScriptInjectionTimeAtDocumentStart,True))
view=W.WKWebView.alloc().initWithFrame_configuration_(win.contentView().bounds(),cfg)
view.setUIDelegate_(controller)
win.setContentView_(view)
view.loadRequest_(NSURLRequest.requestWithURL_(NSURL.URLWithString_(url)))
win.makeKeyAndOrderFront_(None);win.makeFirstResponder_(view)
app.activateIgnoringOtherApps_(True)
app.run()

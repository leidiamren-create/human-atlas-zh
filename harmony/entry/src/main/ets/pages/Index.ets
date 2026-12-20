import { webview } from '@kit.ArkWeb';

@Entry
@Component
struct Index {
  private controller: webview.WebviewController = new webview.WebviewController();
  @State failed: boolean = false;
  private inStudy: boolean = false;

  onBackPress(): boolean {
    if (!this.inStudy || this.failed) {
      return false;
    }
    this.controller.runJavaScript('window.studyBack?.()').catch(() => {
      this.failed = true;
    });
    return true;
  }

  build() {
    Stack() {
      if (this.failed) {
        Column({ space: 16 }) {
          Text('图谱加载中断').fontSize(22)
          Button('重新打开图谱').onClick(() => {
            this.inStudy = false;
            this.failed = false;
          })
        }
      } else {
        Web({ src: $rawfile('web/index.html'), controller: this.controller })
          .width('100%').height('100%')
          .javaScriptAccess(true)
          .fileAccess(false)
          .zoomAccess(false)
          .onPageEnd(() => {
            this.controller.runJavaScript(`
              const syncStudy = () => {
                document.title = document.querySelector('#study [data-do=back],#study [data-do=exit]') ?
                  '专题浏览' : '人体图谱';
              };
              new MutationObserver(syncStudy).observe(document.body,{childList:true,subtree:true});
              syncStudy();
            `).catch(() => { this.failed = true; });
          })
          .onTitleReceive((event) => {
            this.inStudy = event.title === '专题浏览';
          })
          .onRenderExited(() => { this.failed = true; })
          .onErrorReceive((event) => {
            if (event.request.isMainFrame()) {
              this.failed = true;
            }
          })
      }
    }.width('100%').height('100%').backgroundColor('#F3F4F4')
  }
}

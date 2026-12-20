# 发布安卓更新

正式分发给这组用户的版本从 0.8.1 开始接收更新。启动时读取 android-updates 分支的 latest.properties，失败时回退到 GitHub Contents API。用户同意后才下载 GitHub Release 的完整 APK，验证长度、SHA-256、包名、版本、最低系统要求与签名证书后交给系统安装。

1. 在 web/pwa 分支递增 AndroidManifest.xml 的 versionCode 并更新三段式 versionName，维持原包名和签名。新增 android/RELEASE-版本号.md，首段第一行作为更新提示。
2. 在已配置 Android SDK、ATLAS_KEY 和 ATLAS_PASS 的签名机上运行 python build.py --apk 和 python android/publish.py --record。仅提交代码、发布说明与新生成的 android/release-版本号.json 公开回执，不提交密钥、口令或本地配置。
3. 将这些改动一起推送到 web/pwa。Publish Android updates 会还原已签名的 APK，发布 v版本号-android，核对线上资源摘要后再推进清单。相同或更低的版本号不会触发安装提示。

本地运行 python android/channel.py 只在已还原 APK 的同一目录生成清单。单独上传 APK、修改网页或发布其他平台的版本不会触发安卓更新。

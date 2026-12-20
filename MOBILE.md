# iOS 与 HarmonyOS NEXT 开发预览 0.5.1

两个平台共用 Android 0.5 的中文图谱和 3D 引擎。模型、索引、动作、样式及署名文件都随应用安装。只作解剖教学示意，颜色表示参与分工，不能用作肌电、诊断或康复处方。目标设备需要支持 WebGL 2。

## 直接打开含资源的工程

- **iPhone、iPad**　用 Mac 上的 Xcode 26 打开 ios/HumanAtlas.xcodeproj，选 HumanAtlas 和模拟器运行。最低目标为 iOS 16。长按桌面图标可打开四个专题。实机运行需在 Signing & Capabilities 选开发团队，改用该团队可注册的 Bundle ID。
- **鸿蒙手机、平板**　用 DevEco Studio 打开 harmony 目录。工程采用 ArkTS Stage、ArkWeb 和本地 rawfile，最低兼容 HarmonyOS 5.0 API 12。按设备和账号配置签名后运行 entry。专题中系统返回键用于回到图谱。
- **Windows 快速预览**　解压整个工程，在支持 WebGL 2 的浏览器中打开 ios/Web/index.html 或 harmony/entry/src/main/resources/rawfile/web/index.html。不要只复制 HTML。

## 从 Git 仓库生成资源

仓库只跟踪源文件和图标。用 Python 3.12 在仓库根目录执行以下命令。首次构建需联网获取有固定哈希的基线资源。已解压且带有完整 Web 目录的工程可跳过此步。

~~~sh
python3 build.py
python3 verify.py
python3 mobile/prepare.py
~~~

也可给最后一条命令传 ios 或 harmony。转换脚本把 ES 模块打包为普通脚本，将模型逐块编码，再逐字节回读验证。运行时无需本地服务器、网络权限或跨域文件访问。安装 Chrome 和 playwright-core 后可执行以下断网回归。

~~~sh
node tests/run.cjs ios/Web/index.html
node tests/run.cjs harmony/entry/src/main/resources/rawfile/web/index.html
~~~

## 本次构建

GitHub Actions 的 [Apple 构建记录](https://github.com/leidiamren-create/human-atlas-zh/actions/runs/50633356784) 包含未签名真机 IPA 及模拟器包。[鸿蒙构建记录](https://github.com/leidiamren-create/human-atlas-zh/actions/runs/50633420038) 包含未签名 HAP 及 APP。构建附件有保留期限。各包解压后，26 个图谱资源均与本地断网测试版本逐字节一致。

iPhone 模拟器已启动应用并切换到深蹲的蹲底阶段，[模拟器截图和检查记录](https://github.com/leidiamren-create/human-atlas-zh/actions/runs/50633356784/artifacts/17369506151)可供核对。鸿蒙离线资源已在桌面 Chrome 的手机尺寸下回归，尚未在 ArkWeb 设备上验证。两个平台均未进行真机测试。

## 安装及提交前

- 未签名 IPA 不能直接安装到 iPhone。模拟器包只能在相应架构的 Mac 模拟器里运行。使用 Apple Developer 团队的正式标识和签名重新 Archive，先做 TestFlight 真机测试。参阅 [Apple 提交要求](https://developer.apple.com/support/upcoming-requirements/) 和 [审核指南 4.2](https://developer.apple.com/app-store/review/guidelines/#minimum-functionality)。
- 鸿蒙 HAP 需调试签名后用于对应测试设备。上架应使用与 AppGallery Connect 登记包名匹配的发布证书和 Profile，重新生成签名 APP。参阅 [华为上架签名说明](https://developer.huawei.com/consumer/cn/doc/HarmonyOS-Guides/ide-publish-app/)。
- 建议分别测试小屏和大屏、横竖屏切换、离线冷启动、后台恢复、连续切换专题、双指缩放和长时间播放。准备实际设备截图、支持页、隐私政策和所需声明。核对所有模型的署名、相同方式共享要求及分发条件。应用中包含 ATTRIBUTION.md、LICENSE.txt 和 THIRD_PARTY_NOTICES.txt。原始来源和变更见根目录 README.md 与 MUSCLES.md。
- 两端包标识暂定 org.humanatlas.zh.study，未注册。修改 Apple 包标识时请同步更新模拟器检查中的标识。开发证书、签名密钥及本机配置应留在本机。

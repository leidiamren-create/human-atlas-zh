# [人体解剖图谱 · 中文 3D](https://leidiamren-create.github.io/human-atlas-zh/)

直接分享 https://leidiamren-create.github.io/human-atlas-zh/ 即可。无需注册账号。图谱及运动演示在设备上运行，不调用第三方模型接口。模型为解剖教学示意，颜色表示运动分工，不是实测肌电。

## 首次打开

1. 用系统浏览器打开链接，建议用 Wi-Fi。微信、QQ 内置浏览器的离线能力可能受限，可以从菜单选择在浏览器打开。
2. 等待约 42 MB 的离线内容下载、校验完成。右上角「✓ 离线」表示已保存。点它查看状态或分享给朋友。
3. iPhone、iPad 用 Safari 的「分享 → 添加到主屏幕」。安卓在浏览器菜单选「安装应用」或「添加到主屏幕」。华为浏览器可尝试「菜单 → 添加至桌面」。安装方式取决于系统与浏览器版本，可能只生成网页快捷方式。
4. 首次从桌面图标进入时请保持联网，查看该窗口是否也显示「✓ 离线」。不同浏览器或独立窗口的缓存可能分开保存。

需要支持 WebGL 2 的设备。离线模式还需要 Service Worker 和缓存存储。空间不足、系统清理或清除网站数据后需要联网重新下载。外部资料链接需要网络。普通浏览器中可选在线打开。使用 GitHub Pages 国际托管，国内不同网络可能出现延迟或访问失败。

## 0.8.0 切换模型

顶部选择「男」或「女」，切换时重新载入当前设备上的模型并回到肌肉层，选择会保存在本机。女性教学模型没有体表选项，保留肌肉、内部、骨骼与专题。男性体表改成平滑白模，肌肉层默认收起男性生殖系统、尿道和相关血管，通过「内部」仍能查看内部解剖。女性骨盆和部分器官来自 HuBMAP，共用肌肉和神经按比例配准，详见[模型范围及来源](PROFILES.md)。

## 0.7.0 点选与查看深层

- 点一次结构，青色高亮和引线显示点中的部位。再点同一结构或按「聚焦」放大。拖动旋转时圆点跟随所选位置。搜索结果使用模型表面上的代表点。高亮可透过遮挡显示，便于寻找深层结构。
- 在「多选」中依次点按可做左右或相邻部位对照。再点一次或点下方带 × 的名称可移出对照。长列表最多同时展示十个引线标签。
- 「透明」保留淡色轮廓，点按穿透到后方。「隐藏」移走所选结构。「单独显示」暂时收起周围结构，按「显示周围」返回。
- 「连续隐藏」开启后，点按会直接移除最前方一个部件。按钮变橙时点「退出隐藏」切回普通点选。拖动旋转和双指缩放不会触发隐藏。
- 「撤销」逐步恢复隐藏和透明。「恢复」一次清除两类手动改动。切换系统保留改动，恢复后仍遵循系统开关。右侧重置按钮回到初始图层和视角。
- 上方「图层」中点名称单独浏览该系统，点开关叠加多个系统。「分离」展开位置滑杆。选中后的「资料」保留完整说明、英文原名、编号和来源。

交互参考了[西安医学院发布的维萨里 3D 解剖说明书](https://lib.xiyi.edu.cn/weisali3Drentishuzijiepouziyuankushiyongliuchengshuomingshu.pdf#page=6)、[BioDigital 的结构操作与撤销](https://support.biodigital.com/hc/en-us/articles/360052240974-Best-practices-for-using-3D-models-in-presentations)及 [Visible Body 的选中与透明操作](https://www.visiblebody.com/blog/getting-students-up-to-speed-with-courseware-best-practices)。界面使用本项目的代码和图谱资源。

## 已装到桌面后如何更新

联网打开会检查版本。下载并校验完成后，关闭所有旧图谱窗口再打开，或点右上角的「离线」或「有更新」→「更新并重新打开」。无需重新添加桌面图标。旧窗口在更新完成前仍可使用。离线时保留当前版本，清除网站数据则需要重新下载。

## 项目维护

网页沿用原始中文图谱、动作和索引生成流程。使用 Python 3.14，从仓库根目录依次执行以下命令。

~~~sh
python -m pip install pillow==12.2.0
python build.py
python verify.py
python pwa/build.py
python -m http.server 8010 --directory build/pwa
~~~

在同一台电脑上打开 http://localhost:8010/ 。部署到手机访问的站点时需要 HTTPS。构建脚本下载带完整性校验的 fflate，用作缺少原生解压支持时的本地备用解码器。

- 当前网页源码在 web/pwa 分支。GitHub Actions 构建并校验站点，把纯静态产物放到 site-build 分支。核对后将 gh-pages 快进至该提交。Pages 使用 gh-pages 的根目录。若使用其他主机，上传整个 build/pwa 目录并保持相对路径。
- 模型分成 19 块，字节重排和 gzip 压缩可无损还原。首次下载按文件校验 SHA-256。版本更新时只复用名称含本文件摘要的缓存，完成之前仍可使用旧版本。
- 手机尺寸回归需要 Chrome 和 playwright-core。运行 npm install --no-save --package-lock=false playwright-core@1.66.1 后执行 node tests/pwa.cjs --fault --fallback 验证下载错误恢复、解压、更新和断网交互。设置环境变量 ATLAS_URL 为正式链接并执行 node tests/pwa.cjs 验证在线下载和断网重开。安装 Playwright 的 WebKit 后加 --webkit 可验证离线深蹲展示。
- 来源与授权见 [项目说明](README.md) 和 [肌肉补充数据](MUSCLES.md)。站点保留模型署名、许可证及第三方声明。

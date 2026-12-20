# [人体解剖图谱 · 中文 3D](https://leidiamren-create.github.io/human-atlas-zh/)

直接分享 https://leidiamren-create.github.io/human-atlas-zh/ 即可。无需注册账号。图谱及运动演示在设备上运行，不调用第三方模型接口。模型为解剖教学示意，颜色表示运动分工，不是实测肌电。

## 首次打开

1. 用系统浏览器打开链接，建议用 Wi-Fi。微信、QQ 内置浏览器的离线能力可能受限，可以从菜单选择在浏览器打开。
2. 等待约 40 MB 的离线内容下载、校验完成。右上角「✓ 离线」表示已保存。点它查看状态或分享给朋友。
3. iPhone、iPad 用 Safari 的「分享 → 添加到主屏幕」。安卓在浏览器菜单选「安装应用」或「添加到主屏幕」。华为浏览器可尝试「菜单 → 添加至桌面」。安装方式取决于系统与浏览器版本，可能只生成网页快捷方式。
4. 首次从桌面图标进入时请保持联网，查看该窗口是否也显示「✓ 离线」。不同浏览器或独立窗口的缓存可能分开保存。

需要支持 WebGL 2 的设备。离线模式还需要 Service Worker 和缓存存储。空间不足、系统清理或清除网站数据后需要联网重新下载。外部资料链接需要网络。普通浏览器中可选在线打开。使用 GitHub Pages 国际托管，国内不同网络可能出现延迟或访问失败。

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
- 模型分成 18 块，字节重排和 gzip 压缩可无损还原。首次下载按文件校验 SHA-256。版本更新时只复用名称含本文件摘要的缓存，完成之前仍可使用旧版本。
- 手机尺寸回归需要 Chrome 和 playwright-core。运行 npm install --no-save --package-lock=false playwright-core@1.66.1 后执行 node tests/pwa.cjs --fault --fallback 验证下载错误恢复、解压、更新和断网交互。设置环境变量 ATLAS_URL 为正式链接并执行 node tests/pwa.cjs 验证在线下载和断网重开。安装 Playwright 的 WebKit 后加 --webkit 可验证离线深蹲展示。
- 来源与授权见 [项目说明](README.md) 和 [肌肉补充数据](MUSCLES.md)。站点保留模型署名、许可证及第三方声明。

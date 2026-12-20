# HumanAtlas-ZH 中文 3D 人体解剖图谱

## [下载 Android 0.4 预览版](https://github.com/leidiamren-create/human-atlas-zh/releases/download/v0.4-preview/HumanAtlas-ZH-0.4-preview.apk)

选择 **HumanAtlas-ZH-0.4-preview.apk**。支持 Android 8.0 及以上，需支持 WebGL 2 的新版 Android System WebView。安装后可离线浏览，应用不申请网络权限。

0.4 显示为「人体图谱·研习」，包名为 `org.humanatlas.zh.study`。由于 0.3 的签名密钥未随仓库提供，此版本使用独立签名和包名，可与 [0.3 预览版](https://github.com/leidiamren-create/human-atlas-zh/releases/tag/v0.3-preview) 并排安装。

<p align="center">
  <img src="docs/sole.png" width="31%" alt="左足足底浅层肌群">
  <img src="docs/nerves.png" width="31%" alt="全身神经走行与骨骼参照">
  <img src="docs/peak0.png" width="31%" alt="屈肘演示及主力肌与协同肌图例">
</p>

## 浏览方法

- **足底**　移除了原场景里的地面、圆台和圆环，可直接把人体转到下方。一键切换左足、右足或双足，按四个肌层观察，点按读取名称，可叠加足底内外侧神经示意。
- **神经**　可选择全身、上肢、下肢与足底，切换骨骼参照。原版 139 个神经系统网格以头部为主。本版加入 40 个自绘示意网格，含脊髓、马尾、神经丛和四肢主要分支。可用中英文搜索，如「胫神经」。
- **动作**　左侧肢体演示屈肘、伸肘、肩外展、屈髋、伸髋、屈膝、伸膝、踝背屈与跖屈。红色为主要发力肌，青色为协同肌。可单独查看发力肌、旋转视角、拖动进度、暂停及慢放。示例描述对应运动中的一个阶段，自动回位用于循环播放。
- **图层**　修正胫骨前后肌、腓骨肌、肩胛下肌、肩胛提肌及髂胫束的系统分组。

## 适用范围

本项目用于学习，未经医学专业审校。原始解剖模型为单一成年男性参考，中文翻译和解剖覆盖仍有限。名称标有「示意」的路径是根据解剖走行和模型坐标绘制的简化曲线，粗细经放大，左右镜像，不代表影像分割或精确支配范围。关节使用近似转轴和局部网格变形，未模拟负荷、肌力、真实肌腱滑移或肩胛节律，可能出现穿插。角度表示相对参考姿势的变化量。请勿据此诊断、治疗或制定康复训练计划。

## 开发与验证

0.3 仅发布了 APK。构建脚本从指定 Release 取回经 SHA-256 校验的 0.3 离线资源，复原模型字节顺序，保留原有中文前端和许可，再加入独立的教学模块及新 Android 外壳。旧版编译产物的适配位置有唯一性检查。首次构建需联网，已有 APK 可用 `--base 路径` 指定。

```sh
python build.py
python verify.py
python -m http.server 8080 --bind 127.0.0.1 --directory build/assets/web
```

使用 Python 3.10+。Android 构建需要 JDK 17、Android SDK Platform 35 和 Build Tools 35.0.1。将 Java 工具加入 PATH，设置 `ANDROID_HOME`、`ATLAS_KEY`（个人签名文件路径）与 `ATLAS_PASS`（口令），运行 `python build.py --apk`。不要提交密钥或口令。

`verify.py` 检查全部网格的有限坐标、边界、索引、图层与白盘移除情况。已在桌面 Chrome 的移动视口测试触摸选取、搜索及横竖屏，尚未在 Android 真机验收。

0.4 的签名包可以在 Windows x64、CPython 3.14.8（zlib-ng）下运行 `python build.py` 和 `python release.py` 复原。发布清单保存 APK 的公开签名、已编译的 Android 外壳、ZIP 元数据与资源摘要。任何文件不匹配都会终止发布。校验值为 `18f78c820d8b836b81986856eec4bda629360e0a03cf81f2812c645cf039d493`。

## 来源与许可

- [Human Atlas](https://github.com/ashemag/human-atlas) © 2026 ashemag，MIT。原始许可、数据署名与第三方声明保留在 APK 的 assets/web 中。
- [BodyParts3D 4.0](https://dbarchive.biosciencedbc.jp/en/bodyparts3d/download.html) © The Database Center for Life Science，[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)。保留 2,234 个源网格，调整部分图层分组，叠加原创教学示意。
- 动作呈现参考 [Visible Body 的肌肉动作说明](https://www.visiblebody.com/learn/muscular/muscle-movements)。动作分工和走行参考 [OpenStax](https://openstax.org/books/anatomy-and-physiology/pages/11-chapter-review) 与 TeachMeAnatomy 的[足底肌](https://teachmeanatomy.info/lower-limb/muscles/foot/)、[胫神经](https://teachmeanatomy.info/lower-limb/nerves/tibial-nerve/)、[腓总神经](https://teachmeanatomy.info/lower-limb/nerves/common-fibular-nerve/)及[肩关节](https://teachmeanatomy.info/upper-limb/joints/shoulder/)资料。未使用这些产品的模型或动画。

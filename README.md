# HumanAtlas-ZH 中文 3D 人体解剖图谱

## [直接打开网页版 · 支持离线和添加到桌面](https://leidiamren-create.github.io/human-atlas-zh/)

首次使用建议连接 Wi-Fi，约 40 MB。右上角出现「✓ 离线」即可断网使用。点这个按钮可以查看安装指引、分享链接或应用更新。[使用和构建说明](PWA.md)

本分支提供 [iPhone、iPad 和 HarmonyOS NEXT 开发预览与构建说明](MOBILE.md)。

## [下载 Android 0.5 预览版](https://github.com/leidiamren-create/human-atlas-zh/releases/download/v0.5-preview/HumanAtlas-ZH-0.5-preview.apk)

选择 **HumanAtlas-ZH-0.5-preview.apk**。支持 Android 8.0 及以上，需支持 WebGL 2 的系统 WebView。图谱和动作离线可用，应用不申请网络权限。

新版显示为「人体图谱·研习」，包名 `org.humanatlas.zh.study`，与 [0.4](https://github.com/leidiamren-create/human-atlas-zh/releases/tag/v0.4-preview) 共用签名，支持覆盖升级。仍可与 [0.3](https://github.com/leidiamren-create/human-atlas-zh/releases/tag/v0.3-preview) 并排安装。

## 全身运动

<p align="center">
  <img src="docs/squat.png" width="31%" alt="深蹲蹲底阶段">
  <img src="docs/pushup.png" width="31%" alt="俯卧撑低位阶段">
  <img src="docs/pullup.png" width="31%" alt="引体向上高位阶段">
</p>

从左侧「运动」进入，点选阶段或拖动进度条，按 1×、0.5×、0.25× 播放。拖动人体旋转，双指缩放。点选任一肌群行可单独观察，再点一次恢复。点模型可暂停并查看当前部位。

| 动作 | 主要发力肌 | 观察重点 |
| --- | --- | --- |
| 深蹲 | 股四头肌、臀大肌 | 下蹲时控制膝髋屈曲，起身时伸膝伸髋 |
| 俯卧撑 | 胸大肌、肱三头肌 | 下放时主动控制，推起时上臂水平内收并伸肘 |
| 引体向上 | 背阔肌、肱二头肌、肱肌 | 上拉时肩内收、屈肘，回落时离心控制 |

红色、橙色和青色分别示意主力、协同和稳定肌。强弱变化是阶段示意，不能读作肌电值、力量百分比或个体训练效果。资料参考 [NASM 深蹲生物力学](https://www.nasm.org/resource-center/blog/training/biomechanics-of-the-squat)、[NASM 俯卧撑](https://www.nasm.org/resource-center/exercise-library/push-up) 及[引体向上肌电研究](https://pmc.ncbi.nlm.nih.gov/articles/PMC5548150/)。

## 肌肉补充与细分

增加 74 个 Z-Anatomy 网格。把 6 个手部组合模型拆为 22 个结构，修正双侧阔筋膜张肌、咽肌和拇短屈肌的图层或侧别。可搜索「背阔肌」「腹直肌」「翼外肌」「手第1蚓状肌」等，并单独显示。当前肌肉层共有 520 个带中文名的网格，包含左右侧、肌头和分段。见[逐项说明、未覆盖范围与数据许可](MUSCLES.md)。

<p align="center">
  <img src="docs/sole.png" width="31%" alt="左足足底浅层肌群">
  <img src="docs/nerves.png" width="31%" alt="全身神经走行与骨骼参照">
  <img src="docs/peak0.png" width="31%" alt="屈肘演示及主力肌与协同肌图例">
</p>

## 浏览方法

- **足底**　移除了原场景里的地面、圆台和圆环，可直接把人体转到下方。一键切换左足、右足或双足，按四个肌层观察，点按读取名称，可叠加足底内外侧神经。
- **男女切换**　网页版 0.8.0 新增女性教学模型，无女性体表。男性体表改为平滑白模。详见[结构来源和适用范围](PROFILES.md)。
- **网页点选**　0.7.0 可直接查看高亮部位与随动名称，支持多选对照、聚焦、透明穿透、连续隐藏和逐步撤销。[查看操作指南](PWA.md)。
- **神经**　网页版采用 Z-Anatomy 和 BodyParts3D 的三维网格，提供背面全景、脊髓分区和中文标注。选择「细分支」中的面部、前臂、手指、小腿或足趾，可左右切换、点选和逐段聚焦。242 组周围神经含 807 个模型段。详见[数据来源与覆盖范围](NERVES.md)。安卓版 0.5 保留旧版示意。
- **关节**　左侧肢体演示屈肘、伸肘、肩外展、屈髋、伸髋、屈膝、伸膝、踝背屈与跖屈。红色为主要发力肌，青色为协同肌。可单独查看发力肌、旋转视角、拖动进度、暂停及慢放。示例描述对应运动中的一个阶段，自动回位用于循环播放。
- **图层**　修正胫骨前后肌、腓骨肌、肩胛下肌、肩胛提肌及髂胫束的系统分组。

## 适用范围

本项目用于学习，未经医学专业审校。原始 BodyParts3D 模型为成年男性参考，网页版另加入 HuBMAP 女性骨盆与部分内部器官，中文翻译和解剖覆盖仍有限。安卓 0.5 名称标有「示意」的路径是根据解剖走行和模型坐标绘制的简化曲线，粗细经放大，左右镜像，不代表影像分割或精确支配范围。关节使用近似转轴和局部网格变形，未模拟负荷、肌力、真实肌腱滑移或肩胛节律，可能出现穿插。角度表示相对参考姿势的变化量。请勿据此诊断、治疗或制定康复训练计划。

## 开发与验证

0.3 仅发布了 APK。构建脚本从指定 Release 取回经 SHA-256 校验的 0.3 离线资源，复原模型字节顺序，保留原有中文前端和许可，再加入独立的教学模块及新 Android 外壳。旧版编译产物的适配位置有唯一性检查。首次构建需联网，脚本还会下载固定版本的 BodyExplorer 模型并校验摘要。已有模型可放在 build/anatomy.glb。已有 APK 可用 `--base 路径` 指定。

```sh
python build.py
python verify.py
python -m http.server 8080 --bind 127.0.0.1 --directory build/assets/web
```

使用 Python 3.10+。Android 构建需要 JDK 17、Android SDK Platform 35 和 Build Tools 35.0.1。将 Java 工具加入 PATH，设置 `ANDROID_HOME`、`ATLAS_KEY`（个人签名文件路径）与 `ATLAS_PASS`（口令），运行 `python build.py --apk`。不要提交密钥或口令。

`verify.py` 检查全部网格的有限坐标、边界、索引、图层与白盘移除情况。已在桌面 Chrome 的移动视口测试触摸选取、搜索及横竖屏，尚未在 Android 真机验收。

若已安装 Chrome 和 playwright-core，运行 `node tests/run.cjs` 执行移动视口测试。

0.5 的签名包可以在 Windows x64、CPython 3.14.8（zlib-ng）下运行 `python build.py` 和 `python release.py` 复原。发布清单保存 APK 的公开签名、已编译的 Android 外壳、ZIP 元数据与资源摘要。任何文件不匹配都会终止发布。校验值为 `b972b0ec87ef96a127a56b578dad362735526299ad1181c9c61292e1b7aa6603`。

## 来源与许可

- [Human Atlas](https://github.com/ashemag/human-atlas) © 2026 ashemag，MIT。原始许可、数据署名与第三方声明保留在 APK 的 assets/web 中。
- [BodyParts3D 4.0](https://dbarchive.biosciencedbc.jp/en/bodyparts3d/download.html) © The Database Center for Life Science，[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)。基于 2,234 个源网格，调整部分图层分组，叠加原创教学示意。
- [Z-Anatomy](https://github.com/Z-Anatomy/Models-of-human-anatomy) 与 [Johan Bellander / BodyExplorer](https://github.com/JohanBellander/BodyExplorer) 的新增肌肉网格及改编版本按 [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) 发布。详见 [MUSCLES.md](MUSCLES.md)。
- 动作呈现参考 [Visible Body 的肌肉动作说明](https://www.visiblebody.com/learn/muscular/muscle-movements)。动作分工和走行参考 [OpenStax](https://openstax.org/books/anatomy-and-physiology/pages/11-chapter-review) 与 TeachMeAnatomy 的[足底肌](https://teachmeanatomy.info/lower-limb/muscles/foot/)、[胫神经](https://teachmeanatomy.info/lower-limb/nerves/tibial-nerve/)、[腓总神经](https://teachmeanatomy.info/lower-limb/nerves/common-fibular-nerve/)及[肩关节](https://teachmeanatomy.info/upper-limb/joints/shoulder/)资料。未使用这些产品的模型或动画。

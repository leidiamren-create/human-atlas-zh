# Anatomy data attribution

BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International.

- License: https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html (updated 2025-02-27)
- Dataset: https://dbarchive.biosciencedbc.jp/en/bodyparts3d/download.html
- License terms: https://creativecommons.org/licenses/by/4.0/
- Source geometry: `isa_BP3D_4.0_obj_99.zip`, BodyParts3D 4.0.
- English names and relationships: IS-A and PART-OF concept, element, and inclusion tables from the same archive.
- Publication: Mitsuhashi et al. (2009), BodyParts3D: 3D structure database for anatomical concepts. https://doi.org/10.1093/nar/gkn613

Adaptations: axes and units converted from millimeters/Z-up to meters/Y-up; translated to rest at the stage; geometry simplified using meshoptimizer with 0.2% relative error limit per structure; normals quantized to signed 16-bit; packed into binary chunks; curated display system groupings and colors. The source contains 2,234 individual OBJ meshes; all remain represented. The combined hierarchy contains 3,432 named FMA concepts, which may reference multiple meshes. Original source identity is preserved in the manifest.

Source OBJ comments mention an older CC BY-SA 2.1 Japan license. The official current database license linked above supersedes that legacy text and explicitly permits redistribution and adaptation under CC BY 4.0.

BodyParts3D represents an adult male reference anatomy based on TARO MRI and anatomical illustration refinements. It is not a complete model of every possible human anatomical structure or variation. This interface is educational and is not a clinical tool.

## Historical assets (not included in the current release)

Earlier repository revisions included female reference anatomy: Kristen Browne and Heidi Schlehlein, Human Reference Atlas / HuBMAP, *3D Reference Organ Set for Female v1.5* (2023). CC BY 4.0. Geometry adapted for this viewer.

- Source DOI: https://doi.org/10.48539/HBM352.BTSQ.586
- Dataset: https://lod.humanatlas.io/ref-organ/united-female/v1.5
- Original GLB: https://cdn.humanatlas.io/digital-objects/ref-organ/united-female/v1.5/assets/3d-vh-f-united.glb
- License: https://creativecommons.org/licenses/by/4.0/

Adaptations: translated native meter/Y-up coordinates onto the stage, coincident vertices welded and source normals averaged, geometry simplified with a 0.2% per-structure relative error bound, and normals quantized. Colors and display systems are curated for this interface. All 888 source meshes are represented, with 1,073 source nodes available as selectable individual or compound concepts.

This is a reference assembly with whole-body surface and selected organs, including female reproductive anatomy. Its skeleton and muscle coverage is partial. It is not a complete model of every human structure or a single-person scan. Eight placenta/umbilical structures are classified under Pregnancy reference and hidden by default.

## Chinese Android preview adaptation

This derivative adds a Chinese interface, a partial bilingual educational glossary, and an offline Android WebView wrapper. Source anatomy names, identifiers, mesh membership, and all model geometry are preserved. Translation coverage and limitations are disclosed in the application. No medical validation is claimed.

The original application code is © 2026 ashemag and distributed under the MIT License, included as LICENSE.txt in the APK. Third-party dependency notices are included as THIRD_PARTY_NOTICES.txt.

Z-Anatomy nerve data replaces the former ZH- diagrams. Includes layer corrections, foot studies and illustrative joint motion. No clinical validation.
# 0.5 肌肉模型对照与许可

基础部分为 BodyParts3D © The Database Center for Life Science，[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)。原始模型的坐标、名称、网格与 FMA 关系用于比对，手部组合模型沿用原许可。

## 补入的 74 个网格

Z-Anatomy — The libre 3D atlas of anatomy — CC BY-SA 4.0。基于 BodyParts3D。新增的 Z-Anatomy 肌肉网格、坐标转换与配准后的改编网格均按 [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) 共享，同样适用于本仓库展示这些网格的截图。来源和修改如下。

- [Z-Anatomy 人体模型](https://github.com/Z-Anatomy/Models-of-human-anatomy/tree/4a317a3b751835be3f4dcbc5550d3b7cd2cb8e97) 和 [Johan Bellander 的 BodyExplorer](https://github.com/JohanBellander/BodyExplorer/tree/cd2a6391d31cf4da663304d671fae138adfd6b2d)。从其 anatomy.glb 的 Z-Anatomy 部分读取 56 个已简化网格，转换轴向、单位和偏移。排除与旧版重复的回旋肌和髂胫束，不把筋膜当作肌肉。
- 另有 18 个网格由 tools/export_extra.py 从上述 Z-Anatomy 的 Startup.blend 导出。使用 Blender 4.5，Z-Anatomy.zip SHA-256 为 e029688545627bd0214b269e1063143abb580aad72b2c2445d6d8a9a0d9da736。双足按五块跖骨与跟骨的中心配准，顶点取整到 0.1 mm。打包数据在 assets/za-extra.gz。
- 躯干增加背阔肌、腹直肌、腹内斜肌、腹横肌、锥状肌、腰方肌和多裂肌颈、胸、腰三段。头颈增加头棘肌、咬肌浅深部、颞肌、翼内肌、翼外肌上下头、额腹与枕腹、颞顶肌、眼轮匝肌眶部与睑部、口轮匝肌、颧大肌、颧小肌、提上唇肌、提上唇鼻翼肌、提口角肌、降下唇肌、降口角肌、笑肌、颏肌、降眉间肌、鼻肌、降鼻中隔肌和皱眉肌。双足增加趾短伸肌和骨间背侧肌群。

## 现有结构的核对

- 双手各 4 块骨间背侧肌、3 块骨间掌侧肌、4 块蚓状肌。按网格连通性分离并按桡侧至尺侧编号，小碎片分配给最近肌腹。保留整组概念与所有三角形。复核左右拇短屈肌与掌骨的相对位置，改正原先反向的侧别及概念引用。
- 阔筋膜张肌及咽上、中、下缩肌、腭咽肌、咽鼓管咽肌、茎突咽肌归入肌肉。腕屈肌支持带归入结缔组织。
- 胸大肌、三角肌、斜方肌、肱二头肌、肱三头肌、股二头肌和腓肠肌已有分部，保留原网格并完善检索词。
- 各肌层的网格数会受左右、肌头与分段影响，不能作为人体肌肉总数。没有独立网格的部分仍有局限，例如颊肌、部分耳肌和小肌束。肋间肌、足背骨间肌等仍按组显示。肌束边界未做医学审校。

## 对照资料

[腹壁肌](https://teachmeanatomy.info/abdomen/muscles/abdominal-wall/)、[背阔肌和斜方肌](https://teachmeanatomy.info/upper-limb/muscles/shoulder/extrinsic/)、[咀嚼肌](https://teachmeanatomy.info/head/muscles/mastication/)、[手内在肌](https://teachmeanatomy.info/upper-limb/muscles/hand/)、[足内在肌](https://teachmeanatomy.info/lower-limb/muscles/foot/)。文字与动画仅供学习。

# 0.6.2 神经系统模型说明

从「神经」进入背面全景。上排切换全身、头颈、躯背、脊髓、上肢和下肢。第二排「细分支」可以直接放大面部、前臂、手指、小腿和足趾，切换左侧和右侧。足趾近景默认从足底观察。骨骼和名称标注可以关闭。

在模型上点选一段，或通过下拉框选组，再用「上一段」「下一段」或段号逐段查看。青绿色代表当前选中项。「聚焦」单独显示选中的网格，「全景」恢复周围结构。手足近景用紫色区分指背、趾背等部分分支，配色仅辅助区分相邻网格。

## 模型覆盖

共 418 个神经系统对象。两侧分别统计。以下数字按数据组织方式统计，不能相加当作人体神经总数。

- BodyParts3D 4.0 原有 139 个对象。神经专题对眼神经使用分段更细的 Z-Anatomy 版本，隐藏重叠的两个旧对象。
- Z-Anatomy 中 246 个周围神经源对象由 Blender 直接求值。双侧视神经、滑车神经各为单段，继续使用图谱已有版本。其余 242 组有 807 个独立表面段，131 组可逐段切换，包括原来跳过的双侧眼神经。马尾保留源文件镜像，迷走神经保留两侧差异。右足一个趾底总支在原文件中没有侧别后缀，按位置补上。
- 两侧脊神经节、交感干神经节另有 4 组共 78 个独立表面。另有 33 个网格，包括右蜗神经、两侧三叉神经运动根与感觉根，以及通过修改器求值的 28 个脊髓结构。

| 每侧源对象示例 | 网格段数 |
| --- | ---: |
| 面神经 | 12 |
| 眼神经 | 5 |
| 桡神经指背支 | 7 |
| 正中神经指掌侧固有支 | 7 |
| 尺神经指掌侧固有支 | 3 |
| 足底内侧神经趾底固有支 | 5 |
| 足底外侧神经趾底固有支 | 5 |

## 转换与许可

[Z-Anatomy — The libre 3D atlas of anatomy](https://github.com/Z-Anatomy/Models-of-human-anatomy/tree/4a317a3b751835be3f4dcbc5550d3b7cd2cb8e97)，基于 BodyParts3D © The Database Center for Life Science。衍生网格及转换结果依据 [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) 共享。原有 BodyParts3D 网格保留 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) 署名和许可。

使用与 MUSCLES.md 相同的 Z-Anatomy.zip 和 Blender 4.5。命令见 tools/export_nerves.py。部分源对象由作者用带截面的曲线建模。导出时调整三角化密度，保留原截面、半径、封口及镜像修改器。assets/za-nerve-curves.gz 沿用旧文件名，现存放量化到 0.02 mm 的顶点与三角面，assets/za-neural-meshes.gz 保留 0.1 mm 量化。量化步长不代表解剖精度。

nerve_paths.py 按三角面共享顶点分离网格，把重复边缘的封口归入所属段。nerves.py 进行骨性定位配准，在同一对象内保存每段的三角面索引范围。网页直接渲染表面，点选按命中三角面定位分段。未按图片描线，未手绘补支。

## 局限

段号仅表示同一源对象内的独立表面，不能推断解剖命名、分叉级别或神经数量。全身视图会增强粗细，近景中较长的主干可能伸出画面。两套模型仍有配准误差。原文件的部分神经后支只有分类，缺少可显示的几何。没有覆盖全部细末梢和个体变异，不可用于临床定位。

# 0.8.0 男女教学模型

女性模型不含体表、乳房或外生殖器。女性骨盆和部分内部器官使用 [HuBMAP Human Reference Atlas, 3D Reference Organ Set for United, Female v1.5](https://doi.org/10.48539/HBM352.BTSQ.586)，Kristen Browne 与 Heidi Schlehlein，2023，基于美国国家医学图书馆 Visible Human Project。[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)。本项目对源网格选择、分组、坐标配准、量化并重算法线。

双侧髋骨、骶骨、尾骨、双侧卵巢与输卵管、子宫与子宫颈、双侧卵巢固有韧带及悬韧带、膀胱共 15 个模型部件来自女性源文件。其余骨骼、肌肉、神经和器官共用 BodyParts3D 与 Z-Anatomy 模型，按女性骨盆和躯干比例配准。肌肉和动作是教学示意，不能用于测量或临床定位。共享结构的原始署名与许可见 MUSCLES.md 与 NERVES.md。

男性体表使用经过局部平滑重建的 BodyParts3D 白模，移除阴毛。默认肌肉预设不显示男性生殖系统、尿道与相关血管，内部系统保留原始解剖内容。

使用 tools/export_female.py 转换[源 GLB](https://cdn.humanatlas.io/digital-objects/ref-organ/united-female/v1.5/assets/3d-vh-f-united.glb)，程序校验 SHA-256。仓库仅保存白名单中的女性网格压缩包 assets/hra-female.gz，运行时从站点本地加载。

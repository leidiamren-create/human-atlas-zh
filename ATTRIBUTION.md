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

0.4 adds independently drawn schematic paths (ZH- prefix), layer corrections, foot studies and illustrative joint motion. No clinical validation.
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

# 0.6 神经走行与来源

神经专题默认背面，可换正面和侧面。点击引线标注或下拉框中的具体结构，再点「聚焦」。标签随观察方向和屏幕空间抽选，不代表当前区域只有这些结构。骨骼只作淡色参照。绿色为周围神经等结构，米色为脑和脊髓等中枢结构，橙色为当前选择。

## 范围与限制

- 沿用 BodyParts3D 的 139 个神经系统网格。引入 244 个来自 Z-Anatomy 的神经曲线组和神经节网格，另有 120 个自绘示意网格及 1 个源曲线镜像示意。合计 504 个神经系统网格。数字包含左右侧、分支集合、神经根和脑区，不能作为神经条数。
- 从 246 个曲线对象中排除双侧视神经、滑车神经和眼神经的重复数据。保留原文件左右迷走神经的差异。跳过没有长度的单点样条。马尾双侧重建；右侧蜗神经镜像自左侧。足底内侧神经趾底总支的一处右侧缺少后缀，按坐标和所属集合补足。增加左右脊神经节与交感干神经节。
- 另绘枕下神经、枕大神经、第三枕神经、枕小神经、颈丛、膈神经、肋间皮支、臀下神经等。后支和后根分开标注。C4–C8、T1–T12、L1–L5、S1–S5 后支按节段分列，枕部展示代表分支。这些教学路径均标「示意」。没有穷尽所有末梢、个体变异和自主神经网络。
- 原图谱与补充曲线来自不同模型，按骨性标志近似配准。曲线经离散取样和管面重建，粗细按视距增强。示意神经可与实际位置和分支数不同。不可用于临床定位或判断病变。

## 署名和修改

[Z-Anatomy — The libre 3D atlas of anatomy](https://github.com/Z-Anatomy/Models-of-human-anatomy/tree/4a317a3b751835be3f4dcbc5550d3b7cd2cb8e97)，基于 BodyParts3D © The Database Center for Life Science。新增神经曲线、神经节、配准数据及神经走行示意整体按照 [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) 共享。原 BodyParts3D 署名及许可保留。参考图片仅用于确认观察需求，未打包进软件。

导出使用与 MUSCLES.md 相同的 Z-Anatomy.zip 和 Blender 4.5，命令见 tools/export_nerves.py。原始贝塞尔控制点和神经节顶点量化至 0.1 mm，保存在 assets/za-nerve-curves.gz。nerves.py 调整坐标、重建网格，nerve_paths.py 为另绘路径。nerve_names.txt 使用原名称、中文名和区域编号。

## 解剖对照

[脊神经](https://www.ncbi.nlm.nih.gov/books/NBK542218/)、[背部与后支](https://www.ncbi.nlm.nih.gov/sites/books/NBK537074/)、[头皮神经](https://teachmeanatomy.info/head/areas/scalp/)、[颈丛](https://teachmeanatomy.info/neck/nerves/cervical-plexus/)、[肩胛背神经](https://teachmeanatomy.info/encyclopaedia/d/dorsal-scapular-nerve/)、[胸背神经](https://teachmeanatomy.info/encyclopaedia/t/thoracodorsal-nerve/)、[骶丛](https://teachmeanatomy.info/lower-limb/nerves/sacral-plexus/)、[臀皮神经](https://pubmed.ncbi.nlm.nih.gov/20809730/)、[股后皮神经](https://teachmeanatomy.info/encyclopaedia/p/posterior-cutaneous-nerve-of-the-thigh/)、[腓肠神经](https://teachmeanatomy.info/encyclopaedia/s/sural-nerve/)。

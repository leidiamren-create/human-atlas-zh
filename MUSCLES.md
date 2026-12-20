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

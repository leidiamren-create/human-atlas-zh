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

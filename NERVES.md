# 0.6.1 神经系统模型说明

神经专题默认从背面观察，提供正面、背面、侧面、中文引线、骨骼参照和聚焦功能。七个区域包括全身、头颈、躯背、脊髓、上肢、下肢和足底。引线只显示适合当前画面的一部分名称。点击下拉框可以查看当前区域收录的神经，点选后会显示模型来源。在「脊髓」分区点「聚焦」可以单独观察选中的内部结构。

## 使用哪些数据

共 416 个神经系统网格，包含脑区、左右侧、分支组、神经节和传导束。网格数不能作为人体神经总数。这个版本只使用两个解剖模型的原有走行，未加入图示描线、手绘补支或人工补出的对侧结构。

- 沿用 BodyParts3D 4.0 的 139 个网格。保留已有的双侧视神经、滑车神经和眼神经，避免与 Z-Anatomy 重叠。
- Z-Anatomy 中筛出 246 个神经曲线对象，去掉上述 6 个后导入 240 个。其中马尾按源文件的镜像修改器还原，迷走神经保留两侧不同的走行。右足一个未带后缀的趾底总支经位置及所属集合核对后补上侧别。跳过无长度的孤立控制点。
- 另导入 37 个 Z-Anatomy 网格，包含两侧脊神经节和交感干神经节、右蜗神经、两侧三叉神经运动根与感觉根，以及 28 个脊髓结构。左蜗神经为曲线，右蜗神经为源文件中的独立网格。脊髓按原有镜像、阵列和曲线变形修改器求值，包含前角、后角、中央管、白质和传导束等。

## 局限与许可

[Z-Anatomy — The libre 3D atlas of anatomy](https://github.com/Z-Anatomy/Models-of-human-anatomy/tree/4a317a3b751835be3f4dcbc5550d3b7cd2cb8e97)，基于 BodyParts3D © The Database Center for Life Science。新增曲线、网格及转换结果依据 [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) 共享。原有 BodyParts3D 网格保留 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) 署名和许可。

导出使用与 MUSCLES.md 相同的 Z-Anatomy.zip 和 Blender 4.5。命令见 tools/export_nerves.py。控制点、骨性定位和顶点量化到 0.1 mm，保存在 assets/za-nerve-curves.gz 与 assets/za-neural-meshes.gz。nerve_paths.py 解码网格，nerves.py 读取原始贝塞尔曲线并生成管面、转换坐标、配准两套模型。nerve_names.txt 为原名称、中文名和区域索引。

源文件对部分颈、胸、腰、骶神经后支仅设有结构分类，未提供可独立显示的走行。脊神经后根与后支是不同部位。模型没有覆盖全部神经末梢和个体变异。屏幕显示会增强细线，配准和粗细不可用于临床定位。

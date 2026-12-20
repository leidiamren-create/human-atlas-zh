# 0.8.0 男女教学模型

女性模型不含体表、乳房或外生殖器。女性骨盆和部分内部器官使用 [HuBMAP Human Reference Atlas, 3D Reference Organ Set for United, Female v1.5](https://doi.org/10.48539/HBM352.BTSQ.586)，Kristen Browne 与 Heidi Schlehlein，2023，基于美国国家医学图书馆 Visible Human Project。[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)。本项目对源网格选择、分组、坐标配准、量化并重算法线。

双侧髋骨、骶骨、尾骨、双侧卵巢与输卵管、子宫与子宫颈、双侧卵巢固有韧带及悬韧带、膀胱共 15 个模型部件来自女性源文件。其余骨骼、肌肉、神经和器官共用 BodyParts3D 与 Z-Anatomy 模型，按女性骨盆和躯干比例配准。肌肉和动作是教学示意，不能用于测量或临床定位。共享结构的原始署名与许可见 MUSCLES.md 与 NERVES.md。

男性体表使用经过局部平滑重建的 BodyParts3D 白模，移除阴毛。默认肌肉预设不显示男性生殖系统、尿道与相关血管，内部系统保留原始解剖内容。

使用 tools/export_female.py 转换[源 GLB](https://cdn.humanatlas.io/digital-objects/ref-organ/united-female/v1.5/assets/3d-vh-f-united.glb)，程序校验 SHA-256。仓库仅保存白名单中的女性网格压缩包 assets/hra-female.gz，运行时从站点本地加载。

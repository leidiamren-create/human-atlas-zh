// Short study notes. Each topic links to its anatomical reference.
const notes=new Map();
function topic(path,rows){
  for(const [keys,text] of rows){
    for(const key of keys.split('|'))notes.set(key,{text,sourceTitle:'TeachMeAnatomy',sourceUrl:'https://teachmeanatomy.info/'+path+'/'});
  }
}
topic('upper-limb/muscles/shoulder/extrinsic',[
 ['latissimus dorsi','使上臂内收、后伸和内旋。引体向上时，手固定在单杠上，背阔肌参与把躯干拉向上臂。'],
 ['ascending part of trapezius','协助肩胛骨下降和上回旋。'],
 ['transverse part of trapezius','使两侧肩胛骨向脊柱靠拢。']
]);
topic('abdomen/muscles/abdominal-wall',[
 ['rectus abdominis','使躯干前屈。俯卧撑时与其他腹肌共同限制腰部过度后伸。'],
 ['internal oblique','压缩腹部，单侧收缩时帮助躯干转向同侧。'],
 ['external oblique','压缩腹部，单侧收缩时帮助躯干转向对侧。'],
 ['transversus abdominis','腹壁深层肌，收缩时压缩腹腔内容物并参与躯干稳定。'],
 ['pyramidalis','位于下腹正中线两侧，帮助绷紧腹白线。部分人没有这块肌肉。']
]);
topic('encyclopaedia/q/quadratus-lumborum',[['quadratus lumborum','位于腹后壁，连接髂嵴、腰椎和第十二肋，参与脊柱侧屈与后伸。']]);
topic('back/muscles/intrinsic',[
 ['multifidus cervicis|multifidus thoracis|multifidus lumborum','多裂肌跨越相邻椎骨，稳定脊柱节段，并协助脊柱后伸与旋转。'],
 ['spinalis capitis','竖脊肌系统的头侧部分，帮助头颈后伸。']
]);
topic('head/muscles/mastication',[
 ['superficial part of masseter','咬肌浅部抬高下颌，也参与下颌前伸。'],
 ['deep part of masseter','咬肌深部帮助抬高下颌，参与闭口咬合。'],
 ['temporalis','抬高下颌，后部纤维还帮助下颌后缩。'],
 ['medial pterygoid','参与闭口、前伸下颌和左右研磨。'],
 ['inferior head of lateral pterygoid','牵引下颌髁突向前，协助张口与下颌前伸。'],
 ['superior head of lateral pterygoid','靠近颞下颌关节盘和关节囊，参与控制关节盘与髁突的相对运动。']
]);
topic('head/muscles/facial-expression',[
 ['frontalis','抬眉时收缩，使额部出现横纹。'],
 ['occipitalis','枕额肌的后部，帮助向后牵拉头皮。'],
 ['temporoparietalis','位于颞区浅层，与头皮活动有关。'],
 ['orbital part of orbicularis oculi','参与用力闭眼。'],
 ['palpebral part of orbicularis oculi','参与眨眼和轻闭眼睑。'],
 ['orbicularis oris','围绕口裂，帮助闭合、收紧和前突双唇。'],
 ['zygomaticus major|levator anguli oris','提起口角，参与微笑。'],
 ['zygomaticus minor|levator labii superioris','提起上唇，参与面部表情。'],
 ['levator nasolabialis','提起上唇并牵动鼻翼。'],
 ['depressor labii inferioris','牵拉下唇向下。'],
 ['depressor anguli oris','向下牵拉口角。'],
 ['risorius','向外牵拉口角。'],
 ['mentalis','使下唇上提、前突，并牵动颏部皮肤。'],
 ['procerus','向下牵拉眉间皮肤，鼻根部出现横纹。'],
 ['nasalis','不同部分分别参与压缩和扩张鼻孔。'],
 ['depressor septi nasi','向下牵拉鼻中隔的活动部分。'],
 ['corrugator supercilii','使两侧眉毛向内下方靠近，形成眉间竖纹。']
]);
topic('lower-limb/muscles/foot',[
 ['extensor digitorum brevis','位于足背，帮助伸直第二至第四趾。'],
 ['dorsal interossei of foot','位于跖骨间，主要使足趾相对第二趾轴外展。这里按组显示。']
]);
topic('neck/viscera/pharynx',[
 ['inferior pharyngeal constrictor|middle pharyngeal constrictor|superior pharyngeal constrictor','吞咽时，咽缩肌依次收缩，推动食团进入食管。'],
 ['palatopharyngeus|salpingopharyngeus|stylopharyngeus','吞咽时协助缩短、上提并扩张咽部。']
]);
topic('upper-limb/muscles/hand',[
 ['dorsal interosseous','手背骨间肌使手指相对中指轴外展，并协助屈掌指关节、伸指间关节。'],
 ['palmar interosseous','手掌骨间肌使手指向中指轴靠拢，并协助屈掌指关节、伸指间关节。'],
 ['lumbrical','蚓状肌参与屈掌指关节和伸指间关节，协调手指精细动作。']
]);
export function muscleNote(name){
  let key=name.toLowerCase().replace(/\b(left|right) /g,'');
  if(key.endsWith(' of hand'))key=key.replace(/^(first|second|third|fourth) /,'').replace(' of hand','');
  return notes.get(key);
}

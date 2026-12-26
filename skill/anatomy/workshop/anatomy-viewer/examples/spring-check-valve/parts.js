export const SYSTEMS = [
  { id: "housing", zh: "阀体与接口", en: "Body & Ports" },
  { id: "flow", zh: "阀座与阀芯", en: "Seat & Poppet" },
  { id: "spring", zh: "弹簧与上盖", en: "Spring & Bonnet" },
];

export const PARTS = [
  {
    id: "body", number: "01", zh: "阀体", en: "Valve Body", systems: ["housing"], explode: [-150, -6],
    what: "一个黄铜色的竖直壳体，中段被剖开以便看见内部。",
    role: "容纳阀座、阀芯与弹簧，并把底部入口、内部通道和侧向出口连接起来。",
    how: "正常工作时它是不动的压力边界。教学剖面隐去了前侧的一段外壳，让内部弹簧与阀芯可见；实际阀体是完整的承压金属壳。",
    connects: ["底部：螺纹入口", "内部下方：阀座与阀芯", "右上方：侧向出口", "顶部：上盖与阀芯导向"],
    when: "始终承担承压和导向作用；内部阀芯随两端压力差上下移动。",
  },
  {
    id: "inlet", number: "02", zh: "底部入口", en: "Inlet Port", systems: ["housing"], explode: [0, 96],
    what: "阀体底部的一小段螺纹进液接口，中央有通孔。",
    role: "把来液引到阀座下方，使压力作用在阀芯的下表面。",
    how: "入口接头本身不控制流量。压力从这里进入后，向上推开阀芯；若上游压力消失或下游压力更高，阀芯会被弹簧和反向压差压回阀座，阻止倒流。",
    connects: ["上游：来液管路（外部）", "上方：阀座下方的入口腔"],
    when: "正向流动时是压力入口；反向压力试图让它变成出口时，阀芯关闭将其堵住。",
  },
  {
    id: "outlet", number: "03", zh: "侧向出口", en: "Outlet Port", systems: ["housing"], explode: [146, -48],
    what: "上阀体右侧的短接出口。",
    role: "把顶开阀芯后越过阀座的流体引向外部回路。",
    how: "当阀芯离开阀座出现环形间隙时，入口液体进入上方腔体并从侧向出口流出。出口压力会反过来作用于阀芯，使它在压差不足时重新关闭。",
    connects: ["上游：阀芯上方的出口腔", "下游：外部用液回路"],
    when: "阀芯被顶起时才有主流；关闭时只承受下游静压。",
  },
  {
    id: "seat", number: "04", zh: "阀座", en: "Valve Seat", systems: ["flow"], explode: [0, 62],
    what: "下阀体顶面的一圈铜色环形密封座。",
    role: "给阀芯提供明确的落座位置和密封边界，同时限定流体只能从中央孔向上通过。",
    how: "阀座是固定的。入口压力必须先把阀芯顶离这圈密封面，液体才有流路；只要阀芯贴紧阀座，反向压力只会让它压得更紧。",
    connects: ["下方：入口腔", "上方：阀芯底面", "外圈：装在下阀体内"],
    when: "静止/反向时与阀芯贴合关闭；正向压力超过开启阈值后与阀芯分离。",
  },
  {
    id: "poppet", number: "05", zh: "阀芯", en: "Poppet", systems: ["flow", "spring"], explode: [92, 20],
    what: "一个带圆盘头与细长导向杆的亮钢色运动件。",
    role: "像塞子一样压住或离开阀座，决定这条单向阀何时打开。",
    how: "入口压力作用在阀芯圆盘下表面。压力足以克服上方弹簧预紧力时，圆盘抬起，流体从圆盘与阀座的间隙流过；压力不足时弹簧把它压回阀座。细杆在上盖孔内导向，防止圆盘歪斜卡住。",
    connects: ["下方：阀座密封面 / 入口压力", "上方：复位弹簧", "导向杆：穿过上盖的导向孔"],
    when: "正向压差超过弹簧预紧力时上升打开；压差消失或反向时下降关闭。",
  },
  {
    id: "spring", number: "06", zh: "复位弹簧", en: "Return Spring", systems: ["spring"], explode: [0, -92],
    what: "套在阀芯导向杆外的一圈细钢丝螺旋弹簧。",
    role: "持续把阀芯向下压向阀座，并让阀芯在压力消失后自动复位。",
    how: "弹簧在装配时已被压缩，产生向下的预紧力。阀芯被顶起时弹簧进一步压缩、阻力增加；入口压差降到弹簧力以下时，它把阀芯推回阀座，形成“只让一个方向通过”的行为。",
    connects: ["下端：抵在阀芯的弹簧座上", "上端：抵在上盖内侧", "同轴：套在阀芯导向杆外"],
    when: "始终在压缩状态；阀芯抬起时压缩更多，关闭时恢复原来的预紧高度。",
  },
  {
    id: "bonnet", number: "07", zh: "上盖", en: "Bonnet", systems: ["spring"], explode: [12, -160],
    what: "阀体顶部的黄铜盖与内导向套。",
    role: "封闭上方压力腔、压住弹簧上端，并给阀芯导向杆提供导向。",
    how: "上盖通过螺纹/压紧结构与阀体相连，本身不移动。它限制弹簧和阀芯只能沿竖直轴运动；拆下上盖才能取出弹簧与阀芯，所以爆炸视图让它沿装配轴向上脱离。",
    connects: ["下方：压住弹簧上端", "中心孔：阀芯导向杆穿过", "外圈：锁在阀体顶部", "侧面：与出口腔相邻"],
    when: "固定不动的承压/导向件；拆装维修时被取下。",
  },
];

export const PART_BY_ID = Object.fromEntries(PARTS.map(part => [part.id, part]));

export const RELATIONS = {
  body: { parts: ["inlet", "outlet", "seat", "bonnet"], pipes: [] },
  inlet: { parts: ["body", "seat"], pipes: [] },
  outlet: { parts: ["body", "bonnet", "poppet"], pipes: [] },
  seat: { parts: ["body", "inlet", "poppet"], pipes: [] },
  poppet: { parts: ["seat", "spring", "bonnet"], pipes: [] },
  spring: { parts: ["poppet", "bonnet"], pipes: [] },
  bonnet: { parts: ["spring", "body", "outlet"], pipes: [] },
};

export const WORKFLOW = [
  { id: "pressure", label: "01 入口受压", title: "压力作用在阀芯底部", parts: ["inlet", "body", "seat", "poppet"], pipes: [], text: "上游压力从底部入口进入阀座下方，作用在阀芯圆盘的下表面；同时阀芯上方有弹簧预紧力。" },
  { id: "closed", label: "02 弹簧压紧", title: "压差不足时阀芯保持关闭", parts: ["spring", "bonnet", "poppet", "seat"], pipes: [], text: "当入口向上推力小于弹簧向下的预紧力时，阀芯紧贴阀座，中央孔被堵住，流体不能通过。" },
  { id: "open", label: "03 顶开通过", title: "压差克服弹簧，阀芯抬起", parts: ["poppet", "spring", "seat", "outlet"], pipes: [], text: "入口压差超过弹簧力后，阀芯沿导向杆上升并进一步压缩弹簧；阀芯与阀座之间出现间隙，流体进入上腔并从侧向出口流出。" },
  { id: "reverse", label: "04 反向关闭", title: "压力消失或倒流时自动复位", parts: ["spring", "poppet", "seat", "body"], pipes: [], text: "上游压力下降或出口压力更高时，向下的力占上风：弹簧和反向压差把阀芯压回阀座，阻止倒流。这就是单向阀的核心。" },
];

import type { Level } from './physics';

export const levels: Level[] = [
  {
    id: 1,
    name: '初识引力',
    description: '让小球绕行星飞行，经过绿色目标点。点击画布设定起点，拖拽设定速度方向。',
    educationTip: '万有引力定律：F = GMm/r²\n任何两个有质量的物体之间都存在引力。距离越近，引力越大；质量越大，引力越强。小球在行星附近会被引力"拉"向行星，形成弯曲的轨迹。',
    planets: [
      { x: 400, y: 300, radius: 35, mass: 5, color: '#ff6b35', glowColor: 'rgba(255,107,53,0.3)' },
    ],
    targets: [
      { x: 560, y: 200, radius: 15, collected: false },
    ],
  },
  {
    id: 2,
    name: '环绕轨道',
    description: '利用引力让小球绕行星一周，经过两个目标点。注意速度大小要合适！',
    educationTip: '轨道速度：当速度恰好时，小球会形成稳定的圆形轨道。速度太快会飞走（逃逸），太慢会坠入行星。第一宇宙速度就是让物体刚好绕地球做圆周运动的速度。',
    planets: [
      { x: 400, y: 300, radius: 40, mass: 6, color: '#e84393', glowColor: 'rgba(232,67,147,0.3)' },
    ],
    targets: [
      { x: 260, y: 180, radius: 15, collected: false },
      { x: 260, y: 420, radius: 15, collected: false },
    ],
  },
  {
    id: 3,
    name: '双星系统',
    description: '两颗行星的引力场交织，找到穿越两个目标点的路径。',
    educationTip: '拉格朗日点：在双体引力场中，存在5个特殊的平衡点，称为拉格朗日点。在这些点上，小物体可以相对两个大天体保持静止。航天器常利用这些点进行定位。',
    planets: [
      { x: 280, y: 300, radius: 32, mass: 4, color: '#6c5ce7', glowColor: 'rgba(108,92,231,0.3)' },
      { x: 520, y: 300, radius: 32, mass: 4, color: '#00b894', glowColor: 'rgba(0,184,148,0.3)' },
    ],
    targets: [
      { x: 400, y: 150, radius: 15, collected: false },
      { x: 400, y: 450, radius: 15, collected: false },
    ],
  },
  {
    id: 4,
    name: '引力弹弓',
    description: '借助行星引力改变方向，依次经过三个目标点。这是太空探测器常用的技术！',
    educationTip: '引力弹弓效应：航天器飞过行星时，可以利用行星引力加速和改变方向，就像甩弹弓一样。旅行者号探测器就是利用木星和土星的引力弹弓飞向太阳系外的！',
    planets: [
      { x: 250, y: 250, radius: 30, mass: 5, color: '#fdcb6e', glowColor: 'rgba(253,203,110,0.3)' },
      { x: 550, y: 250, radius: 35, mass: 6, color: '#e17055', glowColor: 'rgba(225,112,85,0.3)' },
    ],
    targets: [
      { x: 150, y: 120, radius: 14, collected: false },
      { x: 400, y: 430, radius: 14, collected: false },
      { x: 650, y: 120, radius: 14, collected: false },
    ],
  },
  {
    id: 5,
    name: '三星归元',
    description: '三颗行星构成的复杂引力场，找到穿越所有目标点的唯一路径。',
    educationTip: '三体问题：三个天体在引力作用下的运动规律至今无法用精确公式求解，这就是著名的"三体问题"。刘慈欣的科幻小说《三体》正是以此为灵感，描绘了三体文明面临的混沌困境。',
    planets: [
      { x: 300, y: 200, radius: 28, mass: 4, color: '#74b9ff', glowColor: 'rgba(116,185,255,0.3)' },
      { x: 500, y: 200, radius: 28, mass: 4, color: '#a29bfe', glowColor: 'rgba(162,155,254,0.3)' },
      { x: 400, y: 400, radius: 32, mass: 5, color: '#ff7675', glowColor: 'rgba(255,118,117,0.3)' },
    ],
    targets: [
      { x: 180, y: 350, radius: 14, collected: false },
      { x: 620, y: 350, radius: 14, collected: false },
      { x: 400, y: 100, radius: 14, collected: false },
    ],
  },
];

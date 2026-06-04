import type { Level } from './physics';

export const levels: Level[] = [
  {
    id: 1,
    name: '初识引力',
    description: '让小球绕行星飞行，经过绿色目标点。点击画布设定起点，拖拽设定速度方向。',
    educationTip: '万有引力定律：F = GMm/r²\n任何两个有质量的物体之间都存在引力。距离越近，引力越大；质量越大，引力越强。',
    educationDetail: {
      title: '万有引力定律',
      sections: [
        { heading: '开普勒第一定律', body: '行星绕恒星运行的轨道是椭圆，恒星位于椭圆的一个焦点上。在我们的游戏中，当速度和位置恰到好处时，小球也会形成椭圆轨道。', formula: '椭圆轨道: r = a(1-e²)/(1+e·cosθ)' },
        { heading: '开普勒第二定律', body: '行星与恒星的连线在相等时间内扫过的面积相等。这意味着小球靠近行星时速度加快，远离时减慢——这就是为什么引力弹弓效应能加速航天器！', formula: 'dA/dt = L/(2m) = 常数' },
        { heading: '开普勒第三定律', body: '轨道周期的平方与轨道半长轴的立方成正比。离行星越远的轨道，完成一周所需的时间越长。', formula: 'T² ∝ a³', highlight: '这三条定律是牛顿发现万有引力的关键线索！' },
      ],
    },
    planets: [
      { id: 'p1-1', type: 'planet', x: 400, y: 300, radius: 35, mass: 5, color: '#ff6b35', glowColor: 'rgba(255,107,53,0.3)' },
    ],
    targets: [
      { x: 560, y: 200, radius: 15, collected: false },
    ],
  },
  {
    id: 2,
    name: '环绕轨道',
    description: '利用引力让小球绕行星一周，经过两个目标点。注意速度大小要合适！',
    educationTip: '轨道速度：当速度恰好时，小球会形成稳定的圆形轨道。速度太快会飞走（逃逸），太慢会坠入行星。',
    educationDetail: {
      title: '轨道速度与逃逸',
      sections: [
        { heading: '圆轨道速度', body: '当引力恰好提供圆周运动所需的向心力时，物体做匀速圆周运动。这个速度称为第一宇宙速度。', formula: 'v₁ = √(GM/r)' },
        { heading: '逃逸速度', body: '当物体速度达到逃逸速度时，它可以完全挣脱行星的引力束缚，不再回来。逃逸速度是圆轨道速度的√2倍。', formula: 'v₂ = √(2GM/r)' },
        { heading: '椭圆轨道', body: '介于圆轨道速度和逃逸速度之间，物体会沿椭圆轨道运动。速度越接近逃逸速度，椭圆越扁长。', highlight: '实际航天器都走椭圆轨道——精确的圆轨道几乎不存在！' },
      ],
    },
    planets: [
      { id: 'p2-1', type: 'planet', x: 400, y: 300, radius: 40, mass: 6, color: '#e84393', glowColor: 'rgba(232,67,147,0.3)' },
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
    educationTip: '拉格朗日点：在双体引力场中，存在5个特殊的平衡点。航天器常利用这些点进行定位。',
    educationDetail: {
      title: '双体引力场',
      sections: [
        { heading: '拉格朗日点', body: '在两个大天体的引力场中，存在5个特殊位置，小物体在这些点上可以相对两大天体保持静止。L1点位于两天体之间，L2在较小天体外侧。', formula: 'L1-L5 五个平衡点' },
        { heading: '引力场叠加', body: '多个天体的引力场可以叠加。小球受到的合力是所有天体引力的矢量和。这就是为什么在双星系统中轨迹如此复杂。', highlight: '詹姆斯·韦伯望远镜就停泊在日-地L2点！' },
      ],
    },
    planets: [
      { id: 'p3-1', type: 'planet', x: 280, y: 300, radius: 32, mass: 4, color: '#6c5ce7', glowColor: 'rgba(108,92,231,0.3)' },
      { id: 'p3-2', type: 'planet', x: 520, y: 300, radius: 32, mass: 4, color: '#00b894', glowColor: 'rgba(0,184,148,0.3)' },
    ],
    targets: [
      { x: 400, y: 150, radius: 15, collected: false },
      { x: 400, y: 450, radius: 15, collected: false },
    ],
  },
  {
    id: 4,
    name: '引力弹弓',
    description: '借助行星引力改变方向，依次经过三个目标点。太空探测器常用的技术！',
    educationTip: '引力弹弓效应：航天器飞过行星时，可以利用行星引力加速和改变方向。旅行者号就是这样飞向太阳系外的！',
    educationDetail: {
      title: '引力弹弓',
      sections: [
        { heading: '弹弓效应原理', body: '当航天器以特定角度飞过行星时，会获得行星轨道运动的一部分动能。这就像在运动中的火车上扔球——球会获得火车的速度。', formula: 'Δv ≈ 2v_planet · sin(θ/2)' },
        { heading: '旅行者号的旅程', body: '1977年发射的旅行者1号利用木星和土星的引力弹弓，获得了足够的速度飞出太阳系，成为最远的人造物体。', highlight: '引力弹弓不违反能量守恒——航天器获得的能量来自行星的轨道动能！' },
      ],
    },
    planets: [
      { id: 'p4-1', type: 'planet', x: 250, y: 250, radius: 30, mass: 5, color: '#fdcb6e', glowColor: 'rgba(253,203,110,0.3)' },
      { id: 'p4-2', type: 'planet', x: 550, y: 250, radius: 35, mass: 6, color: '#e17055', glowColor: 'rgba(225,112,85,0.3)' },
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
    educationTip: '三体问题：三个天体在引力作用下的运动无法用精确公式求解，这就是著名的"三体问题"。',
    educationDetail: {
      title: '三体问题',
      sections: [
        { heading: '混沌与不可预测', body: '三体系统的运动对初始条件极度敏感——微小的变化会导致完全不同的轨迹。这种"混沌"现象由庞加莱在1890年发现。', formula: 'δx(t) ∝ e^(λt), λ > 0' },
        { heading: '特殊解', body: '虽然一般三体问题无解，但存在一些特殊构型：等边三角形解（拉格朗日解）和8字形解（2000年发现）。', highlight: '《三体》小说中，三体文明正是因为三颗恒星的混沌运动而面临生存危机！' },
      ],
    },
    planets: [
      { id: 'p5-1', type: 'planet', x: 300, y: 200, radius: 28, mass: 4, color: '#74b9ff', glowColor: 'rgba(116,185,255,0.3)' },
      { id: 'p5-2', type: 'planet', x: 500, y: 200, radius: 28, mass: 4, color: '#a29bfe', glowColor: 'rgba(162,155,254,0.3)' },
      { id: 'p5-3', type: 'planet', x: 400, y: 400, radius: 32, mass: 5, color: '#ff7675', glowColor: 'rgba(255,118,117,0.3)' },
    ],
    targets: [
      { x: 180, y: 350, radius: 14, collected: false },
      { x: 620, y: 350, radius: 14, collected: false },
      { x: 400, y: 100, radius: 14, collected: false },
    ],
  },
  {
    id: 6,
    name: '黑洞深渊',
    description: '黑洞拥有不可逃逸的事件视界！小心规划轨迹，在引力边缘穿梭收集目标点。',
    educationTip: '黑洞：当恒星坍缩到足够小，其表面逃逸速度超过光速，形成黑洞。事件视界以内，任何物质和信息都无法逃逸。',
    educationDetail: {
      title: '黑洞与事件视界',
      sections: [
        { heading: '史瓦西半径', body: '任何质量都有对应的史瓦西半径。如果物体被压缩到这个半径以内，就会变成黑洞。地球的史瓦西半径仅约9毫米。', formula: 'Rs = 2GM/c²' },
        { heading: '潮汐力', body: '靠近黑洞时，物体两端受到的引力差极大，会被拉伸——这就是"意大利面化"效应。在游戏中，黑洞的事件视界就是不可逾越的边界。', highlight: '2019年，人类首次拍摄到黑洞照片——M87星系中心超大质量黑洞！' },
      ],
    },
    planets: [
      { id: 'p6-1', type: 'blackhole', x: 400, y: 300, radius: 25, mass: 8, color: '#1a1a2e', glowColor: 'rgba(120,0,255,0.4)', eventHorizonRadius: 60 },
      { id: 'p6-2', type: 'planet', x: 200, y: 180, radius: 22, mass: 3, color: '#00cec9', glowColor: 'rgba(0,206,201,0.3)' },
    ],
    targets: [
      { x: 550, y: 180, radius: 14, collected: false },
      { x: 250, y: 430, radius: 14, collected: false },
    ],
  },
  {
    id: 7,
    name: '虫洞跃迁',
    description: '虫洞连接空间两点！进入一端，从另一端飞出。利用虫洞到达原本无法触及的目标。',
    educationTip: '虫洞：理论上连接时空两点的"捷径"。爱因斯坦-罗森桥是广义相对论的一个解，但至今未被观测证实。',
    educationDetail: {
      title: '虫洞与时空弯曲',
      sections: [
        { heading: '爱因斯坦-罗森桥', body: '广义相对论允许时空弯曲形成"隧道"，连接宇宙中遥远的两点。通过虫洞旅行可能比正常路径快得多——就像在纸的折叠处打洞穿越。', formula: 'ds² = -c²dt² + dl² + (l²+b²)(dθ²+sin²θ·dφ²)' },
        { heading: '可穿越虫洞', body: '理论物理学家基普·索恩证明，用"奇异物质"撑开虫洞喉部，可以制造可穿越的虫洞。但这种物质是否存在仍是未知。', highlight: '电影《星际穿越》中的虫洞场景就是基普·索恩参与设计的！' },
      ],
    },
    planets: [
      { id: 'p7-1', type: 'planet', x: 200, y: 300, radius: 28, mass: 5, color: '#fd79a8', glowColor: 'rgba(253,121,168,0.3)' },
      { id: 'p7-wh1', type: 'wormhole', x: 350, y: 180, radius: 18, mass: 0, color: '#00d4ff', glowColor: 'rgba(0,212,255,0.5)', wormholePairId: 'wh-a' },
      { id: 'p7-wh2', type: 'wormhole', x: 500, y: 420, radius: 18, mass: 0, color: '#00d4ff', glowColor: 'rgba(0,212,255,0.5)', wormholePairId: 'wh-a' },
    ],
    targets: [
      { x: 600, y: 200, radius: 14, collected: false },
      { x: 550, y: 450, radius: 14, collected: false },
    ],
  },
  {
    id: 8,
    name: '斥力之星',
    description: '斥力星推开一切靠近的物体！利用排斥力反弹小球，收集远处的目标点。',
    educationTip: '斥力星：虽然现实宇宙中不存在天然的斥力天体，但暗能量正在使宇宙加速膨胀——某种意义上也是一种"排斥力"。',
    educationDetail: {
      title: '暗能量与排斥力',
      sections: [
        { heading: '暗能量', body: '1998年，科学家发现宇宙不仅在膨胀，而且在加速膨胀！推动加速膨胀的神秘力量被称为暗能量，占宇宙总能量的约68%。', formula: 'H² = (8πG/3)ρ + Λc²/3' },
        { heading: '宇宙学常数', body: '爱因斯坦最初引入宇宙学常数Λ来抵消引力使宇宙静止，后来称这是他"最大的错误"。但暗能量的发现让Λ重新回到了物理学舞台。', highlight: '斥力星是游戏设定，但暗能量的"反引力"效果是真实存在的！' },
      ],
    },
    planets: [
      { id: 'p8-1', type: 'repulsor', x: 400, y: 300, radius: 22, mass: 4, color: '#e84393', glowColor: 'rgba(232,67,147,0.4)' },
      { id: 'p8-2', type: 'planet', x: 200, y: 200, radius: 25, mass: 4, color: '#55efc4', glowColor: 'rgba(85,239,196,0.3)' },
      { id: 'p8-3', type: 'planet', x: 600, y: 200, radius: 25, mass: 4, color: '#81ecec', glowColor: 'rgba(129,236,236,0.3)' },
    ],
    targets: [
      { x: 150, y: 430, radius: 14, collected: false },
      { x: 650, y: 430, radius: 14, collected: false },
    ],
  },
  {
    id: 9,
    name: '多元力场',
    description: '行星、黑洞与虫洞共存！在多种天体的复杂力场中找到通路。',
    educationTip: '多体引力系统：真实的星系中有恒星、黑洞、星云等多种天体。它们的引力场交织，形成极其复杂的动力学环境。',
    educationDetail: {
      title: '多体动力学',
      sections: [
        { heading: '星系动力学', body: '银河系中有数千亿颗恒星，加上中心超大质量黑洞和人马座A*。每颗恒星都受到其他所有恒星的引力影响，形成复杂的运动模式。', formula: 'F_total = Σ F_i = Σ GMm_i/r_i²' },
        { heading: '引力透镜', body: '大质量天体会弯曲周围时空，使光线偏折。黑洞的引力透镜效应最为显著，可以放大和扭曲背后的星光。', highlight: '引力透镜已成为天文学家发现暗物质和遥远星系的重要工具！' },
      ],
    },
    planets: [
      { id: 'p9-1', type: 'planet', x: 250, y: 250, radius: 25, mass: 4, color: '#fab1a0', glowColor: 'rgba(250,177,160,0.3)' },
      { id: 'p9-2', type: 'blackhole', x: 550, y: 350, radius: 20, mass: 7, color: '#0d0d1a', glowColor: 'rgba(160,0,255,0.4)', eventHorizonRadius: 50 },
      { id: 'p9-wh1', type: 'wormhole', x: 150, y: 400, radius: 16, mass: 0, color: '#00d4ff', glowColor: 'rgba(0,212,255,0.5)', wormholePairId: 'wh-b' },
      { id: 'p9-wh2', type: 'wormhole', x: 650, y: 150, radius: 16, mass: 0, color: '#00d4ff', glowColor: 'rgba(0,212,255,0.5)', wormholePairId: 'wh-b' },
    ],
    targets: [
      { x: 400, y: 120, radius: 13, collected: false },
      { x: 100, y: 200, radius: 13, collected: false },
      { x: 700, y: 450, radius: 13, collected: false },
    ],
  },
  {
    id: 10,
    name: '终极试炼',
    description: '所有天体类型齐聚！行星、黑洞、虫洞、斥力星共同构成最复杂的引力场。',
    educationTip: '真实宇宙：天体种类繁多，引力场极其复杂。天体力学正是研究这些复杂系统运动的学科，从牛顿到现代，科学家们仍在不断探索。',
    educationDetail: {
      title: '宇宙的终极图景',
      sections: [
        { heading: '宇宙大尺度结构', body: '在最大的尺度上，宇宙呈现出"网状"结构——星系沿着暗物质丝状体分布，之间是巨大的空洞。引力是塑造这种结构的主要力量。', formula: 'δρ/ρ ∝ a(t) · D(t)' },
        { heading: '引力波', body: '2015年LIGO首次直接探测到引力波——两个黑洞合并时产生的时空涟漪。这开启了天文学的新窗口，让我们能"听"到宇宙的声音。', formula: 'h = (4G/c⁴r) · (d²Q/dt²)' },
        { heading: '统一之路', body: '从牛顿引力到爱因斯坦广义相对论，再到量子引力假说，人类对引力的理解不断深化。最终的量子引力理论可能彻底改变我们对宇宙的认知。', highlight: '恭喜通关！你已经体验了从经典引力到黑洞、虫洞的各种天体力学现象！' },
      ],
    },
    planets: [
      { id: 'p10-1', type: 'planet', x: 200, y: 200, radius: 24, mass: 4, color: '#ffeaa7', glowColor: 'rgba(255,234,167,0.3)' },
      { id: 'p10-2', type: 'planet', x: 600, y: 200, radius: 26, mass: 5, color: '#dfe6e9', glowColor: 'rgba(223,230,233,0.3)' },
      { id: 'p10-bh', type: 'blackhole', x: 400, y: 300, radius: 18, mass: 6, color: '#0d0d1a', glowColor: 'rgba(120,0,255,0.4)', eventHorizonRadius: 45 },
      { id: 'p10-rep', type: 'repulsor', x: 300, y: 450, radius: 18, mass: 3, color: '#fd79a8', glowColor: 'rgba(253,121,168,0.4)' },
      { id: 'p10-wh1', type: 'wormhole', x: 550, y: 430, radius: 15, mass: 0, color: '#00d4ff', glowColor: 'rgba(0,212,255,0.5)', wormholePairId: 'wh-c' },
      { id: 'p10-wh2', type: 'wormhole', x: 150, y: 120, radius: 15, mass: 0, color: '#00d4ff', glowColor: 'rgba(0,212,255,0.5)', wormholePairId: 'wh-c' },
    ],
    targets: [
      { x: 100, y: 350, radius: 12, collected: false },
      { x: 700, y: 300, radius: 12, collected: false },
      { x: 400, y: 100, radius: 12, collected: false },
      { x: 500, y: 500, radius: 12, collected: false },
    ],
  },
];

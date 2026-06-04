## 1. 架构设计

```mermaid
flowchart TB
    subgraph "前端层"
        UI["React UI 组件"]
        Canvas["Canvas 2D 渲染器"]
        Physics["物理引擎模块"]
    end

    subgraph "数据层"
        Levels["关卡数据 (JSON)"]
        State["游戏状态管理"]
    end

    UI --> Canvas
    UI --> State
    Canvas --> Physics
    Physics --> State
    State --> Levels
```

## 2. 技术说明
- 前端：React@18 + Tailwind CSS@3 + Vite
- 初始化工具：Vite
- 后端：无（纯前端应用）
- 数据库：无（关卡数据内置于前端 JSON 中）

### 核心技术选型
- **Canvas 2D**：用于渲染游戏场景（行星、小球、轨迹、粒子等）
- **requestAnimationFrame**：驱动游戏主循环，实现 60fps 流畅动画
- **自定义物理引擎**：实现万有引力计算、欧拉积分、碰撞检测
- **React 状态管理**：useReducer 管理游戏状态（关卡、得分、游戏阶段等）

## 3. 路由定义
| 路由 | 用途 |
|------|------|
| / | 游戏主页面，包含关卡选择和游戏画布 |

## 4. API 定义
无后端 API，所有数据前端内置。

## 5. 服务器架构图
无后端服务。

## 6. 数据模型

### 6.1 数据模型定义

```mermaid
erDiagram
    "Level" ||--o{ "Planet" : contains
    "Level" ||--o{ "TargetPoint" : contains
    "Level" {
        int id
        string name
        string description
        string educationTip
    }
    "Planet" {
        float x
        float y
        float radius
        float mass
        string color
    }
    "TargetPoint" {
        float x
        float y
        float radius
        boolean collected
    }
    "GameState" {
        string phase
        int currentLevel
        int collectedCount
        float ballX
        float ballY
        float ballVX
        float ballVY
    }
```

### 6.2 核心数据结构

```typescript
interface Planet {
  x: number;
  y: number;
  radius: number;
  mass: number;
  color: string;
  glowColor: string;
}

interface TargetPoint {
  x: number;
  y: number;
  radius: number;
  collected: boolean;
}

interface Level {
  id: number;
  name: string;
  description: string;
  educationTip: string;
  planets: Planet[];
  targets: TargetPoint[];
  bounds: { width: number; height: number };
}

type GamePhase = 'aiming' | 'preview' | 'running' | 'success' | 'failed';

interface GameState {
  phase: GamePhase;
  currentLevel: number;
  ball: { x: number; y: number; vx: number; vy: number };
  trajectory: Array<{ x: number; y: number }>;
  collectedTargets: Set<number>;
}
```

### 6.3 物理引擎核心算法

**万有引力计算**：
- F = G × M × m / r²（G 为引力常数，M 为行星质量，m 为小球质量）
- 加速度 a = G × M / r²（方向指向行星中心）
- 使用半隐式欧拉法积分更新速度和位置

**碰撞检测**：
- 小球与行星：距离 < 行星半径 + 小球半径 → 撞击失败
- 小球与目标点：距离 < 目标点半径 + 小球半径 → 收集
- 小球与边界：坐标超出画布范围 → 飞出失败

**轨迹预览**：
- 在瞄准阶段，模拟计算未来 N 步的位置，绘制虚线轨迹
- 每帧重新计算以响应拖拽变化

# NeuralPalace

<div align="center">

**神经宫殿 - 可视化记忆导航工具**

*A Visual Memory Palace Navigator*

[![License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Platform](https://img.shields.io/badge/platform-Windows%20%7C%20Android-lightgrey.svg)]()
[![Release](https://img.shields.io/badge/release-v1.1-green.svg)](https://github.com/sideonkeibulllll/NeuralPalace-memory-palace/releases)

[English](README.md) | 简体中文

</div>

---

## 简介

NeuralPalace 是一款基于记忆宫殿技术的可视化导航工具，帮助用户通过空间记忆法构建、管理和导航复杂的知识体系。

记忆宫殿（Method of Loci）是一种古老的记忆术，通过将信息与熟悉的空间位置关联，实现高效记忆。NeuralPalace 将这一技术数字化，提供无限画布、节点连接、路径规划等功能，让记忆宫殿的构建变得直观而高效。

## 特性

### 核心功能
- **节点系统** - 创建、编辑、删除记忆节点，支持自定义名称、颜色、大小
- **智能连线** - 基于方向的自动节点识别，箭头指向即可连接
- **几何图形** - 支持矩形、圆形、三角形等辅助标记
- **无限画布** - 无边界的工作区域，自由缩放与平移

### 交互体验
- **多模式操作** - 选择、平移、节点、连线、图形等工具模式
- **快捷手势** - 右键拖动平移、滚轮缩放、双击编辑
- **安卓支持** - 长按拖动平移、触控缩放

### 性能优化
- **QuadTree 空间索引** - O(log n) 节点查找效率
- **GPU 硬件加速** - Electron 端启用完整 GPU 加速
- **视口剔除** - 仅渲染可见区域内容
- **节点缓存** - Konva.js 缓存机制减少重绘

### 数据管理
- **JSON 导出/导入** - 完整项目数据保存与恢复
- **PNG 导出** - 高清图片导出

## 安装

### Windows 桌面版

```bash
# 克隆仓库
git clone https://github.com/sideonkeibulllll/NeuralPalace-memory-palace.git
cd NeuralPalace-memory-palace

# 安装依赖
npm install

# 启动应用
npm start

# 构建可执行文件
npm run build:win
```

### Android 版

```bash
# 准备 Web 资源并同步到 Android
npm run sync:android

# 使用 Android Studio 打开 android 目录进行构建
# 或使用 Gradle 命令行构建
cd android && ./gradlew assembleDebug
```

## 使用指南

### 工具栏

| 工具 | 快捷键 | 说明 |
|------|--------|------|
| 选择 | - | 选择、移动、编辑元素 |
| 平移 | - | 拖动画布 |
| 节点 | - | 点击放置记忆节点 |
| 连线 | - | 从节点拖动创建连接线 |
| 矩形 | - | 绘制矩形区域 |
| 圆形 | - | 绘制圆形区域 |
| 三角形 | - | 绘制三角形区域 |

### 快捷操作

| 操作 | Windows | Android |
|------|---------|---------|
| 缩放 | 鼠标滚轮 | 双指缩放 |
| 平移 | 右键拖动 / 平移模式 | 长按 0.5s 后拖动 |
| 编辑节点 | 双击节点 | 双击节点 |
| 删除 | Delete / Backspace | 删除按钮 |

### 节点编辑

双击节点打开编辑面板：
- **名称** - 节点标签文字
- **颜色** - 节点填充颜色
- **大小** - 节点半径

### 连线操作

1. 选择「连线」工具
2. 从起始节点按下并拖动
3. 箭头指向目标节点方向
4. 松开鼠标，自动连接最近的同向节点

连线会自动跳过延长线上的中间节点。

## 技术架构

```
NeuralPalace
├── Electron      # Windows 桌面应用框架
├── Capacitor     # 跨平台移动应用封装
├── Konva.js      # Canvas 2D 渲染引擎
└── QuadTree      # 空间索引数据结构
```

### 性能优化策略

1. **空间索引** - QuadTree 四叉树实现 O(log n) 查找
2. **图层分离** - FastLayer 用于非交互网格层
3. **节点缓存** - `node.cache()` 启用 GPU 纹理缓存
4. **节流更新** - 视口数据更新限制 100ms 间隔
5. **硬件加速** - Electron 启用完整 GPU 加速标志

## 项目结构

```
NeuralPalace-memory-palace/
├── main.js              # Electron 主进程
├── renderer.js          # 渲染进程核心逻辑
├── index.html           # 主页面
├── styles.css           # 样式文件
├── build-web.js         # Web 资源构建脚本
├── capacitor.config.json # Capacitor 配置
├── icon.ico             # Windows 应用图标
├── icon.png             # 应用图标 PNG
├── android/             # Android 项目目录
├── web/                 # Web 资源目录
├── dist/                # 构建输出目录
└── release/             # 发布包目录
```

## 开发

```bash
# 开发模式
npm start

# 构建 Windows 版本
npm run build:win

# 同步 Android 资源
npm run sync:android
```

## 许可证

[MIT License](LICENSE)

## 致谢

- [Konva.js](https://konvajs.org/) - 强大的 Canvas 框架
- [Electron](https://www.electronjs.org/) - 跨平台桌面应用
- [Capacitor](https://capacitorjs.com/) - 跨平台移动应用

---

<div align="center">

**Build your memory palace, one node at a time.**

</div>

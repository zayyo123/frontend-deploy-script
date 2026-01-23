# IconTooltip 图标提示组件

一个基于图标触发、显示自定义内容的 tooltip 组件，严谨周全、易维护、易扩展。

## 基础用法

```vue
<template>
  <!-- 基础用法 -->
  <IconTooltip 
    icon-class="question" 
    content="这是一个提示信息" 
  />

  <!-- 多行内容 -->
  <IconTooltip 
    icon-class="question" 
    :content="['第一行提示', '第二行提示', '第三行提示']" 
  />

  <!-- 带标题 -->
  <IconTooltip 
    icon-class="question" 
    title="操作说明"
    content="这是详细的操作说明内容" 
  />
</template>
```

## 高级用法

### 自定义触发元素

```vue
<template>
  <IconTooltip content="自定义触发元素">
    <template #trigger>
      <el-button type="primary">点击我</el-button>
    </template>
  </IconTooltip>
</template>
```

### 自定义内容结构

```vue
<template>
  <IconTooltip icon-class="question">
    <template #title>
      <span style="color: #409eff;">重要提示</span>
    </template>
    <template #content>
      <div>
        <p><strong>操作步骤：</strong></p>
        <ol>
          <li>第一步操作</li>
          <li>第二步操作</li>
        </ol>
      </div>
    </template>
    <template #footer>
      <el-button size="small" type="primary">了解更多</el-button>
    </template>
  </IconTooltip>
</template>
```

### 对象内容格式

```vue
<template>
  <IconTooltip 
    icon-class="info"
    :content="{
      '功能': '图标提示',
      '版本': '1.0.0',
      '作者': '开发团队'
    }"
  />
</template>
```

## 样式定制

```vue
<template>
  <IconTooltip 
    icon-class="question"
    content="自定义样式"
    trigger-class="custom-trigger"
    content-class="custom-content"
    :trigger-style="{ fontSize: '20px', color: '#409eff' }"
    :content-style="{ maxWidth: '500px' }"
  />
</template>

<style>
.custom-trigger {
  background: #f0f9ff;
  border-radius: 50%;
  padding: 8px;
}

.custom-content {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border-radius: 8px;
}
</style>
```

## 位置控制

```vue
<template>
  <!-- 不同位置 -->
  <IconTooltip content="顶部" placement="top" />
  <IconTooltip content="右侧" placement="right" />
  <IconTooltip content="底部" placement="bottom" />
  <IconTooltip content="左侧" placement="left" />
  
  <!-- 精确控制 -->
  <IconTooltip content="右上角" placement="top-end" />
  <IconTooltip content="左下角" placement="bottom-start" />
</template>
```

## 交互控制

```vue
<template>
  <!-- 点击触发 -->
  <IconTooltip 
    content="点击显示" 
    trigger="click" 
  />
  
  <!-- 手动控制 -->
  <IconTooltip 
    content="手动控制" 
    trigger="manual" 
    :disabled="false"
  />
  
  <!-- 延迟显示 -->
  <IconTooltip 
    content="延迟显示" 
    :show-after="1000"
    :hide-after="500"
  />
</template>
```

## API

### Props

| 参数 | 说明 | 类型 | 可选值 | 默认值 |
|------|------|------|--------|--------|
| content | 提示内容 | String/Array/Object | - | '' |
| title | 标题 | String | - | '' |
| iconClass | 图标类名 | String | - | 'question' |
| triggerClass | 触发元素类名 | String/Array/Object | - | '' |
| triggerStyle | 触发元素样式 | String/Object | - | '' |
| iconClass | 图标类名 | String/Array/Object | - | 'hint-item text-warning' |
| iconStyle | 图标样式 | String/Object | - | '' |
| contentClass | 内容类名 | String/Array/Object | - | '' |
| contentStyle | 内容样式 | String/Object | - | '' |
| tooltipClass | tooltip类名 | String/Array/Object | - | '' |
| tooltipStyle | tooltip样式 | String/Object | - | '' |
| effect | 主题 | String | dark/light | light |
| placement | 出现位置 | String | top/top-start/top-end/bottom/bottom-start/bottom-end/left/left-start/left-end/right/right-start/right-end | bottom-start |
| disabled | 是否禁用 | Boolean | - | false |
| showAfter | 显示延迟(ms) | Number | - | 0 |
| hideAfter | 隐藏延迟(ms) | Number | - | 200 |
| offset | 偏移量 | Number | - | 12 |
| trigger | 触发方式 | String | hover/click/focus/manual | hover |
| visibleArrow | 是否显示箭头 | Boolean | - | true |
| enterable | 鼠标是否可以进入 | Boolean | - | true |
| transition | 过渡动画 | String | - | 'el-fade-in-linear' |
| teleported | 是否传送到body | Boolean | - | true |
| persistent | 是否持久化 | Boolean | - | false |
| gpuAcceleration | 是否启用GPU加速 | Boolean | - | true |
| fallbackPlacements | 备用位置 | Array | - | [] |
| boundary | 边界 | String/Object | - | 'clippingParents' |
| strategy | 定位策略 | String | absolute/fixed | absolute |
| virtualRef | 虚拟引用 | Object | - | undefined |
| virtualTriggering | 虚拟触发 | Boolean | - | false |
| zIndex | 层级 | Number | - | undefined |
| appendToBody | 是否添加到body | Boolean | - | true |

### Slots

| 插槽名 | 说明 |
|--------|------|
| trigger | 自定义触发元素 |
| title | 自定义标题 |
| content | 自定义内容 |
| footer | 自定义底部 |

### Events

| 事件名 | 说明 | 回调参数 |
|--------|------|----------|
| show | 显示时触发 | - |
| hide | 隐藏时触发 | - |
| before-show | 显示前触发 | - |
| before-hide | 隐藏前触发 | - |
| after-show | 显示后触发 | - |
| after-hide | 隐藏后触发 | - |

## 最佳实践

### 1. 内容格式选择

```vue
<!-- 简单文本 -->
<IconTooltip content="简单提示" />

<!-- 多行文本 -->
<IconTooltip :content="['第一行', '第二行']" />

<!-- 结构化数据 -->
<IconTooltip :content="{ '状态': '正常', '时间': '2024-01-01' }" />

<!-- 复杂内容使用插槽 -->
<IconTooltip>
  <template #content>
    <div>
      <h4>复杂内容</h4>
      <p>详细说明...</p>
    </div>
  </template>
</IconTooltip>
```

### 2. 性能优化

```vue
<!-- 大量使用时的优化 -->
<IconTooltip 
  content="提示内容"
  :show-after="300"
  :hide-after="100"
  :gpu-acceleration="true"
/>
```

### 3. 主题适配

```vue
<!-- 深色主题 -->
<IconTooltip 
  content="深色提示" 
  effect="dark"
  :content-style="{ background: '#303133', color: '#fff' }"
/>

<!-- 浅色主题 -->
<IconTooltip 
  content="浅色提示" 
  effect="light"
  :content-style="{ background: '#fff', color: '#606266' }"
/>
```

## 注意事项

1. **内容安全**: 使用 `v-html` 时注意 XSS 攻击
2. **性能考虑**: 大量使用时考虑虚拟化
3. **可访问性**: 确保键盘导航支持
4. **移动端**: 在移动设备上测试交互体验
5. **层级管理**: 复杂布局时注意 z-index 设置

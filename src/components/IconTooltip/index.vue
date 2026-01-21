<template>
  <el-tooltip
    :effect="effect"
    :placement="placement"
    :disabled="disabled"
    :show-after="showAfter"
    :hide-after="hideAfter"
    :offset="offset"
    :popper-class="popperClass"
    :popper-style="popperStyle"
    :trigger="trigger"
    :visible-arrow="visibleArrow"
    :enterable="enterable"
    :transition="transition"
    :teleported="teleported"
    :persistent="persistent"
    :gpu-acceleration="gpuAcceleration"
    :fallback-placements="fallbackPlacements"
    :boundary="boundary"
    :strategy="strategy"
    :virtual-ref="virtualRef"
    :virtual-triggering="virtualTriggering"
    :z-index="zIndex"
    :append-to-body="appendToBody"
    :class="tooltipClass"
    :style="tooltipStyle"
  >
    <!-- 触发元素插槽 -->
    <template #default>
      <slot name="trigger" :disabled="disabled">
        <div 
          class="icon-tooltip-trigger"
          :class="triggerClass"
          :style="triggerStyle"
        >
          <!-- 默认图标 -->
          <svg-icon 
            v-if="!$slots.trigger"
            :icon-class="iconClass"
            :class="iconClass"
            :style="iconStyle"
          />
        </div>
      </slot>
    </template>

    <!-- 内容插槽 -->
    <template #content>
      <div 
        class="icon-tooltip-content"
        :class="contentClass"
        :style="contentStyle"
      >
        <!-- 标题插槽 -->
        <div v-if="title || $slots.title" class="icon-tooltip-title">
          <slot name="title">
            <span v-if="title">{{ title }}</span>
          </slot>
        </div>

        <!-- 内容插槽 -->
        <div class="icon-tooltip-body">
          <slot name="content">
            <!-- 支持字符串内容 -->
            <div v-if="typeof content === 'string'" v-html="content"></div>
            <!-- 支持数组内容 -->
            <div v-else-if="Array.isArray(content)">
              <p v-for="(item, index) in content" :key="index" v-html="item"></p>
            </div>
            <!-- 支持对象内容 -->
            <div v-else-if="typeof content === 'object' && content">
              <div v-for="(value, key) in content" :key="key" class="content-item">
                <span class="content-key">{{ key }}:</span>
                <span class="content-value">{{ value }}</span>
              </div>
            </div>
            <!-- 默认内容 -->
            <div v-else>{{ content }}</div>
          </slot>
        </div>

        <!-- 底部插槽 -->
        <div v-if="$slots.footer" class="icon-tooltip-footer">
          <slot name="footer"></slot>
        </div>
      </div>
    </template>
  </el-tooltip>
</template>

<script setup name="IconTooltip">
import { computed } from 'vue'

// 基础属性
const props = defineProps({
  // 内容相关
  content: {
    type: [String, Array, Object],
    default: ''
  },
  title: {
    type: String,
    default: ''
  },
  
  // 图标相关
  iconClass: {
    type: String,
    default: 'question'
  },
  
  // 样式相关
  triggerClass: {
    type: [String, Array, Object],
    default: ''
  },
  triggerStyle: {
    type: [String, Object],
    default: ''
  },
  iconClass: {
    type: [String, Array, Object],
    default: 'hint-item text-warning'
  },
  iconStyle: {
    type: [String, Object],
    default: ''
  },
  contentClass: {
    type: [String, Array, Object],
    default: ''
  },
  contentStyle: {
    type: [String, Object],
    default: ''
  },
  tooltipClass: {
    type: [String, Array, Object],
    default: ''
  },
  tooltipStyle: {
    type: [String, Object],
    default: ''
  },
  
  // el-tooltip 原生属性
  effect: {
    type: String,
    default: 'dark',
    validator: (value) => ['dark', 'light'].includes(value)
  },
  placement: {
    type: String,
    default: 'bottom-start',
    validator: (value) => [
      'top', 'top-start', 'top-end',
      'bottom', 'bottom-start', 'bottom-end',
      'left', 'left-start', 'left-end',
      'right', 'right-start', 'right-end'
    ].includes(value)
  },
  disabled: {
    type: Boolean,
    default: false
  },
  showAfter: {
    type: Number,
    default: 0
  },
  hideAfter: {
    type: Number,
    default: 200
  },
  offset: {
    type: Number,
    default: 12
  },
  popperClass: {
    type: [String, Array, Object],
    default: ''
  },
  popperStyle: {
    type: [String, Object],
    default: ''
  },
  trigger: {
    type: String,
    default: 'hover',
    validator: (value) => ['hover', 'click', 'focus', 'manual'].includes(value)
  },
  visibleArrow: {
    type: Boolean,
    default: true
  },
  enterable: {
    type: Boolean,
    default: true
  },
  transition: {
    type: String,
    default: 'el-fade-in-linear'
  },
  teleported: {
    type: Boolean,
    default: true
  },
  persistent: {
    type: Boolean,
    default: false
  },
  gpuAcceleration: {
    type: Boolean,
    default: true
  },
  fallbackPlacements: {
    type: Array,
    default: () => []
  },
  boundary: {
    type: [String, Object],
    default: 'clippingParents'
  },
  strategy: {
    type: String,
    default: 'absolute',
    validator: (value) => ['absolute', 'fixed'].includes(value)
  },
  virtualRef: {
    type: Object,
    default: undefined
  },
  virtualTriggering: {
    type: Boolean,
    default: false
  },
  zIndex: {
    type: Number,
    default: undefined
  },
  appendToBody: {
    type: Boolean,
    default: true
  }
})

// 事件定义
const emit = defineEmits([
  'show',
  'hide',
  'before-show',
  'before-hide',
  'after-show',
  'after-hide'
])

// 计算属性
const computedPopperClass = computed(() => {
  const classes = ['icon-tooltip-popper']
  if (props.popperClass) {
    if (typeof props.popperClass === 'string') {
      classes.push(props.popperClass)
    } else if (Array.isArray(props.popperClass)) {
      classes.push(...props.popperClass)
    } else {
      Object.keys(props.popperClass).forEach(key => {
        if (props.popperClass[key]) {
          classes.push(key)
        }
      })
    }
  }
  return classes.join(' ')
})

// 暴露方法
defineExpose({
  // 可以暴露一些有用的方法
  updatePopper: () => {
    // 如果需要手动更新 popper 位置
  }
})
</script>

<style lang="scss" scoped>
.icon-tooltip-trigger {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.3s ease;
  
  &:hover {
    transform: scale(1.1);
  }
}

.icon-tooltip-content {
  max-width: 300px;
  word-wrap: break-word;
  word-break: break-all;
  
  .icon-tooltip-title {
    font-weight: bold;
    margin-bottom: 8px;
    color: #333;
    font-size: 14px;
  }
  
  .icon-tooltip-body {
    line-height: 1.5;
    color: #666;
    font-size: 13px;
    
    // 深色主题下强制白色
    .is-dark & {
      color: #fff !important;
      
      p {
        color: #fff !important;
      }
    }
    
    p {
      margin: 4px 0;
      
      &:first-child {
        margin-top: 0;
      }
      
      &:last-child {
        margin-bottom: 0;
      }
    }
    
    .content-item {
      display: flex;
      margin: 4px 0;
      
      .content-key {
        font-weight: bold;
        margin-right: 8px;
        min-width: 60px;
      }
      
      .content-value {
        flex: 1;
        word-break: break-all;
      }
    }
  }
  
  .icon-tooltip-footer {
    margin-top: 8px;
    padding-top: 8px;
    border-top: 1px solid #eee;
  }
}
</style>

<style lang="scss">
// 全局样式，用于 popper 内容
.icon-tooltip-popper {
  .el-tooltip__popper {
    max-width: 400px;
    padding: 12px;
    border-radius: 6px;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
    
    &.is-light {
      background: #fff;
      border: 1px solid #e4e7ed;
      color: #606266;
    }
    
    &.is-dark {
      background: #303133 !important;
      color: #fff !important;
      
      * {
        color: #fff !important;
      }
      
      p {
        color: #fff !important;
      }
      
      div {
        color: #fff !important;
      }
      
      span {
        color: #fff !important;
      }
    }
  }
  
  .icon-tooltip-content {
    .icon-tooltip-title {
      font-weight: 600;
      margin-bottom: 8px;
      color: inherit;
    }
    
    .icon-tooltip-body {
      line-height: 1.6;
      color: inherit;
      
      p {
        margin: 4px 0;
        line-height: 1.6;
        color: inherit;
      }
    }
  }
  
}
</style>

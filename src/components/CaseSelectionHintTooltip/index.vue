<template>
  <span class="case-selection-hint-tooltip-root" :class="{ 'is-inline': inline }">
    <el-tooltip :effect="effect" :placement="placement">
      <div class="case-selection-hint-tooltip-trigger">
        <svg-icon class="hint-item text-warning" icon-class="question" />
      </div>
      <template #content>
        <div class="info-tip case-selection-hint-tooltip-content">
          <el-icon
            v-if="showLeadingIcon"
            class="info-tip-icon"
            :size="leadingIconSize"
          >
            <WarningFilled />
          </el-icon>
          <div class="case-selection-hint-tooltip-text">
            <slot />
          </div>
        </div>
      </template>
    </el-tooltip>
  </span>
</template>

<script setup>
import { WarningFilled } from "@element-plus/icons-vue";

defineProps({
  effect: {
    type: String,
    default: "light",
  },
  placement: {
    type: String,
    default: "bottom-start",
  },
  showLeadingIcon: {
    type: Boolean,
    default: true,
  },
  leadingIconSize: {
    type: Number,
    default: 16,
  },
  inline: {
    type: Boolean,
    default: false,
  },
});
</script>

<style lang="scss" scoped>
.case-selection-hint-tooltip-root {
  display: inline-flex;
  align-items: center;
  margin-left: 10px;

  &.is-inline {
    margin-left: 0;
  }
}

.case-selection-hint-tooltip-trigger {
  display: inline-flex;
  align-items: center;
}

.hint-item {
  font-size: 18px;
  cursor: pointer;
}

.info-tip {
  border: unset;
}

.case-selection-hint-tooltip-content {
  display: flex;
  gap: 8px;
  align-items: flex-start;
}

.info-tip-icon {
  flex-shrink: 0;
  margin-top: 2px;
  color: #e6a23c;
}

.case-selection-hint-tooltip-text {
  flex: 1;
  min-width: 0;
  max-width: 420px;
  line-height: 1.5;

  :slotted(p) {
    margin: 0 0 8px;
  }

  :slotted(ol) {
    margin: 0 0 8px;
    padding-left: 18px;
    line-height: 1.6;
  }

  :slotted(li) {
    margin-bottom: 4px;
  }

  :slotted(li:last-child) {
    margin-bottom: 0;
  }
}
</style>

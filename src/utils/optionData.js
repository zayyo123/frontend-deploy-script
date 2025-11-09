import { ref, computed } from 'vue'
import { selectAllPoceStatusApi } from '@/api/approval/sendLetter'
import { sendLetterStatus1Enum } from '@/utils/enum'

/**
 * 审核状态管理 Composable
 * 用于统一管理发函审核状态的获取、转换和展示
 */
export function useExamineStatus() {
    // 审核状态配置（响应式）
    const examineStatusConfig = ref({})

    // 审核状态下拉选项（计算属性）
    const examineStatusOptions = computed(() => {
        const options = {}
        Object.keys(examineStatusConfig.value).forEach(key => {
            options[key] = examineStatusConfig.value[key].label
        })
        return options
    })

    // 根据状态标签自动分配 type
    function getStatusType(label) {
        if (label.includes('通过') && !label.includes('不通过')) {
            return 'success'
        } else if (label.includes('不通过') || label.includes('失败')) {
            return 'danger'
        } else if (label.includes('待')) {
            return 'info'
        } else {
            return 'warning'
        }
    }

    // 从API获取审核状态配置
    function fetchExamineStatusConfig() {
        selectAllPoceStatusApi().then(res => {
            if (res.code === 200 && res.data) {
                // 将接口返回的数据转换为现有格式
                // 从 { "生成中": 0 } 转换为 { 0: { label: '生成中', type: 'warning' } }
                const configData = {}
                Object.keys(res.data).forEach(label => {
                    const value = res.data[label]
                    configData[value] = {
                        label: label,
                        type: getStatusType(label)
                    }
                })
                examineStatusConfig.value = configData
            }
        }).catch(error => {
            console.error('获取审核状态失败:', error)
            // 失败时使用默认配置（直接从 enum.js 导入）
            examineStatusConfig.value = sendLetterStatus1Enum
        })
    }

    // 审核状态文本映射
    function getExamineStatusText(status) {
        return examineStatusConfig.value[status]?.label || '-'
    }

    // 审核状态标签类型映射
    function getExamineStatusType(status) {
        return examineStatusConfig.value[status]?.type || 'info'
    }

    return {
        examineStatusConfig,
        examineStatusOptions,
        getExamineStatusText,
        getExamineStatusType,
        fetchExamineStatusConfig
    }
}


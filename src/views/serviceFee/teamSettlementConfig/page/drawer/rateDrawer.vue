<template>
  <el-drawer
    v-model="drawerVisible"
    title="设置费率"
    :size="1200"
    :close-on-click-modal="false"
    append-to-body
    @close="handleClose"
  >
    <div class="drawer-content">
      <div class="wcc-el-steps">
        <el-steps
          :active="currentStep"
          finish-status="success"
          align-center
          class="steps"
        >
          <el-step title="设置费率" />
          <el-step title="设置安检取数范围" />
          <el-step title="提交后即完成预设" />
        </el-steps>
      </div>

      <el-divider />

      <div v-show="currentStep === 0" class="step-content">
        <el-form
          ref="formRef"
          :model="formData"
          :rules="formRules"
          label-width="140px"
        >
          <!-- 批量设置模式：显示设置的数据（仅在按月配置或通用配置时显示） -->
          <el-form-item v-if="operationMode === 'batch' && (formData.configType === 3)" label="设置的数据：">
            <el-tag
              v-for="org in currentOrgs"
              :key="org.id"
              type="info"
              style="margin-right: 8px; margin-bottom: 8px"
            >
              {{ formatOrgDisplayName(org) }}
            </el-tag>
          </el-form-item>

          <!-- 新增模式：选择机构（仅在按月配置时显示） -->
          <el-form-item
            v-if="operationMode === 'add' && formData.configType === 3"
            label="选择机构："
            required
            prop="teamIds"
          >
            <el-cascader
              v-model="formData.teamIds"
              :options="treeData"
              :props="cascaderProps"
              collapse-tags
              collapse-tags-tooltip
              clearable
              filterable
              placeholder="请选择机构"
              style="width: 400px"
            />
          </el-form-item>

          <!-- 新增模式：选择月份（仅在按月配置时显示） -->
          <el-form-item
            v-if="operationMode === 'add' && formData.configType === 3"
            label="选择月份："
            required
            prop="configMonths"
          >
            <template #label>
              <div style="display: flex; align-items: center">
                <span>选择月份：</span>
                <el-tooltip
                  content="当相同机构和相同月份下有多条开启的结算设置时，仅按照最新更新的设置来生成结算数据。"
                  placement="top"
                >
                  <el-icon
                    size="14"
                    color="#909399"
                    style="
                      cursor: pointer;
                      margin-left: 4px;
                      vertical-align: middle;
                    "
                  >
                    <InfoFilled />
                  </el-icon>
                </el-tooltip>
              </div>
            </template>
            <div style="width: 240px">
              <el-date-picker
                v-model="monthRange"
                type="monthrange"
                range-separator="至"
                start-placeholder="开始月份"
                end-placeholder="结束月份"
                format="YYYY-MM"
                value-format="YYYY-MM"
                @change="handleMonthRangeChange"
                style="width: 240px"
              />
            </div>
          </el-form-item>

          <!-- 编辑/批量模式：显示设置的机构（仅在通用配置或按月配置时显示） -->
          <el-form-item
            v-if="(operationMode === 'edit' || operationMode === 'batch') && (formData.configType === 2)"
            label="设置的机构："
          >
            <el-tag
              v-for="org in currentOrgs"
              :key="org.id"
              type="primary"
              style="margin-right: 8px; margin-bottom: 8px"
            >
              {{ org.teamName || org.name }}
            </el-tag>
          </el-form-item>

          <!-- 预设方案模式：预设方案名称 -->
          <el-form-item
            v-if="isPresetMode"
            label="预设方案名称："
            required
            prop="configName"
          >
            <el-input
              v-model="formData.configName"
              maxlength="50"
              show-word-limit
              placeholder="请输入预设方案名称"
              style="width: 400px"
            />
          </el-form-item>

          <!-- 预设方案模式：方案类型 -->
          <el-form-item
            v-if="isPresetMode"
            label="方案类型："
            required
            prop="solutionTypeId"
          >
            <el-select
              v-model="formData.solutionTypeId"
              placeholder="请选择方案类型"
              style="width: 240px"
            >
              <el-option
                v-for="item in solutionTypeList"
                :key="item.id"
                :label="item.typeName"
                :value="item.id"
              />
            </el-select>
            <el-button type="primary" link @click="typeDialogRef.open()">
              新建类型
            </el-button>
          </el-form-item>

          <el-form-item v-if="!isPresetMode && (formData.configType === 2 || formData.configType === 3)" label="选择预设方案：">
            <el-select
              v-model="formData.solutionId"
              placeholder="请选择预设方案（可选）"
              clearable
              @change="handleSolutionChange"
              style="width: 240px"
            >
              <el-option
                v-for="item in solutionList"
                :key="item.id"
                :label="item.configName"
                :value="item.id"
              />
            </el-select>
          </el-form-item>

          <el-form-item label="结算费率设置：" required prop="rateType">
            <el-select
              v-model="formData.rateType"
              placeholder="请选择"
              @change="handleRateTypeChange"
              style="width: 240px"
            >
              <el-option label="按回收率区间配置费率" :value="1" />
              <el-option label="按回收金额区间配置费率" :value="2" />
              <el-option label="按账龄配置费率" :value="3" />
            </el-select>
          </el-form-item>

          <el-form-item required prop="rateRules">
            <div style="display: flex; align-items: center; margin-bottom: 10px">
              <span style="color: #909399; font-size: 12px">
                费率规则数量：{{ formData.rateRules.length }}/10
              </span>
            </div>
            <el-table
              :data="formData.rateRules"
              border
              style="width: 100%"
            >
              <el-table-column label="区间配置" min-width="280" align="center">
                <template #default="{ row }">
                  <template v-if="!formData.rateType">
                    <span style="color: #999; font-size: 12px"
                      >请先选择结算费率设置</span
                    >
                  </template>

                  <!-- 按回收率区间配置费率 -->
                  <template v-else-if="formData.rateType === 1">
                    <el-input-number
                      v-model="row.startValue"
                      :min="0"
                      :controls="false"
                      style="width: 100px"
                      placeholder="请输入"
                      @blur="handleNumberBlur"
                    />
                    <span>%</span>
                    <el-select
                      v-model="row.startOperator"
                      style="width: 80px; margin: 0 5px"
                      @change="validateRateRules"
                    >
                      <el-option label="<" value="<" />
                      <el-option label="≤" value="<=" />
                    </el-select>
                    <span>回款区间</span>
                    <el-select
                      v-model="row.endOperator"
                      style="width: 80px; margin: 0 5px"
                      @change="validateRateRules"
                    >
                      <el-option label="<" value="<" />
                      <el-option label="≤" value="<=" />
                    </el-select>
                    <el-input-number
                      v-model="row.endValue"
                      :min="0"
                      :controls="false"
                      style="width: 100px"
                      placeholder="请输入"
                      @blur="handleNumberBlur"
                    />
                    <span>%</span>
                  </template>

                  <!-- 按回收金额区间配置费率 -->
                  <template v-else-if="formData.rateType === 2">
                    <el-input-number
                      v-model="row.startValue"
                      :min="0"
                      :controls="false"
                      style="width: 100px"
                      placeholder="请输入"
                      @blur="handleNumberBlur"
                    />
                    <span>元</span>
                    <el-select
                      v-model="row.startOperator"
                      style="width: 80px; margin: 0 5px"
                      @change="validateRateRules"
                    >
                      <el-option label="<" value="<" />
                      <el-option label="≤" value="<=" />
                    </el-select>
                    <span>回款区间</span>
                    <el-select
                      v-model="row.endOperator"
                      style="width: 80px; margin: 0 5px"
                      @change="validateRateRules"
                    >
                      <el-option label="<" value="<" />
                      <el-option label="≤" value="<=" />
                    </el-select>
                    <el-input-number
                      v-model="row.endValue"
                      :min="0"
                      :controls="false"
                      style="width: 100px"
                      placeholder="请输入"
                      @blur="handleNumberBlur"
                    />
                    <span>元</span>
                  </template>

                  <!-- 按账龄配置费率 -->
                  <template v-else-if="formData.rateType === 3">
                    <span>M</span>
                    <el-input-number
                      v-model="row.startValue"
                      :min="0"
                      :controls="false"
                      style="width: 80px"
                      placeholder="请输入"
                      @blur="handleNumberBlur"
                    />
                    <el-select
                      v-model="row.startOperator"
                      style="width: 80px; margin: 0 5px"
                      @change="validateRateRules"
                    >
                      <el-option label="<" value="<" />
                      <el-option label="≤" value="<=" />
                    </el-select>
                    <span>账龄区间</span>
                    <el-select
                      v-model="row.endOperator"
                      style="width: 80px; margin: 0 5px"
                      @change="validateRateRules"
                    >
                      <el-option label="<" value="<" />
                      <el-option label="≤" value="<=" />
                    </el-select>
                    <span>M</span>
                    <el-input-number
                      v-model="row.endValue"
                      :min="0"
                      :controls="false"
                      style="width: 80px"
                      placeholder="结束月"
                      @blur="handleNumberBlur"
                    />
                  </template>
                </template>
              </el-table-column>

              <el-table-column label="非留案费率" width="150" align="center">
                <template #default="{ row }">
                  <el-input-number
                    v-model="row.nonCaseRate"
                    :min="0"
                    :max="100"
                    :controls="false"
                    style="width: 100px"
                    @blur="handleNumberBlur"
                  />
                  <span>%</span>
                </template>
              </el-table-column>

              <el-table-column label="留案费率" width="150" align="center">
                <template #default="{ row }">
                  <el-input-number
                    v-model="row.caseRate"
                    :min="0"
                    :max="100"
                    :controls="false"
                    style="width: 100px"
                    @blur="handleNumberBlur"
                  />
                  <span>%</span>
                </template>
              </el-table-column>

              <el-table-column label="操作" width="110" align="center">
                <template #default="{ $index }">
                  <el-button
                    type="primary"
                    link
                    :disabled="formData.rateRules.length >= 10"
                    @click="addRateRule"
                  >
                    增加
                  </el-button>
                  <el-button
                    v-if="formData.rateRules.length > 1"
                    type="danger"
                    link
                    @click="removeRateRule($index)"
                  >
                    删除
                  </el-button>
                </template>
              </el-table-column>
            </el-table>
          </el-form-item>

          <el-form-item label="补充费用：">
            <el-tooltip
              content="补充费用不进入结算的计算，仅做展示使用"
              placement="top"
            >
              <el-icon size="14" color="#909399" style="cursor: pointer">
                <InfoFilled />
              </el-icon>
            </el-tooltip>
          </el-form-item>

          <el-form-item label="">
            <el-table :data="formData.extraFees" border style="width: 100%">
              <el-table-column label="费用维度" width="150" align="center">
                <template #default="{ row }">
                  <el-select v-model="row.feeType" placeholder="请选择">
                    <el-option label="按户收费" :value="1" />
                    <el-option label="按案件收费" :value="2" />
                  </el-select>
                </template>
              </el-table-column>

              <el-table-column label="费用名称" min-width="180" align="center">
                <template #default="{ row }">
                  <el-input
                    v-model="row.feeName"
                    maxlength="50"
                    show-word-limit
                    placeholder="请输入费用名称"
                  />
                </template>
              </el-table-column>

              <el-table-column label="费用金额" width="180" align="center">
                <template #default="{ row }">
                  <el-input-number
                    v-model="row.feeAmount"
                    :controls="false"
                    style="width: 120px"
                    placeholder="支持正负值"
                    @blur="handleNumberBlur"
                  />
                </template>
              </el-table-column>

              <el-table-column label="操作" width="110" align="center">
                <template #default="{ $index }">
                  <el-button
                    type="primary"
                    link
                    :disabled="formData.extraFees.length >= 10"
                    @click="addExtraFee"
                  >
                    增加
                  </el-button>
                  <el-button
                    v-if="formData.extraFees.length > 1"
                    type="danger"
                    link
                    @click="removeExtraFee($index)"
                  >
                    删除
                  </el-button>
                </template>
              </el-table-column>
            </el-table>
          </el-form-item>

          <el-form-item label="留案时间定义：" required>
            <div style="display: flex; align-items: center; gap: 10px">
              <el-form-item prop="stayCaseRule" style="margin-bottom: 0">
                <el-select
                  v-model="formData.stayCaseRule"
                  placeholder="请选择"
                  style="width: 200px"
                  @change="() => formRef.value?.validateField('stayCaseRule')"
                >
                  <el-option label="按系统退案时间自动定义" :value="1" />
                  <el-option label="自定义留案时间" :value="2" />
                </el-select>
              </el-form-item>

              <el-form-item prop="stayCaseOperator" style="margin-bottom: 0">
                <el-select
                  v-model="formData.stayCaseOperator"
                  placeholder="请选择"
                  style="width: 100px"
                  @change="
                    () => formRef.value?.validateField('stayCaseOperator')
                  "
                >
                  <el-option label=">" value=">" />
                  <el-option label="≥" value=">=" />
                </el-select>
              </el-form-item>

              <el-form-item prop="stayCaseDays" style="margin-bottom: 0">
                <el-input-number
                  v-model="formData.stayCaseDays"
                  :min="0"
                  :precision="0"
                  :controls="false"
                  style="width: 120px"
                  placeholder="请输入天数"
                  @blur="() => formRef.value?.validateField('stayCaseDays')"
                />
              </el-form-item>
              <span>天时，定义为留案</span>
            </div>
          </el-form-item>

          <el-form-item label="备注：">
            <el-input
              v-model="formData.remark"
              type="textarea"
              maxlength="500"
              show-word-limit
              :rows="4"
              placeholder="请输入备注信息"
            />
          </el-form-item>
        </el-form>
      </div>

      <!-- 第二步：设置安检取数范围 -->
      <div v-show="currentStep === 1" class="step-content">
        <el-form
          ref="step2FormRef"
          :model="formData"
          :rules="formRules"
          label-width="200px"
        >
          <!-- 案件取数时间 -->
          <el-form-item required prop="caseFetchDay">
            <div style="display: flex; align-items: center; gap: 10px">
              <span>取机构每月</span>
              <el-select
                v-model="formData.caseFetchDay"
                placeholder="请选择"
                style="width: 120px"
              >
                <el-option
                  v-for="item in dayOptions"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                />
              </el-select>
              <el-time-picker
                v-model="formData.caseFetchTime"
                format="HH:mm:ss"
                value-format="HH:mm:ss"
                placeholder="请选择时间"
                style="width: 120px"
              />
              时的案件，作为当月结算案件范围
            </div>
            <template #label>
              <div style="display: flex; align-items: center">
                <span>案件取数时间：</span>
                <el-tooltip
                  content="定义机构每月进入结算的案件范围，当选择当月的天数不存在时，将选择月份最后一天作为取数时间"
                  placement="top"
                >
                  <el-icon
                    size="14"
                    color="#909399"
                    style="
                      cursor: pointer;
                      margin-left: 4px;
                      vertical-align: middle;
                    "
                  >
                    <InfoFilled />
                  </el-icon>
                </el-tooltip>
              </div>
            </template>
          </el-form-item>

          <!-- 金额统计取值 -->
          <el-form-item required prop="amountStatType">
            <el-select
              v-model="formData.amountStatType"
              placeholder="请选择"
              style="width: 400px"
            >
              <el-option
                label="案件取数时的案件剩余本金作为统计基数"
                :value="1"
              />
              <el-option label="委案时的案件剩余本金作为统计基数" :value="2" />
            </el-select>
            <template #label>
              <div style="display: flex; align-items: center">
                <span>金额统计取值：</span>
                <el-tooltip
                  content="定义结算时的回收率计算时所使用的金额，影响回款率的分母的数据取值"
                  placement="top"
                >
                  <el-icon
                    size="14"
                    color="#909399"
                    style="
                      cursor: pointer;
                      margin-left: 4px;
                      vertical-align: middle;
                    "
                  >
                    <InfoFilled />
                  </el-icon>
                </el-tooltip>
              </div>
            </template>
          </el-form-item>

          <!-- 结算数据生成 -->
          <el-form-item required prop="settlementCycleType">
            <el-select
              v-model="formData.settlementCycleType"
              placeholder="请选择"
              style="width: 130px"
              @change="handleSettlementCycleChange"
            >
              <el-option label="每月生成" :value="1" />
              <el-option label="不生成" :value="2" />
            </el-select>
            <template #label>
              <div style="display: flex; align-items: center">
                <span>结算数据生成：</span>
                <el-tooltip content="定义结算数据生成时间" placement="top">
                  <el-icon
                    size="14"
                    color="#909399"
                    style="
                      cursor: pointer;
                      margin-left: 4px;
                      vertical-align: middle;
                    "
                  >
                    <InfoFilled />
                  </el-icon>
                </el-tooltip>
              </div>
            </template>
          </el-form-item>

          <!-- 每月生成设置 -->
          <template v-if="formData.settlementCycleType === 1">
            <el-form-item required prop="settlementDay">
              <div style="display: flex; align-items: center; gap: 10px">
                <span>每月</span>
                <el-select
                  v-model="formData.settlementDay"
                  placeholder="请选择"
                  style="width: 120px"
                  @change="
                    () => step2FormRef.value?.validateField('settlementDay')
                  "
                >
                  <el-option
                    v-for="item in dayOptions"
                    :key="item.value"
                    :label="item.label"
                    :value="item.value"
                  />
                </el-select>
                <el-time-picker
                  v-model="formData.settlementTime"
                  format="HH:mm:ss"
                  value-format="HH:mm:ss"
                  placeholder="请选择时间"
                  style="width: 120px"
                  @change="
                    () => step2FormRef.value?.validateField('settlementDay')
                  "
                />
                <span>，生成T-1月结算数据</span>
              </div>
            </el-form-item>
          </template>

          <!-- 备注 -->
          <el-form-item label="备注：">
            <el-input
              v-model="formData.remark"
              type="textarea"
              maxlength="500"
              show-word-limit
              :rows="4"
              placeholder="请输入备注信息"
            />
          </el-form-item>
        </el-form>
      </div>

      <div v-show="currentStep === 2" class="step-content">
        <el-empty description="步骤三开发中..." />
      </div>
    </div>

    <template #footer>
      <div class="drawer-footer">
        <el-button @click="drawerVisible = false">取消</el-button>
        <el-button v-if="currentStep > 0" @click="handlePrev">上一步</el-button>
        <el-button v-if="currentStep < 1" type="primary" @click="handleNext">
          下一步
        </el-button>
        <el-button v-if="currentStep === 1" type="primary" :loading="submitLoading" @click="handleSubmit">
          提交
        </el-button>
      </div>
    </template>
  </el-drawer>

  <!-- 新建类型对话框 -->
  <TypeDialog ref="typeDialogRef" @refresh="loadSolutionTypeList" />
</template>

<script setup>
import { ref, reactive, getCurrentInstance } from "vue";
import { InfoFilled } from "@element-plus/icons-vue";
import { configDetail, getSolutionTypeList, addOrUpdateConfig, teamSettlementConfigList } from "@/api/serviceFee/teamSettlementConfig";
import TypeDialog from "../dialog/TypeDialog.vue";

const { proxy } = getCurrentInstance();

// 定义事件
const emit = defineEmits(['refresh']);

const drawerVisible = ref(false);
const currentStep = ref(0);
const formRef = ref(null);
const step2FormRef = ref(null);
const typeDialogRef = ref(null); // 类型弹窗引用
const solutionList = ref([]);
const currentOrgs = ref([]); // 当前设置的机构
const orgIds = ref([]); // 从 orgs 中提取的 id 数组
const operationMode = ref("edit"); // 操作模式：add-新增, batch-批量, edit-编辑
const treeData = ref([]); // 机构树数据
const selectedTeamIds = ref([]); // 左侧树结构选择子节点的 id
const monthRange = ref([]); // 月份区间
const isPresetMode = ref(false); // 是否为预设方案模式
const currentConfigType = ref(null); // 当前配置类型
const solutionTypeList = ref([]); // 方案类型列表
const submitLoading = ref(false); // 提交loading状态
const originalDetailData = ref(null); // 保存接口返回的原始详情数据

// 表单数据
const formData = reactive({
  id: null, // 配置ID（编辑模式时使用）
  solutionId: null, // 预设方案ID
  rateType: 1, // 费率类型
  teamIds: [], // 新增时选择的机构ID数组
  configMonths: [], // 新增时选择的月份数组
  configName: "", // 预设方案名称
  solutionTypeId: null, // 方案类型ID
  configType: null, // 配置类型：1-预设方案，2-机构默认，3-月份设置
  rateRules: [
    {
      startValue: null,
      startOperator: "<",
      endOperator: "<",
      endValue: null,
      nonCaseRate: null,
      caseRate: null,
    },
  ], // 费率规则
  extraFees: [
    {
      feeType: null,
      feeName: "",
      feeAmount: null,
    },
  ], // 补充费用
  stayCaseRule: 2, // 留案时间规则
  stayCaseOperator: "<", // 留案时间操作符
  stayCaseDays: null, // 留案天数
  remark: "", // 备注
  // 第二步数据
  caseFetchDay: null, // 案件取数日期（1-31）
  caseFetchTime: "", // 案件取数时间
  amountStatType: null, // 金额统计取值类型
  settlementCycleType: 1, // 结算数据生成周期
  settlementDay: null, // 结算日
  settlementTime: "", // 结算时间
});

// 级联选择器配置
const cascaderProps = {
  value: "id",
  label: "label",
  children: "children",
  multiple: true,
  emitPath: false,
  checkStrictly: false,
};

// 生成1-31号的选项
const dayOptions = Array.from({ length: 31 }, (_, i) => ({
  label: `${i + 1}号`,
  value: i + 1,
}));

// 表单验证规则
const formRules = {
  teamIds: [
    {
      required: true,
      message: "请选择机构",
      trigger: "change",
      type: "array",
      min: 1,
    },
  ],
  configMonths: [
    {
      validator: (rule, value, callback) => {
        if (operationMode.value === "add" && (!value || value.length === 0)) {
          callback(new Error("请选择月份区间"));
        } else {
          callback();
        }
      },
      trigger: "blur",
    },
  ],
  configName: [
    { required: true, message: "请输入预设方案名称", trigger: "blur" },
    { max: 50, message: "预设方案名称不能超过50个字符", trigger: "blur" },
  ],
  solutionTypeId: [
    { required: true, message: "请选择方案类型", trigger: "change" },
  ],
  rateType: [
    { required: true, message: "请选择结算费率设置", trigger: "change" },
  ],
  stayCaseRule: [
    { required: true, message: "请选择留案时间规则", trigger: "change" },
  ],
  stayCaseOperator: [
    { required: true, message: "请选择操作符", trigger: "change" },
  ],
  stayCaseDays: [
    { required: true, message: "请输入留案天数", trigger: "blur" },
    {
      validator: (rule, value, callback) => {
        if (value === null || value === undefined || value === "") {
          callback(new Error("请输入留案天数"));
        } else if (value < 0) {
          callback(new Error("天数必须大于等于0"));
        } else {
          callback();
        }
      },
      trigger: "blur",
    },
  ],
  rateRules: [
    {
      validator: (rule, value, callback) => {
        if (!formData.rateRules || formData.rateRules.length === 0) {
          callback(new Error("请至少添加一条费率规则"));
          return;
        }

        for (let i = 0; i < formData.rateRules.length; i++) {
          const ruleItem = formData.rateRules[i];
          if (
            ruleItem.startValue === null ||
            ruleItem.startValue === undefined ||
            ruleItem.startValue === ""
          ) {
            callback(new Error(`第${i + 1}行：请完善区间起始值`));
            return;
          }
          if (
            ruleItem.endValue === null ||
            ruleItem.endValue === undefined ||
            ruleItem.endValue === ""
          ) {
            callback(new Error(`第${i + 1}行：请完善区间结束值`));
            return;
          }
          if (
            ruleItem.nonCaseRate === null ||
            ruleItem.nonCaseRate === undefined ||
            ruleItem.nonCaseRate === ""
          ) {
            callback(new Error(`第${i + 1}行：请完善非留案费率`));
            return;
          }
          if (
            ruleItem.caseRate === null ||
            ruleItem.caseRate === undefined ||
            ruleItem.caseRate === ""
          ) {
            callback(new Error(`第${i + 1}行：请完善留案费率`));
            return;
          }

          // 验证区间逻辑关系
          const startVal = Number(ruleItem.startValue);
          const endVal = Number(ruleItem.endValue);
          const startOp = ruleItem.startOperator;
          const endOp = ruleItem.endOperator;

          // 根据运算符组合验证区间是否合法
          let isValid = false;
          let errorMessage = "";

          if (startOp === "<" && endOp === "<") {
            // 区间：startValue < xxx < endValue
            // 需要满足：startValue < endValue
            isValid = startVal < endVal;
            errorMessage = `第${i + 1}行：区间起始值${startVal}必须小于结束值${endVal}`;
          } else if (startOp === "<" && endOp === "<=") {
            // 区间：startValue < xxx <= endValue
            // 需要满足：startValue < endValue（相等时有解）
            isValid = startVal < endVal;
            errorMessage = `第${i + 1}行：区间起始值${startVal}必须小于结束值${endVal}`;
          } else if (startOp === "<=" && endOp === "<") {
            // 区间：startValue <= xxx < endValue
            // 需要满足：startValue < endValue（如果相等，startValue <= xxx < startValue 无解）
            isValid = startVal < endVal;
            errorMessage = `第${i + 1}行：当起始运算符为≤且结束运算符为<时，区间起始值${startVal}必须小于结束值${endVal}`;
          } else if (startOp === "<=" && endOp === "<=") {
            // 区间：startValue <= xxx <= endValue
            // 需要满足：startValue <= endValue
            isValid = startVal <= endVal;
            errorMessage = `第${i + 1}行：区间起始值${startVal}不能大于结束值${endVal}`;
          }

          if (!isValid) {
            callback(new Error(errorMessage));
            return;
          }
        }

        callback();
      },
      trigger: ["blur", "change"],
    },
  ],
  // 第二步验证规则
  caseFetchDay: [
    { required: true, message: "请选择案件取数日期", trigger: "change" },
  ],
  caseFetchTime: [
    { required: true, message: "请选择案件取数时间", trigger: "change" },
  ],
  amountStatType: [
    { required: true, message: "请选择金额统计取值", trigger: "change" },
  ],
  settlementCycleType: [
    { required: true, message: "请选择结算数据生成方式", trigger: "change" },
  ],
  settlementDay: [
    {
      validator: (_rule, value, callback) => {
        if (formData.settlementCycleType === 1) {
          if (!value) {
            callback(new Error("请选择结算日"));
            return;
          }
          if (!formData.settlementTime) {
            callback(new Error("请选择结算时间"));
            return;
          }
          callback();
        } else {
          callback();
        }
      },
      trigger: ["blur"],
    },
  ],
};

// 打开抽屉
async function open(orgs, detailId = null, mode = "edit", treeDataFromParent = [], presetMode = false, configType = null, selectedTeamIdsFromParent = []) {
  currentOrgs.value = orgs || [];
  console.log("传入的 orgs:", JSON.parse(JSON.stringify(currentOrgs.value)));

  // 从 orgs 中提取 id 值
  orgIds.value = (orgs && orgs.length > 0) ? orgs.map(org => org.id).filter(id => id) : [];
  console.log("提取的 ids:", orgIds.value);
  console.log("每个 org 的 id 和 teamId:", orgs?.map(org => ({ id: org.id, teamId: org.teamId })));

  operationMode.value = mode;
  treeData.value = treeDataFromParent; // 完整的树数据，用于级联选择器显示
  selectedTeamIds.value = selectedTeamIdsFromParent || []; // 左侧树结构选择子节点的 id
  console.log("选中的 teamIds:", selectedTeamIds.value);
  isPresetMode.value = presetMode;
  currentConfigType.value = configType;
  resetForm();

  // 设置配置类型
  if (configType) {
    formData.configType = configType;
  }

  // 根据 mode 设置初始 teamIds（如果接口返回的为空，则使用此值）
  if (mode === 'add') {
    // 新增模式：使用左侧树选中的 id
    if (selectedTeamIds.value && selectedTeamIds.value.length > 0) {
      formData.teamIds = selectedTeamIds.value;
    }
  } else if (mode === 'batch') {
    // 批量模式：从 orgs（列表数据）中提取 teamId
    if (orgs && orgs.length > 0) {
      formData.teamIds = orgs.map(org => org.teamId);
    }
  } else if (mode === 'edit' && orgs && orgs.length > 0) {
    // 编辑模式：保存 orgs 中的 teamId，用于后续处理
    const org = orgs[0];
    if (org.teamId && (!formData.teamIds || formData.teamIds.length === 0)) {
      formData.teamIds = [org.teamId];
    }
  }

  loadSolutionList();

  // 如果是预设模式，加载方案类型列表
  if (presetMode) {
    await loadSolutionTypeList();
  }

  // 如果有详情ID，先加载数据再打开弹窗
  if (detailId) {
    proxy.$modal.loading("加载详情数据中...");
    try {
      await loadDetailData(detailId);
      proxy.$modal.closeLoading();
      drawerVisible.value = true;
    } catch (error) {
      proxy.$modal.closeLoading();
      proxy.$modal.msgError("加载详情数据失败");
    }
  } else {
    // 没有详情ID，直接打开弹窗
    drawerVisible.value = true;
  }
}

// 加载方案类型列表
async function loadSolutionTypeList() {
  try {
    const res = await getSolutionTypeList({});
    if (res.code === 200) {
      solutionTypeList.value = res.data || [];
    }
  } catch (error) {
    console.error("加载方案类型列表失败:", error);
  }
}

// 月份区间变化处理
function handleMonthRangeChange(value) {
  if (value && value.length === 2) {
    const [start, end] = value;
    formData.configMonths = generateMonthArray(start, end);
  } else {
    formData.configMonths = [];
  }
}

// 生成月份数组
function generateMonthArray(startMonth, endMonth) {
  if (!startMonth || !endMonth) return [];

  const months = [];
  let current = new Date(startMonth + "-01");
  const end = new Date(endMonth + "-01");

  while (current <= end) {
    const year = current.getFullYear();
    const month = String(current.getMonth() + 1).padStart(2, "0");
    months.push(`${year}-${month}-01`);
    current.setMonth(current.getMonth() + 1);
  }

  return months;
}

// 格式化机构显示名称（批量设置时使用）
function formatOrgDisplayName(org) {
  if (!org) return "";
  // 从 org 中提取月份和机构名称
  const month = org.configMonth ? org.configMonth.substring(0, 7) : "";
  const name = org.teamName || org.name || "";
  return month && name ? `${month}-${name}` : name;
}

// 加载预设方案列表
async function loadSolutionList() {
  try {
    const res = await teamSettlementConfigList({
      pageNum: 1,
      pageSize: 99999,
      configType: 1, // 预设方案
    });
    if (res.code === 200) {
      solutionList.value = res.rows || [];
    }
  } catch (error) {
    console.error("加载预设方案失败:", error);
  }
}

// 加载详情数据
async function loadDetailData(id) {
  try {
    const res = await configDetail(id);
    if (res.code === 200 && res.data) {
      // 保存接口返回的原始详情数据（用于提交时包含所有字段）
      originalDetailData.value = JSON.parse(JSON.stringify(res.data));

      // 保存当前的 teamIds 和 configMonths（避免被接口返回的空数据覆盖）
      const currentTeamIds = formData.teamIds;
      const currentConfigMonths = formData.configMonths;

      // 将详情数据赋值到表单，包括id字段
      Object.assign(formData, res.data);

      // 明确设置id字段（用于编辑模式）
      formData.id = id;

      // 预设方案模式：确保 configName 和 solutionTypeId 正确赋值
      if (isPresetMode.value) {
        // 如果接口返回的数据没有，从列表数据中获取
        formData.configName = res.data.configName || (currentOrgs.value[0]?.configName || "");
        formData.solutionTypeId = res.data.solutionTypeId || (currentOrgs.value[0]?.solutionTypeId || null);
      }

      // 编辑模式：对于通用配置和按月配置，确保 teamIds 正确赋值
      if (operationMode.value === 'edit' && currentOrgs.value.length > 0) {
        const org = currentOrgs.value[0];

        // 通用配置(configType=2)或按月配置(configType=3)：需要 teamIds
        if (formData.configType === 2 || formData.configType === 3) {
          // 如果接口返回的数据没有 teamIds 或者为空数组，使用保存的值或从当前机构中提取
          if (!formData.teamIds || formData.teamIds.length === 0) {
            formData.teamIds = currentTeamIds && currentTeamIds.length > 0
              ? currentTeamIds
              : [org.teamId];
          }
        }

        // 按月配置：确保 configMonths 正确赋值
        if (formData.configType === 3) {
          // 如果接口返回的数据没有 configMonths 或者为空数组，使用保存的值或从当前机构中提取
          if (!formData.configMonths || formData.configMonths.length === 0) {
            formData.configMonths = currentConfigMonths && currentConfigMonths.length > 0
              ? currentConfigMonths
              : (org.configMonth ? [org.configMonth] : []);
          }
        }
      }

      // 检查并处理 rateRules
      if (!Array.isArray(formData.rateRules) || formData.rateRules.length === 0) {
        formData.rateRules = [
          {
            startValue: null,
            startOperator: "<",
            endOperator: "<",
            endValue: null,
            nonCaseRate: null,
            caseRate: null,
          },
        ];
      }

      // 检查并处理 extraFees
      if (!Array.isArray(formData.extraFees) || formData.extraFees.length === 0) {
        formData.extraFees = [
          {
            feeType: null,
            feeName: "",
            feeAmount: null,
          },
        ];
      }
    }
  } catch (error) {
    console.error("加载详情数据失败:", error);
    throw error; // 抛出错误，让外层catch处理
  }
}

// 预设方案改变
async function handleSolutionChange(val) {
  if (!val) {
    // 清空表单，保留id值和关键字段
    const currentId = formData.id;
    const currentConfigType = formData.configType;
    const currentTeamIds = formData.teamIds;
    const currentConfigMonths = formData.configMonths;

    resetFormData();

    // 恢复关键字段（确保 teamIds 不会丢失）
    formData.id = currentId;
    formData.configType = currentConfigType;
    if (currentTeamIds && currentTeamIds.length > 0) {
      formData.teamIds = currentTeamIds;
    }
    if (currentConfigMonths && currentConfigMonths.length > 0) {
      formData.configMonths = currentConfigMonths;
    }
  } else {
    // 调用接口获取预设方案详情数据
    try {
      const res = await configDetail(val);
      console.log("预设方案详情数据:", res);
      if (res.code === 200 && res.data) {
        // 保存当前重要的字段值（不被接口数据覆盖）
        const currentId = formData.id;
        const currentConfigType = formData.configType;
        const currentTeamIds = formData.teamIds;
        const currentConfigMonths = formData.configMonths;

        // 只赋值预设方案相关的字段（费率规则和补充费用）
        formData.rateType = res.data.rateType || 1;
        formData.rateRules = res.data.rateRules || [];
        formData.extraFees = res.data.extraFees || [];
        formData.stayCaseRule = res.data.stayCaseRule || 2;
        formData.stayCaseOperator = res.data.stayCaseOperator || ">=";
        formData.stayCaseDays = res.data.stayCaseDays || null;
        formData.remark = res.data.remark || "";

        // 第二步数据
        formData.caseFetchDay = res.data.caseFetchDay || null;
        formData.caseFetchTime = res.data.caseFetchTime || "";
        formData.amountStatType = res.data.amountStatType || null;
        formData.settlementCycleType = res.data.settlementCycleType || 1;
        formData.settlementDay = res.data.settlementDay || null;
        formData.settlementTime = res.data.settlementTime || "";

        // 恢复重要的字段值（确保 teamIds 不会丢失）
        formData.id = currentId;
        formData.configType = currentConfigType;
        if (currentTeamIds && currentTeamIds.length > 0) {
          formData.teamIds = currentTeamIds;
        }
        if (currentConfigMonths && currentConfigMonths.length > 0) {
          formData.configMonths = currentConfigMonths;
        }
        formData.solutionId = val;

        // 检查并处理 rateRules
        if (!Array.isArray(formData.rateRules) || formData.rateRules.length === 0) {
          formData.rateRules = [
            {
              startValue: null,
              startOperator: "<",
              endOperator: "<",
              endValue: null,
              nonCaseRate: null,
              caseRate: null,
            },
          ];
        }

        // 检查并处理 extraFees
        if (!Array.isArray(formData.extraFees) || formData.extraFees.length === 0) {
          formData.extraFees = [
            {
              feeType: null,
              feeName: "",
              feeAmount: null,
            },
          ];
        }
      }
    } catch (error) {
      console.error("加载预设方案数据失败:", error);
      proxy.$modal.msgError("加载预设方案数据失败");
    }
  }
}

// 费率类型改变
function handleRateTypeChange() {
  // 清空费率规则
  formData.rateRules = [];
  addRateRule();
  // 触发验证
  formRef.value?.validateField("rateRules");
}

// 处理数字输入框失焦
function handleNumberBlur(event) {
  const input = event.target;
  const value = input.value;

  // 检查小数位数，如果超过4位则截断
  if (value && value.includes('.')) {
    const decimalPart = value.split('.')[1];
    if (decimalPart && decimalPart.length > 4) {
      const truncatedValue = parseFloat(value).toFixed(4);
      input.value = truncatedValue;
      // 触发 input 事件以更新 v-model
      input.dispatchEvent(new Event('input', { bubbles: true }));
    }
  }

  // 触发表单验证
  formRef.value?.validateField("rateRules");
}

// 验证费率规则（运算符或数值变化时调用）
function validateRateRules() {
  formRef.value?.validateField("rateRules");
}

// 增加费率规则行
function addRateRule() {
  if (formData.rateRules.length >= 10) {
    proxy.$modal.msgWarning("费率规则最多只能添加10条");
    return;
  }
  formData.rateRules.push({
    startValue: null,
    startOperator: "<",
    endOperator: "<",
    endValue: null,
    nonCaseRate: null,
    caseRate: null,
  });
}

// 删除费率规则行
function removeRateRule(index) {
  formData.rateRules.splice(index, 1);
}

// 增加补充费用行
function addExtraFee() {
  if (formData.extraFees.length >= 10) {
    proxy.$modal.msgWarning("补充费用最多只能添加10条");
    return;
  }
  formData.extraFees.push({
    feeType: null,
    feeName: "",
    feeAmount: null,
  });
}

// 删除补充费用行
function removeExtraFee(index) {
  formData.extraFees.splice(index, 1);
}

// 重置表单数据
function resetFormData() {
  // 保存当前的id值（编辑模式时需要保留）
  const currentId = formData.id;

  Object.assign(formData, {
    id: currentId, // 保留id值
    solutionId: null,
    rateType: 1,
    teamIds: [],
    configMonths: [],
    configName: "",
    solutionTypeId: null,
    configType: currentConfigType.value,
    rateRules: [
      {
        startValue: null,
        startOperator: "<",
        endOperator: "<",
        endValue: null,
        nonCaseRate: null,
        caseRate: null,
      },
    ],
    extraFees: [
      {
        feeType: null,
        feeName: "",
        feeAmount: null,
      },
    ],
    stayCaseRule: 2,
    stayCaseOperator: ">=",
    stayCaseDays: null,
    remark: "",
    // 第二步数据
    caseFetchDay: null,
    caseFetchTime: "",
    amountStatType: null,
    settlementCycleType: 1,
    settlementDay: null,
    settlementTime: "",
  });
  // 重置月份区间选择
  monthRange.value = [];
  // 清空原始详情数据
  originalDetailData.value = null;
  // 重置当前步骤
  currentStep.value = 0;
}

// 重置表单
function resetForm() {
  resetFormData();
  // currentStep.value = 0;
  formRef.value?.clearValidate();
  step2FormRef.value?.clearValidate();
}

// 关闭抽屉
function handleClose() {
  // 重置表单所有值
  resetForm();
  // 清空当前机构
  currentOrgs.value = [];
  // 清空选中的 teamIds
  selectedTeamIds.value = [];
  // 清空原始详情数据
  originalDetailData.value = null;
  submitLoading.value = false;
  // 关闭抽屉
  drawerVisible.value = false;
}

// 上一步
function handlePrev() {
  if (currentStep.value > 0) {
    currentStep.value--;
  }
}

// 下一步
function handleNext() {
  if (currentStep.value === 0) {
    // 验证第一步必填项
    formRef.value.validate((valid) => {
      if (valid) {
        currentStep.value++;
      } else {
        proxy.$modal.msgWarning("请完善必填项");
      }
    });
  } else if (currentStep.value === 1) {
    // 验证第二步必填项
    step2FormRef.value.validate((valid) => {
      if (valid) {
        currentStep.value++;
      } else {
        proxy.$modal.msgWarning("请完善必填项");
      }
    });
  }
}

// 结算周期变更
function handleSettlementCycleChange(val) {
  if (val === 2) {
    // 选择"不生成"时，清空相关字段
    formData.settlementDay = null;
    formData.settlementTime = "";
  }
}

// 提交
async function handleSubmit() {
  submitLoading.value = true;
  try {
    // 验证第二步
    await step2FormRef.value.validate();

    // 构建提交数据
    let submitData = {};
    if (operationMode.value === 'batch') {
      // 批量模式：一次性提交所有选中的机构
      submitData = buildConfigData();
      // console.log("新增提交数据:", JSON.parse(JSON.stringify(submitData)));
      // return
      await addOrUpdateConfig(submitData);
      proxy.$modal.msgSuccess(`批量设置成功，共${currentOrgs.value.length}条`);
    } else if (operationMode.value === 'edit') {
      // 编辑模式：使用buildConfigData构建数据
      submitData = buildConfigData();
      // console.log("新增提交数据:", JSON.parse(JSON.stringify(submitData)));
      // return
      await addOrUpdateConfig(submitData);
      proxy.$modal.msgSuccess("修改成功");
    } else if (operationMode.value === 'add') {
      // 新增模式
      submitData = buildConfigData();
      // console.log("新增提交数据:", JSON.parse(JSON.stringify(submitData)));
      // return
      await addOrUpdateConfig(submitData);
      proxy.$modal.msgSuccess("新增成功");
    }

    // 关闭抽屉并通知父组件刷新
    handleClose();
    emit('refresh');
  } catch (error) {
    console.error("提交失败:", error);
  } finally {
    submitLoading.value = false;
  }
}

// 构建配置数据
function buildConfigData() {
  // 如果有原始详情数据，使用其作为基础（确保包含所有接口返回的字段）
  let data = originalDetailData.value ? JSON.parse(JSON.stringify(originalDetailData.value)) : {};

  // 更新用户可能修改的字段
  Object.assign(data, {
    configType: formData.configType,
    rateType: formData.rateType,
    rateRules: formData.rateRules,
    // 过滤掉填写不完整的补充费用行（feeType、feeName、feeAmount 都有值才提交）
    extraFees: formData.extraFees.filter(item =>
      item.feeType !== null &&
      item.feeType !== undefined &&
      item.feeName &&
      item.feeName.trim() !== '' &&
      item.feeAmount !== null &&
      item.feeAmount !== undefined
    ),
    stayCaseRule: formData.stayCaseRule,
    stayCaseOperator: formData.stayCaseOperator,
    stayCaseDays: formData.stayCaseDays,
    remark: formData.remark,
    // 第二步数据
    caseFetchDay: formData.caseFetchDay,
    caseFetchTime: formData.caseFetchTime,
    amountStatType: formData.amountStatType,
    settlementCycleType: formData.settlementCycleType,
    settlementDay: formData.settlementDay,
    settlementTime: formData.settlementTime,
  });

  // 预设方案模式
  if (formData.configType === 1) {
    data.configName = formData.configName;
    data.solutionTypeId = formData.solutionTypeId;
    // 预设方案编辑时需要 ids
    const hasIdItems = currentOrgs.value.filter(item => item.id);
    if (hasIdItems.length > 0) {
      data.ids = hasIdItems.map(item => item.id);
    }
  }

  // 通用配置和按月配置：根据列表数据是否有 id 判断编辑/新增
  if (formData.configType === 2 || formData.configType === 3) {
    if (operationMode.value === 'add') {
      // 新增模式：使用表单中用户选择的机构
      data.teamIds = formData.teamIds;
    } else {
      // 编辑/批量模式：根据列表数据是否有 id 判断
      const hasIdItems = currentOrgs.value.filter(item => item.id);
      const noIdItems = currentOrgs.value.filter(item => !item.id && item.teamId);

      if (hasIdItems.length > 0) {
        data.ids = hasIdItems.map(item => item.id);
      }
      if (noIdItems.length > 0) {
        data.teamIds = noIdItems.map(item => item.teamId);
      }
    }
  }

  // 按月配置需要 configMonths
  if (formData.configType === 3) {
    if (operationMode.value === 'add') {
      // 新增模式：使用表单选择的月份
      data.configMonths = formData.configMonths;
    } else {
      // 编辑/批量模式：从选中列表中提取所有 configMonth 值
      const configMonthsFromList = currentOrgs.value
        .map(item => item.configMonth)
        .filter(month => month);
      data.configMonths = configMonthsFromList.length > 0 ? configMonthsFromList : (formData.configMonths || []);
    }
  }

  // 如果选择了预设方案
  if (formData.solutionId) {
    data.solutionId = formData.solutionId;
  }

  return data;
}

// 暴露方法给父组件
defineExpose({
  open,
});
</script>

<style lang="scss" scoped>
.drawer-content {
  padding: 0 20px;

  .steps {
    margin-bottom: 20px;
  }

  .step-content {
    padding: 20px 0;
  }

  :deep(.el-table) {
    margin-bottom: 16px;

    .el-input-number,
    .el-select,
    .el-input {
      width: 100%;
    }
  }

  :deep(.el-form-item__label) {
    font-weight: 500;
  }
}

.drawer-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  padding: 10px 20px;
  border-top: 1px solid #e4e7ed;
}
</style>

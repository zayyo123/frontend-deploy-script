<!-- 编辑分配结构抽屉：以回款金额为基数，配置费用/收益/本金三类别的资方分配规则 -->
<template>
  <!-- 主抽屉：展示并编辑当前资产包的分配结构 -->
  <el-drawer
    v-model="drawerVisible"
    title="编辑分配结构（回款金额为基数）"
    size="960px"
    destroy-on-close
  >
    <div class="edit-allocate-drawer">
      <!-- 顶部工具栏：新增分配类别 -->
      <div class="drawer-toolbar">
        <el-button type="primary" @click="openCategoryDialog"
          >新增类别</el-button
        >
      </div>

      <!-- 类别列表：每个类别卡片内包含多行资方分配配置 -->
      <div v-if="form.categories.length" class="category-list">
        <div
          v-for="(category, categoryIndex) in form.categories"
          :key="category.uid"
          class="category-card"
        >
          <!-- 类别序号（左侧大号数字） -->
          <div class="category-order">{{ categoryIndex + 1 }}</div>
          <div class="category-content">
            <!-- 类别标题行：名称、类型、删除按钮 -->
            <div class="category-header">
              <div class="category-title">
                {{ category.categoryName }}
                <span class="category-type"
                  >（{{ getCategoryTypeLabel(category.categoryType) }}）</span
                >
              </div>
              <el-button type="danger" @click="removeCategory(categoryIndex)">
                删除
              </el-button>
            </div>

            <!-- 资方分配行列表：同一类别下可配置多个资方 -->
            <div class="allocation-rows">
              <div
                v-for="(item, itemIndex) in category.investors"
                :key="item.uid"
                class="allocation-row"
              >
                <!-- 资方名称下拉（必选） -->
                <div class="field-item investor-field">
                  <div class="field-label required">资方名称</div>
                  <el-select
                    v-model="item.investorName"
                    placeholder="请选择资方名称"
                    clearable
                    filterable
                    class="full-width"
                    @change="handleInvestorChange(categoryIndex, itemIndex, $event)"
                  >
                    <el-option
                      v-for="option in investorOptions"
                      :key="option.nickName"
                      :label="option.nickName"
                      :value="option.nickName"
                    />
                  </el-select>
                </div>

                <!-- 本金类别保持旧交互：只录入投资金额，不展示费用分配属性。 -->
                <div
                  v-if="isPrincipalCategory(category.categoryType)"
                  class="field-item amount-field"
                >
                  <div class="field-label required">投资金额</div>
                  <el-input-number
                    v-model="item.investmentPrincipalAmount"
                    :min="0"
                    :precision="2"
                    :controls="false"
                    class="full-width"
                  />
                  <span class="amount-suffix">万元</span>
                </div>

                <!-- 费用类别使用新的分配属性配置；收益和本金类别不展示这些新增项。 -->
                <div
                  v-if="isExpenseCategory(category.categoryType)"
                  class="field-item allocation-attribute-field"
                >
                  <div class="field-label required">配置分配属性</div>
                  <el-select
                    v-model="item.allocationAttribute"
                    placeholder="请选择配置分配属性"
                    clearable
                    class="full-width"
                    @change="handleAllocationAttributeChange(categoryIndex, itemIndex)"
                  >
                    <el-option
                      v-for="option in allocationAttributeOptions"
                      :key="option.value"
                      :label="option.label"
                      :value="option.value"
                    />
                  </el-select>
                </div>

                <!-- 费用类别 + 按金额分配：展示分配金额（元） -->
                <div
                  v-if="
                    isExpenseCategory(category.categoryType) &&
                    isAmountAllocationAttribute(item.allocationAttribute)
                  "
                  class="field-item amount-field"
                >
                  <div class="field-label required">分配金额</div>
                  <el-input-number
                    v-model="item.allocationAmount"
                    :min="0"
                    :precision="2"
                    :controls="false"
                    class="full-width"
                  />
                  <span class="amount-suffix">元</span>
                </div>

                <!-- 费用类别 + 按比例分配：展示分配比例（%） -->
                <div
                  v-if="
                    isExpenseCategory(category.categoryType) &&
                    isRatioAllocationAttribute(item.allocationAttribute)
                  "
                  class="field-item ratio-field"
                >
                  <div class="field-label required">分配比例</div>
                  <el-input-number
                    v-model="item.ratio"
                    :min="0"
                    :max="100"
                    :precision="2"
                    controls-position="right"
                    class="full-width"
                  />
                  <span class="ratio-suffix">%</span>
                </div>

                <!-- 费用类别 + 单月分配：选择具体分配月份（已占用月份置灰） -->
                <div
                  v-if="
                    isExpenseCategory(category.categoryType) &&
                    isSingleMonthAllocationAttribute(item.allocationAttribute)
                  "
                  class="field-item allocation-month-field"
                >
                  <div class="field-label required">分配月份</div>
                  <el-date-picker
                    v-model="item.allocationMonth"
                    type="month"
                    placeholder="请选择分配月份"
                    format="YYYY-MM"
                    value-format="YYYY-MM"
                    :disabled-date="(date) => isAllocationMonthDisabled(item, date)"
                    class="full-width"
                  />
                </div>

                <!-- 行操作：首行显示「新增资方」，其余行显示「删除」 -->
                <div class="row-action">
                  <el-button
                    v-if="itemIndex === 0"
                    type="primary"
                    @click="addInvestor(categoryIndex)"
                  >
                    新增资方
                  </el-button>
                  <el-button
                    v-else
                    type="danger"
                    @click="removeInvestor(categoryIndex, itemIndex)"
                  >
                    删除
                  </el-button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 无类别数据时的空状态 -->
      <el-empty v-else description="暂无分配类别数据" />
    </div>

    <!-- 抽屉底部：取消 / 保存 -->
    <template #footer>
      <div class="drawer-footer">
        <el-button @click="handleClose">取消</el-button>
        <el-button type="primary" :loading="saving" @click="handleSave">
          保存
        </el-button>
      </div>
    </template>
  </el-drawer>

  <!-- 新增分配类别弹窗：填写类别名称与类型（费用/收益/本金） -->
  <el-dialog
    v-model="categoryDialogVisible"
    title="新增分配类别"
    width="520px"
    destroy-on-close
  >
    <el-form
      ref="categoryFormRef"
      :model="categoryForm"
      :rules="categoryRules"
      label-width="96px"
    >
      <el-form-item label="类别名称" prop="categoryName">
        <el-input
          v-model="categoryForm.categoryName"
          placeholder="请输入类别名称"
        />
      </el-form-item>
      <el-form-item label="分配类别" prop="categoryType">
        <el-select
          v-model="categoryForm.categoryType"
          placeholder="请选择分配类别"
          class="full-width"
        >
          <el-option
            v-for="option in categoryTypeOptions"
            :key="option.value"
            :label="option.label"
            :value="option.value"
          />
        </el-select>
      </el-form-item>
    </el-form>

    <template #footer>
      <div class="dialog-footer">
        <el-button @click="closeCategoryDialog">取消</el-button>
        <el-button type="primary" @click="confirmAddCategory">保存</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup name="EditAllocateDrawer">
/**
 * 编辑分配结构抽屉组件
 * 功能：按资产包批次号加载/编辑分配结构，支持费用、收益、本金三类别的资方配置
 * 对外暴露 openDrawer(batchNum) 方法，保存成功后触发 success 事件
 */
import { selectAllInfo } from "@/api/investorMgmt/investorMgmtIndex";
import {
  allocatedMonths, // 查询资方在某分配属性下已占用的月份
  editPkgStructureDetail, // 查询分配结构明细（编辑回显）
  savePkgStructureDetail, // 保存分配结构
} from "@/api/investorMgmt/packageStructure.js";

// 对外抛出“保存成功”事件，供父页面刷新列表使用。
const emit = defineEmits(["success"]);
const { proxy } = getCurrentInstance();
// 当前编辑的资产包批次号，保存时需要回传后端。
const batchNumData = ref("");

// 抽屉、类别弹窗以及保存按钮 loading 状态。
const drawerVisible = ref(false);
const categoryDialogVisible = ref(false);
const saving = ref(false);
const categoryFormRef = ref();

// 分配类别枚举：1-费用，2-收益，3-本金
const categoryTypeOptions = [
  { label: "费用", value: 1 },
  { label: "收益", value: 2 },
  { label: "本金", value: 3 },
];

// 费用类别的分配属性下拉选项（提交给后端使用 value 枚举值）
const allocationAttributeOptions = [
  { label: "按比例单月分配", value: "ratio_single" },
  { label: "按比例每月分配", value: "ratio_monthly" },
  { label: "按金额单月分配", value: "amount_single" },
  { label: "按金额每月分配", value: "amount_monthly" },
];

// 接口可能返回中文分配属性，映射为前端统一使用的枚举值
const allocationAttributeValueMap = {
  按比例单月分配: "ratio_single",
  按比例每月分配: "ratio_monthly",
  按金额单月分配: "amount_single",
  按金额每月分配: "amount_monthly",
};

// 将可编辑数字字段统一转成数字或 undefined，避免空字符串参与计算和提交。
function normalizeNumberValue(value) {
  if (value === null || value === undefined || value === "") {
    return undefined;
  }

  const numberValue = Number(value);
  return Number.isNaN(numberValue) ? undefined : numberValue;
}

// 兼容接口返回类别值（中文/数字）并统一转为数字类型，便于前端判断。
function normalizeCategoryTypeValue(categoryType) {
  if (categoryType === null || categoryType === undefined || categoryType === "") {
    return "";
  }

  const matchedOption = categoryTypeOptions.find(
    (option) => option.value === Number(categoryType) || option.label === categoryType,
  );

  return matchedOption ? matchedOption.value : categoryType;
}
 
// 根据类别值（数字或中文）获取展示用的中文标签
function getCategoryTypeLabel(categoryType) {
  const matchedOption = categoryTypeOptions.find(
    (option) => option.value === Number(categoryType) || option.label === categoryType,
  );

  return matchedOption ? matchedOption.label : categoryType;
}

// 判断是否为费用类别（需配置分配属性、比例/金额/月份等字段）
function isExpenseCategory(categoryType) {
  return normalizeCategoryTypeValue(categoryType) === 1;
}

// 本金类别继续沿用旧交互：录入投资金额并提交 investmentPrincipalAmount。
function isPrincipalCategory(categoryType) {
  return normalizeCategoryTypeValue(categoryType) === 3;
}

// 将分配属性（中文或枚举值）统一规范为前端枚举值
function normalizeAllocationAttributeValue(allocationAttribute) {
  if (
    allocationAttribute === null ||
    allocationAttribute === undefined ||
    allocationAttribute === ""
  ) {
    return "";
  }

  return allocationAttributeValueMap[allocationAttribute] ?? allocationAttribute;
}

// 分配属性提交给后端使用枚举值，错误提示里仍需要展示中文说明。
function getAllocationAttributeLabel(allocationAttribute) {
  const normalizedValue = normalizeAllocationAttributeValue(allocationAttribute);
  const matchedOption = allocationAttributeOptions.find(
    (option) => option.value === normalizedValue || option.label === allocationAttribute,
  );

  return matchedOption ? matchedOption.label : allocationAttribute;
}

// 是否为按比例分配（单月或每月）
function isRatioAllocationAttribute(allocationAttribute) {
  const normalizedValue = normalizeAllocationAttributeValue(allocationAttribute);
  return normalizedValue === "ratio_single" || normalizedValue === "ratio_monthly";
}

// 是否为按金额分配（单月或每月）
function isAmountAllocationAttribute(allocationAttribute) {
  const normalizedValue = normalizeAllocationAttributeValue(allocationAttribute);
  return normalizedValue === "amount_single" || normalizedValue === "amount_monthly";
}

// 是否为单月分配（需选择具体分配月份）
function isSingleMonthAllocationAttribute(allocationAttribute) {
  const normalizedValue = normalizeAllocationAttributeValue(allocationAttribute);
  return normalizedValue === "ratio_single" || normalizedValue === "amount_single";
}

// 资方下拉选项（接口返回后仅保留启用状态）。
const investorOptions = ref([]);

// 已分配月份缓存：key 为 资方名称 + 分配属性，value 为接口返回的 yyyy-MM 列表。
const allocatedMonthMap = ref({});
// 当前抽屉编辑过程中，被用户删除的费用单月分配月份。
// 这些月份即使仍出现在后端返回的已分配月份里，也要按用户本次最新操作放开选择。
const releasedAllocatedMonthMap = ref({});

// 页面主表单：一个 categories 下有多个类别，每个类别下有多个资方行。
const form = ref({
  categories: [],
});

// “新增类别”弹窗表单。
const categoryForm = ref({
  categoryName: "",
  categoryType: "",
});

// “新增类别”弹窗校验规则。
const categoryRules = {
  categoryName: [
    {
      required: true,
      message: "请选择或填写对应内容",
      trigger: ["blur", "change"],
    },
  ],
  categoryType: [
    {
      required: true,
      message: "请选择或填写对应内容",
      trigger: ["blur", "change"],
    },
  ],
};

// 统一构造资方行数据：兼容编辑回显字段，同时将数值字段做空值兜底。
function createInvestorItem(data = {}) {
  return {
    uid: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
    id: data.id ?? "",
    funderId: data.funderId ?? "",
    investorName: data.investorName ?? data.funderName ?? "",
    allocationAttribute: normalizeAllocationAttributeValue(
      data.allocationAttribute ??
        data.configAllocationAttribute ??
        data.allocationProperty ??
        "",
    ),
    ratio:
      data.ratio === null || data.ratio === undefined || data.ratio === ""
        ? data.allocationRatio === null ||
          data.allocationRatio === undefined ||
          data.allocationRatio === ""
          ? undefined
          : Number(data.allocationRatio)
        : Number(data.ratio),
    investmentPrincipalAmount: normalizeNumberValue(
      data.investmentPrincipalAmount ?? data.investmentAmount,
    ),
    allocationAmount: normalizeNumberValue(data.allocationAmount ?? data.distributionAmount),
    allocationMonth:
      data.allocationMonth ??
      data.distributionMonth ??
      data.allocateMonth ??
      "",
  };
}

// 统一构造类别数据；若该类别还没有资方，默认放一行空资方用于录入。
function createCategoryItem(data = {}) {
  const investors =
    Array.isArray(data.investors) && data.investors.length
      ? data.investors.map((item) => createInvestorItem(item))
      : [createInvestorItem()];

  return {
    uid: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
    categoryName: data.categoryName ?? "",
    categoryType: normalizeCategoryTypeValue(data.categoryType),
    investors,
  };
}

// 将接口明细按“类别”聚合成页面所需结构：一个类别下包含多个资方。
function mapDetailListToCategories(details = []) {
  if (!Array.isArray(details) || !details.length) {
    return [];
  }

  const categoryMap = new Map();

  details.forEach((item) => {
    // categoryId + 名称 + 类型 共同作为分组键，避免同名类别串组。
    const categoryId = item.categoryId ?? "";
    const categoryName = item.categoryName ?? "";
    const categoryType = normalizeCategoryTypeValue(item.categoryType);
    const categoryKey = `${categoryId}-${categoryName}-${categoryType}`;

    if (!categoryMap.has(categoryKey)) {
      categoryMap.set(categoryKey, {
        categoryId,
        categoryName,
        categoryType,
        investors: [],
      });
    }

    categoryMap.get(categoryKey).investors.push(item);
  });

  return Array.from(categoryMap.values()).map((item) =>
    createCategoryItem(item),
  );
}

// 打开抽屉：并行请求资方下拉与历史分配明细，完成后回填页面数据。
function openDrawer(batchNum) {
  batchNumData.value = batchNum;
  allocatedMonthMap.value = {};
  releasedAllocatedMonthMap.value = {};
  // 获取资方下拉，仅保留启用状态资方。
  selectAllInfo({ assetBatchNames: batchNum }).then((res) => {
    investorOptions.value = (res.rows || []).filter(
      (item) => String(item.status) === "0",
    );
  });

  editPkgStructureDetail({ batchNum }).then((res) => {
    const detailList = Array.isArray(res.data?.details) ? res.data.details : [];

    form.value = {
      categories: mapDetailListToCategories(detailList),
    };

    refreshAllAllocatedMonths();
    drawerVisible.value = true;
  });
}

// 关闭抽屉时重置展示状态，避免下次打开沿用“保存中”状态。
function handleClose() {
  drawerVisible.value = false;
  categoryDialogVisible.value = false;
  saving.value = false;
  releasedAllocatedMonthMap.value = {};
}

// 打开“新增类别”弹窗，并清空上次输入及校验提示。
function openCategoryDialog() {
  categoryForm.value = {
    categoryName: "",
    categoryType: "",
  };
  categoryDialogVisible.value = true;
  nextTick(() => categoryFormRef.value?.clearValidate?.());
}

// 关闭「新增类别」弹窗
function closeCategoryDialog() {
  categoryDialogVisible.value = false;
}

// 新增类别前先校验弹窗必填项，通过后插入到 categories 末尾。
function confirmAddCategory() {
  categoryFormRef.value?.validate((valid) => {
    if (!valid) {
      proxy?.$modal?.msgWarning?.("请选择或填写对应内容");
      return;
    }

    form.value.categories.push(
      createCategoryItem({
        categoryName: categoryForm.value.categoryName,
        categoryType: categoryForm.value.categoryType,
      }),
    );
    categoryDialogVisible.value = false;
  });
}

// 在指定类别下新增一行资方配置。
function addInvestor(categoryIndex) {
  form.value.categories[categoryIndex].investors.push(createInvestorItem());
}

// 资方名称变化时，根据昵称反查资方 ID，保证提交时 funderId 与名称一致。
function handleInvestorChange(categoryIndex, investorIndex, investorName) {
  const currentInvestor = form.value.categories[categoryIndex]?.investors?.[investorIndex];

  if (!currentInvestor) {
    return;
  }

  if (!investorName) {
    currentInvestor.funderId = "";
    return;
  }

  const matchedInvestor = investorOptions.value.find(
    (option) => option.nickName === investorName,
  );

  // 选中资方名称后回填 funderId，便于提交给后端。
  currentInvestor.funderId = matchedInvestor?.userId ?? matchedInvestor?.id ?? "";

  refreshAllocatedMonths(categoryIndex, investorIndex);
}

// 配置分配属性切换时，清空当前属性不需要提交的输入值。
function handleAllocationAttributeChange(categoryIndex, investorIndex) {
  const currentInvestor = form.value.categories[categoryIndex]?.investors?.[investorIndex];

  if (!currentInvestor) {
    return;
  }

  if (isRatioAllocationAttribute(currentInvestor.allocationAttribute)) {
    currentInvestor.allocationAmount = undefined;
  } else if (isAmountAllocationAttribute(currentInvestor.allocationAttribute)) {
    currentInvestor.ratio = undefined;
  } else {
    currentInvestor.ratio = undefined;
    currentInvestor.allocationAmount = undefined;
  }

  if (!isSingleMonthAllocationAttribute(currentInvestor.allocationAttribute)) {
    currentInvestor.allocationMonth = "";
  }

  refreshAllocatedMonths(categoryIndex, investorIndex);
}

// 同一资方在不同分配属性下有各自的已分配月份列表。
function getAllocatedMonthKey(item) {
  return [
    item.investorName || "",
    normalizeAllocationAttributeValue(item.allocationAttribute),
  ].join("-");
}

// 兼容接口直接返回数组、rows 或 data 数组的情况，最终统一为 yyyy-MM 字符串列表。
function normalizeAllocatedMonths(data) {
  const list = Array.isArray(data)
    ? data
    : Array.isArray(data?.rows)
      ? data.rows
      : Array.isArray(data?.data)
        ? data.data
        : Array.isArray(data?.data?.rows)
          ? data.data.rows
          : [];

  return list
    .map((item) =>
      typeof item === "string"
        ? item
        : item?.allocationMonth ?? item?.month ?? item?.statMonth ?? "",
    )
    .filter(Boolean);
}

// 费用类别选择单月分配时，按资方和分配属性查询已占用月份。
function refreshAllocatedMonths(categoryIndex, investorIndex) {
  const category = form.value.categories[categoryIndex];
  const currentInvestor = category?.investors?.[investorIndex];

  if (
    !category ||
    !currentInvestor ||
    !isExpenseCategory(category.categoryType) ||
    !currentInvestor.investorName ||
    !isSingleMonthAllocationAttribute(currentInvestor.allocationAttribute)
  ) {
    return;
  }

  const allocationProperty = normalizeAllocationAttributeValue(
    currentInvestor.allocationAttribute,
  );
  const allocatedMonthKey = getAllocatedMonthKey(currentInvestor);

  allocatedMonths({
    batchNum: batchNumData.value,
    funderName: currentInvestor.investorName,
    allocationProperty,
  }).then((res) => {
    allocatedMonthMap.value[allocatedMonthKey] = normalizeAllocatedMonths(res);
  }).catch(() => {
    allocatedMonthMap.value[allocatedMonthKey] = [];
  });
}

// 编辑回显后批量拉取已有单月配置的不可选月份。
function refreshAllAllocatedMonths() {
  form.value.categories.forEach((category, categoryIndex) => {
    category.investors.forEach((_, investorIndex) => {
      refreshAllocatedMonths(categoryIndex, investorIndex);
    });
  });
}

// Element Plus month picker 的 disabled-date 传入 Date，这里转成 yyyy-MM 比对。
function formatMonth(date) {
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, "0");
  return `${year}-${month}`;
}

// 已分配月份在月份选择器中置灰，防止用户重复选择。
function isAllocationMonthDisabled(item, date) {
  const allocatedMonthKey = getAllocatedMonthKey(item);
  const disabledMonths = allocatedMonthMap.value[allocatedMonthKey] || [];
  const releasedMonths = releasedAllocatedMonthMap.value[allocatedMonthKey] || [];

  const month = formatMonth(date);
  // 后端返回已占用且本次编辑未被删除释放的月份，才继续置灰。
  return disabledMonths.includes(month) && !releasedMonths.includes(month);
}

// 删除费用单月分配行后，立即释放该行占用的月份，避免同一次编辑中仍被禁用。
function releaseAllocatedMonth(categoryType, item) {
  if (
    !isExpenseCategory(categoryType) ||
    !isSingleMonthAllocationAttribute(item?.allocationAttribute) ||
    !item?.investorName ||
    !item?.allocationMonth
  ) {
    return;
  }

  const allocatedMonthKey = getAllocatedMonthKey(item);
  const releasedMonths = new Set(
    releasedAllocatedMonthMap.value[allocatedMonthKey] || [],
  );
  releasedMonths.add(item.allocationMonth);

  releasedAllocatedMonthMap.value = {
    ...releasedAllocatedMonthMap.value,
    [allocatedMonthKey]: Array.from(releasedMonths),
  };
}

// 删除当前类别下的某一行资方。
function removeInvestor(categoryIndex, investorIndex) {
  const category = form.value.categories[categoryIndex];
  const [removedInvestor] = category.investors.splice(investorIndex, 1);
  releaseAllocatedMonth(category.categoryType, removedInvestor);
}

// 删除整个类别（包含该类别下的全部资方行）。
function removeCategory(categoryIndex) {
  const [removedCategory] = form.value.categories.splice(categoryIndex, 1);
  removedCategory?.investors?.forEach((item) => {
    releaseAllocatedMonth(removedCategory.categoryType, item);
  });
}

// 保存前统一校验：
// 1) 至少有一个类别；
// 2) 每个类别的基础信息完整；
// 3) 每个资方名称必填；
// 4) 本金类别必须有且大于 0 的投资金额；
// 5) 费用类别必须配置分配属性；
// 6) 费用类别按比例分配必须有分配比例，按金额分配必须有且大于 0 的分配金额；
// 7) 费用类别单月分配必须选择分配月份。
function validateCategories() {
  if (!form.value.categories.length) {
    throw new Error("请选择或填写对应内容");
  }

  const singleMonthAllocationMap = new Map();

  form.value.categories.forEach((category, categoryIndex) => {
    if (!category.categoryName || !category.categoryType) {
      throw new Error("请选择或填写对应内容");
    }

    if (!category.investors.length) {
      throw new Error("请选择或填写对应内容");
    }

    category.investors.forEach((item, itemIndex) => {
      if (!item.investorName) {
        throw new Error("请选择或填写对应内容");
      }

      if (isPrincipalCategory(category.categoryType)) {
        const amount = Number(item.investmentPrincipalAmount);
        if (
          item.investmentPrincipalAmount === null ||
          item.investmentPrincipalAmount === undefined ||
          item.investmentPrincipalAmount === "" ||
          Number.isNaN(amount) ||
          amount <= 0
        ) {
          throw new Error(
            `第${categoryIndex + 1}个类别第${itemIndex + 1}行投资金额必须大于0`,
          );
        }
      }

      if (!isExpenseCategory(category.categoryType)) {
        return;
      }

      if (!item.allocationAttribute) {
        throw new Error("请选择或填写对应内容");
      }

      // 按比例分配校验分配比例。
      if (isRatioAllocationAttribute(item.allocationAttribute)) {
        if (
          item.ratio === null ||
          item.ratio === undefined ||
          item.ratio === ""
        ) {
          throw new Error("请选择或填写对应内容");
        }
      }

      // 按金额分配校验分配金额。
      if (isAmountAllocationAttribute(item.allocationAttribute)) {
        const amount = Number(item.allocationAmount);
        if (
          item.allocationAmount === null ||
          item.allocationAmount === undefined ||
          item.allocationAmount === "" ||
          Number.isNaN(amount) ||
          amount <= 0
        ) {
          throw new Error(
            `第${categoryIndex + 1}个类别第${itemIndex + 1}行分配金额必须大于0`,
          );
        }
      }

      if (
        isSingleMonthAllocationAttribute(item.allocationAttribute) &&
        !item.allocationMonth
      ) {
        throw new Error("请选择或填写对应内容");
      }

      if (
        isSingleMonthAllocationAttribute(item.allocationAttribute) &&
        item.allocationMonth
      ) {
        const allocationAttributeValue = normalizeAllocationAttributeValue(
          item.allocationAttribute,
        );
        const allocationKey = [
          item.funderId || item.investorName,
          allocationAttributeValue,
          item.allocationMonth,
        ].join("-");

        if (singleMonthAllocationMap.has(allocationKey)) {
          throw new Error(
            `分配月份重复：资方[${item.investorName}]的[${getAllocationAttributeLabel(
              item.allocationAttribute,
            )}]在[${item.allocationMonth}]已分配过`,
          );
        }

        singleMonthAllocationMap.set(allocationKey, true);
      }
    });
  });
}

// 按后端接口格式组装提交数据：
// 前端是“类别 -> 资方”的树结构，提交时需要拍平为 details 数组。
function buildSubmitData() {
  return {
    batchNum: batchNumData.value,
    // 将页面分组结构拍平为接口 details 数组结构。
    details: form.value.categories.flatMap((category) =>
      category.investors.map((item) => {
        const detail = {
          id: item.id ?? "",
          categoryName: category.categoryName,
          categoryType: normalizeCategoryTypeValue(category.categoryType),
          funderId: item.funderId ?? "",
          funderName: item.investorName,
        };

        if (isExpenseCategory(category.categoryType)) {
          // 费用类别提交新增的分配属性字段；金额/月度字段按属性类型条件提交。
          detail.allocationProperty = normalizeAllocationAttributeValue(
            item.allocationAttribute,
          );

          if (isRatioAllocationAttribute(item.allocationAttribute)) {
            detail.allocationRatio = Number(item.ratio);
          }
          if (isAmountAllocationAttribute(item.allocationAttribute)) {
            detail.allocationAmount = Number(item.allocationAmount);
          }
          if (isSingleMonthAllocationAttribute(item.allocationAttribute)) {
            detail.allocationMonth = item.allocationMonth;
          }
        } else if (isPrincipalCategory(category.categoryType)) {
          // 本金类别保持原接口字段，不提交费用类别的分配属性字段。
          detail.investmentPrincipalAmount = Number(item.investmentPrincipalAmount);
        }

        return detail;
      }),
    ),
  };
}

// 保存入口：先本地校验，再调用保存接口，成功后通知父页面刷新。
function handleSave() {
  try {
    validateCategories();
  } catch (error) {
    proxy?.$modal?.msgWarning?.(error.message || "请选择或填写对应内容");
    return;
  }

  saving.value = true;
  const submitData = buildSubmitData();
  savePkgStructureDetail(submitData)
    .then(() => {
      proxy?.$modal?.msgSuccess?.("保存成功");
      drawerVisible.value = false;
      saving.value = false;
      releasedAllocatedMonthMap.value = {};
      emit("success", submitData);
    })
    .catch(() => {
      saving.value = false;
    });
}

// 暴露给父组件的方法：由列表页点击“编辑分配结构”时触发。
defineExpose({
  openDrawer,
});
</script>

<style scoped lang="scss">
/* 抽屉主体容器 */
.edit-allocate-drawer {
  min-height: 100%;
}

/* 顶部工具栏 */
.drawer-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 16px;
}

.package-name {
  color: #606266;
  font-size: 14px;
  word-break: break-all;
}

/* 类别卡片列表 */
.category-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

/* 单个类别卡片：左侧序号 + 右侧内容 */
.category-card {
  display: flex;
  gap: 16px;
  padding: 20px;
  border: 1px solid #ebeef5;
  border-radius: 8px;
  background: #fff;
}

.category-order {
  min-width: 40px;
  font-size: 48px;
  line-height: 1;
  font-weight: 700;
  color: #dcdfe6;
  display: flex;
  align-items: flex-start;
  justify-content: center;
  padding-top: 8px;
}

.category-content {
  flex: 1;
}

.category-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding-bottom: 14px;
  border-bottom: 1px solid #ebeef5;
  margin-bottom: 16px;
}

.category-title {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
}

.category-type {
  font-weight: 400;
  color: #909399;
}

/* 资方分配行容器 */
.allocation-rows {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

/* 单行资方配置：资方名称 + 条件字段 + 行操作按钮 */
.allocation-row {
  display: flex;
  align-items: flex-end;
  gap: 16px;
  flex-wrap: wrap;
}

.field-item {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.investor-field {
  width: 320px;
}

.allocation-attribute-field {
  width: 220px;
}

.ratio-field {
  width: 220px;
  position: relative;
}

.amount-field {
  width: 220px;
  position: relative;
}

.allocation-month-field {
  width: 220px;
}

.field-label {
  line-height: 20px;
  color: #606266;
}

/* 必填字段标签前显示红色星号 */
.field-label.required::before {
  content: "*";
  color: #f56c6c;
  margin-right: 4px;
}

.full-width {
  width: 100%;
}

.ratio-suffix {
  position: absolute;
  right: 36px;
  bottom: 7px;
  color: #909399;
  pointer-events: none;
}

.amount-suffix {
  position: absolute;
  right: 10px;
  bottom: 7px;
  color: #909399;
  pointer-events: none;
}

.amount-field :deep(.el-input-number .el-input__inner) {
  padding-right: 44px;
}

.row-action {
  display: flex;
  align-items: center;
  padding-bottom: 1px;
}

/* 抽屉与弹窗底部按钮居中排列 */
.drawer-footer,
.dialog-footer {
  display: flex;
  justify-content: center;
  gap: 16px;
}
</style>

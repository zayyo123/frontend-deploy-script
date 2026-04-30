<template>
  <el-drawer
    v-model="drawerVisible"
    title="编辑分配结构（回款金额为基数）"
    size="960px"
    destroy-on-close
  >
    <div class="edit-allocate-drawer">
      <div class="drawer-toolbar">
        <el-button type="primary" @click="openCategoryDialog"
          >新增类别</el-button
        >
      </div>

      <div v-if="form.categories.length" class="category-list">
        <div
          v-for="(category, categoryIndex) in form.categories"
          :key="category.uid"
          class="category-card"
        >
          <div class="category-order">{{ categoryIndex + 1 }}</div>
          <div class="category-content">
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

            <div class="allocation-rows">
              <div
                v-for="(item, itemIndex) in category.investors"
                :key="item.uid"
                class="allocation-row"
              >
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

                <div
                  v-if="isExpenseCategory(category.categoryType)"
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

      <el-empty v-else description="暂无分配类别数据" />
    </div>

    <template #footer>
      <div class="drawer-footer">
        <el-button @click="handleClose">取消</el-button>
        <el-button type="primary" :loading="saving" @click="handleSave">
          保存
        </el-button>
      </div>
    </template>
  </el-drawer>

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
import { selectAllInfo } from "@/api/investorMgmt/investorMgmtIndex";
import {
  editPkgStructureDetail,
  savePkgStructureDetail,
} from "@/api/investorMgmt/packageStructure.js";
const emit = defineEmits(["success"]);
const { proxy } = getCurrentInstance();
const batchNumData = ref("");

const drawerVisible = ref(false);
const categoryDialogVisible = ref(false);
const saving = ref(false);
const categoryFormRef = ref();

const categoryTypeOptions = [
  { label: "费用", value: 1 },
  { label: "收益", value: 2 },
  { label: "本金", value: 3 },
];

function normalizeCategoryTypeValue(categoryType) {
  if (categoryType === null || categoryType === undefined || categoryType === "") {
    return "";
  }

  const matchedOption = categoryTypeOptions.find(
    (option) => option.value === Number(categoryType) || option.label === categoryType,
  );

  return matchedOption ? matchedOption.value : categoryType;
}
 
function getCategoryTypeLabel(categoryType) {
  const matchedOption = categoryTypeOptions.find(
    (option) => option.value === Number(categoryType) || option.label === categoryType,
  );

  return matchedOption ? matchedOption.label : categoryType;
}
const investorOptions = ref([]);

const form = ref({
  categories: [],
});

const categoryForm = ref({
  categoryName: "",
  categoryType: "",
});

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

function createInvestorItem(data = {}) {
  return {
    uid: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
    id: data.id ?? "",
    funderId: data.funderId ?? "",
    investorName: data.investorName ?? data.funderName ?? "",
    ratio:
      data.ratio === null || data.ratio === undefined || data.ratio === ""
        ? data.allocationRatio === null ||
          data.allocationRatio === undefined ||
          data.allocationRatio === ""
          ? undefined
          : Number(data.allocationRatio)
        : Number(data.ratio),
  };
}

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

function mapDetailListToCategories(details = []) {
  if (!Array.isArray(details) || !details.length) {
    return [];
  }

  const categoryMap = new Map();

  details.forEach((item) => {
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

function isExpenseCategory(categoryType) {
  return normalizeCategoryTypeValue(categoryType) === 1;
}

function openDrawer(batchNum) {
  batchNumData.value = batchNum;
  //资产方下拉数据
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

    drawerVisible.value = true;
  });
}

function handleClose() {
  drawerVisible.value = false;
  categoryDialogVisible.value = false;
  saving.value = false;
}

function openCategoryDialog() {
  categoryForm.value = {
    categoryName: "",
    categoryType: "",
  };
  categoryDialogVisible.value = true;
  nextTick(() => categoryFormRef.value?.clearValidate?.());
}

function closeCategoryDialog() {
  categoryDialogVisible.value = false;
}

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

function addInvestor(categoryIndex) {
  form.value.categories[categoryIndex].investors.push(createInvestorItem());
}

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

  currentInvestor.funderId = matchedInvestor?.userId ?? matchedInvestor?.id ?? "";
}

function removeInvestor(categoryIndex, investorIndex) {
  form.value.categories[categoryIndex].investors.splice(investorIndex, 1);
}

function removeCategory(categoryIndex) {
  form.value.categories.splice(categoryIndex, 1);
}

function validateCategories() {
  if (!form.value.categories.length) {
    throw new Error("请选择或填写对应内容");
  }

  form.value.categories.forEach((category) => {
    if (!category.categoryName || !category.categoryType) {
      throw new Error("请选择或填写对应内容");
    }

    if (!category.investors.length) {
      throw new Error("请选择或填写对应内容");
    }

    category.investors.forEach((item) => {
      if (!item.investorName) {
        throw new Error("请选择或填写对应内容");
      }

      if (isExpenseCategory(category.categoryType)) {
        if (
          item.ratio === null ||
          item.ratio === undefined ||
          item.ratio === ""
        ) {
          throw new Error("请选择或填写对应内容");
        }
      }
    });
  });
}

function buildSubmitData() {
  return {
    batchNum: batchNumData.value,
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
          detail.allocationRatio = Number(item.ratio);
        }

        return detail;
      }),
    ),
  };
}

function handleSave() {
  try {
    validateCategories();
  } catch (error) {
    proxy?.$modal?.msgWarning?.(error.message || "请选择或填写对应内容");
    return;
  }

  saving.value = true;
  const submitData = buildSubmitData();
  console.log("编辑分配结构保存数据:", submitData);
  savePkgStructureDetail(submitData)
    .then(() => {
      proxy?.$modal?.msgSuccess?.("保存成功");
      drawerVisible.value = false;
      saving.value = false;
      emit("success", submitData);
    })
    .catch(() => {
      saving.value = false;
    });
}

defineExpose({
  openDrawer,
});
</script>

<style scoped lang="scss">
.edit-allocate-drawer {
  min-height: 100%;
}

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

.category-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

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

.allocation-rows {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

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

.ratio-field {
  width: 220px;
  position: relative;
}

.field-label {
  line-height: 20px;
  color: #606266;
}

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

.row-action {
  display: flex;
  align-items: center;
  padding-bottom: 1px;
}

.drawer-footer,
.dialog-footer {
  display: flex;
  justify-content: center;
  gap: 16px;
}
</style>

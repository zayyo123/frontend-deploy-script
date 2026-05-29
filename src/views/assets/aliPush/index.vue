<template>
  <!-- 阿里推送：案件列表查询、推送、导出 -->
  <div class="app-container">
    <!-- 搜索条件 -->
    <el-form
      class="form-content h-50"
      :class="{ 'h-auto': showSearch }"
      :model="queryParams"
      ref="queryRef"
      :rules="rules"
      inline
      label-width="140px"
    >
      <el-form-item label="案件ID" prop="caseId">
        <el-input
          v-model="queryParams.caseId"
          onkeyup="value=value.replace(/[^\x00-\xff]|\s|[A-z]/g, '')"
          oninput="value=value.replace(/[^\x00-\xff]|\s|[A-z]/g, '')"
          placeholder="请输入案件ID"
          clearable
          style="width: 320px"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="姓名" prop="clientName">
        <el-input
          v-model="queryParams.clientName"
          placeholder="请输入姓名"
          clearable
          style="width: 320px"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="还款状态" prop="repaymentState">
        <el-select
          v-model="settleState"
          placeholder="请输入或选择还款状态"
          clearable
          filterable
          multiple
          :reserve-keyword="false"
          style="width: 320px"
          @focus="getSettlementStatus"
        >
          <el-option
            v-for="item in settlementStatus"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="手机号码" prop="clientPhoneNum">
        <el-input
          v-model="queryParams.clientPhoneNum"
          placeholder="请输入手机号码"
          clearable
          style="width: 320px"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="证件号码" prop="clientIdcard">
        <el-input
          v-model="queryParams.clientIdcard"
          placeholder="请输入证件号码"
          clearable
          style="width: 320px"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="产品类型" prop="productName">
        <el-select
          v-model="queryParams.productName"
          placeholder="请输入或选择产品类型"
          clearable
          filterable
          :reserve-keyword="false"
          style="width: 320px"
          @focus="getProductType"
        >
          <el-option
            v-for="item in productType"
            :key="item.code"
            :label="item.info"
            :value="item.info"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="合同号" prop="ycContractNo">
        <el-input
          v-model="queryParams.ycContractNo"
          placeholder="请输入合同号"
          clearable
          style="width: 320px"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="案件状态" prop="caseStateStr">
        <el-select
          v-model="queryParams.caseStateStr"
          placeholder="请输入或选择分配状态"
          clearable
          filterable
          :reserve-keyword="false"
          style="width: 320px"
        >
          <el-option label="未分配" value="未分配" />
          <el-option label="已分配" value="已分配" />
          <el-option label="退案" value="退案" />
          <el-option label="留案" value="留案" />
          <el-option label="停催" value="停催" />
        </el-select>
      </el-form-item>
      <el-form-item label="债权本金">
        <div class="range-area" style="width: 320px">
          <el-input
            v-model="queryParams.loanPrincipal1"
            style="width: 48%"
            placeholder="最低值"
            clearable
            oninput="value=value.replace(/[^\d.]/g, '')"
          />
          <span>—</span>
          <el-input
            v-model="queryParams.loanPrincipal2"
            style="width: 48%"
            placeholder="最高值"
            clearable
            oninput="value=value.replace(/[^\d.]/g, '')"
          />
        </div>
      </el-form-item>
      <el-form-item label="批次号" prop="batchNum">
        <el-select
          v-model="queryParams.batchNum"
          placeholder="请输入或选择批次号"
          clearable
          multiple
          filterable
          :reserve-keyword="false"
          collapse-tags
          @visible-change="BatchList"
          style="width: 320px"
        >
          <el-option
            v-for="item in batchs"
            :key="item.info"
            :label="item.info"
            :value="item.info"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="资产包名称" prop="packageNameList">
        <el-select
          v-model="packageNameList"
          placeholder="请输入或选择资产包名称"
          clearable
          filterable
          :reserve-keyword="false"
          multiple
          collapse-tags
          collapse-tags-tooltip
          @change="changePackageName"
          style="width: 320px"
        >
          <el-option
            v-for="item in backList"
            :key="item.code"
            :label="item.info"
            :value="item.info"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="债权总金额">
        <div class="range-area" style="width: 320px">
          <el-input
            v-model="queryParams.entrustMoney1"
            style="width: 48%"
            placeholder="最低值"
            clearable
            oninput="value=value.replace(/[^\d.]/g, '')"
          />
          <span>—</span>
          <el-input
            v-model="queryParams.entrustMoney2"
            style="width: 48%"
            placeholder="最高值"
            clearable
            oninput="value=value.replace(/[^\d.]/g, '')"
          />
        </div>
      </el-form-item>
      <el-form-item label="转让方" prop="entrustingPartyId">
        <el-select
          v-model="queryParams.entrustingPartyId"
          placeholder="请输入或选择转让方"
          clearable
          filterable
          :reserve-keyword="false"
          @focus="OwnerList"
          style="width: 320px"
        >
          <el-option
            v-for="item in entrusts"
            :key="item.code"
            :label="item.info"
            :value="item.code"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="标签" prop="labelAsset">
        <el-select
          v-model="queryParams.labelAsset"
          placeholder="请输入或选择标签"
          clearable
          filterable
          :reserve-keyword="false"
          @visible-change="LabelList"
          style="width: 320px"
        >
          <el-option
            v-for="item in tags"
            :key="item.code"
            :label="item.info"
            :value="item.code"
          >
            <caseLabel :code="item.code" style="display: inline-flex" />
            {{ item.info }}
          </el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="账龄" prop="accountPeriodNum">
        <el-input
          v-model="queryParams.accountPeriodNum"
          placeholder="请输入账龄"
          clearable
          style="width: 320px"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="地区" prop="area">
        <el-input
          v-model="queryParams.area"
          placeholder="请输入地区"
          clearable
          style="width: 320px"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="机构名称" prop="name">
        <el-select
          v-model="queryParams.name"
          placeholder="请选择机构名称"
          @focus="getTeamOptions"
          clearable
          filterable
          :reserve-keyword="false"
          style="width: 320px"
        >
          <el-option-group
            v-for="group in teamOptions"
            :key="group.label"
            :label="group.label"
          >
            <el-option
              v-for="item in group.children"
              :key="item.id"
              :label="item.label"
              :value="item.id"
            />
          </el-option-group>
        </el-select>
      </el-form-item>
      <el-form-item label="省份筛选" prop="registerList">
        <el-select
          v-model="queryParams.registerList"
          placeholder="请输入或选择省份"
          @focus="getProvince"
          clearable
          filterable
          multiple
          :reserve-keyword="false"
          style="width: 320px"
        >
          <el-option
            v-for="item in provinceScreening"
            :key="item.code"
            :label="item.info"
            :value="item.info"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="实际逾期天数">
        <div class="range-area" style="width: 320px">
          <el-input v-model="queryParams.clientOverdueDays1" clearable />
          <span>-</span>
          <el-input v-model="queryParams.clientOverdueDays2" clearable />
        </div>
      </el-form-item>
      <el-form-item label="第三方案件逾期状态" prop="hirdOverdueStatus">
        <el-select
          v-model="queryParams.hirdOverdueStatus"
          placeholder="请选择"
          clearable
          filterable
          :reserve-keyword="false"
          style="width: 320px"
        >
          <el-option
            v-for="item in thirdOverdueStatusOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="第三方案件逾期天数">
        <div class="range-area" style="width: 320px">
          <el-input
            v-model="queryParams.thirdOverdueDays1"
            clearable
            placeholder="最低值"
            oninput="value=value.replace(/[^\d]/g, '')"
          />
          <span>-</span>
          <el-input
            v-model="queryParams.thirdOverdueDays2"
            clearable
            placeholder="最高值"
            oninput="value=value.replace(/[^\d]/g, '')"
          />
        </div>
      </el-form-item>
      <el-form-item label="委案批次号" prop="entrustingBatchNums">
        <el-select
          v-model="entrustingList"
          multiple
          collapse-tags
          collapse-tags-tooltip
          placeholder="请输入或选择委案批次号"
          clearable
          filterable
          @change="changeEntrusting"
          :reserve-keyword="false"
          style="width: 320px"
        >
          <el-option
            v-for="item in batchOption"
            :key="item.info"
            :label="item.info"
            :value="item.info"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="过滤历史委案数据" prop="isFilter">
        <el-select
          v-model="queryParams.isFilter"
          placeholder="请选择"
          clearable
          filterable
          :reserve-keyword="false"
          style="width: 320px"
        >
          <el-option
            v-for="item in filterHistoryData"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item
        label="委案团队"
        prop="entrustingTeamIdList"
        v-show="queryParams.isFilter"
      >
        <el-select
          v-model="queryParams.entrustingTeamIdList"
          multiple
          collapse-tags
          collapse-tags-tooltip
          placeholder="请输入或选择委案团队"
          clearable
          filterable
          @focus="getCaseTeam"
          :reserve-keyword="false"
          style="width: 320px"
        >
          <el-option
            v-for="item in caseTeam"
            :key="item.code"
            :label="item.info"
            :value="item.code"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="委案日期">
        <el-date-picker
          style="width: 320px"
          v-model="queryParams.entrustingCaseDate"
          value-format="YYYY-MM-DD"
          type="daterange"
          range-separator="-"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
        />
      </el-form-item>
      <el-form-item label="结清日期">
        <el-date-picker
          style="width: 320px"
          v-model="queryParams.clearDate"
          value-format="YYYY-MM-DD"
          type="daterange"
          range-separator="-"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
        />
      </el-form-item>
      <el-form-item label="借据号">
        <el-input
          style="width: 320px"
          v-model="queryParams.contractNo"
          clearable
          placeholder="请输入借据号"
        />
      </el-form-item>
      <el-form-item label="机构类别">
        <div class="range-area" style="width: 320px">
          <el-select
            v-model="queryParams.teamLevelType"
            style="width: 48%"
            placeholder="请选择"
            clearable
            @change="changeCategory"
          >
            <el-option
              v-for="(item, index) in categoryOptions"
              :key="index"
              :label="item.teamType"
              :value="item.teamType"
            />
          </el-select>
          <span></span>
          <el-select
            v-model="queryParams.category"
            style="width: 48%"
            placeholder="请选择"
            clearable
          >
            <el-option
              v-for="(item, index) in lawyerOptions"
              :key="index"
              :label="item"
              :value="item"
            />
          </el-select>
        </div>
      </el-form-item>
      <el-form-item label="退案日期" prop="returnCaseDate">
        <el-date-picker
          style="width: 320px"
          v-model="queryParams.returnCaseDate"
          value-format="YYYY-MM-DD"
          type="daterange"
          range-separator="-"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
        />
      </el-form-item>

      <el-form-item label="承诺客户" prop="promiseCustomers">
        <el-select
          v-model="queryParams.promiseCustomers"
          placeholder="请选择"
          clearable
          :reserve-keyword="false"
          style="width: 320px"
        >
          <el-option label="是" value="1" />
          <el-option label="否" value="0" />
        </el-select>
      </el-form-item>

      <el-form-item label="停案类型" prop="stopUrgingType">
        <el-select
          v-model="queryParams.stopUrgingType"
          placeholder="请先在数据字典中配置"
          clearable
          filterable
          :reserve-keyword="false"
          style="width: 320px"
          :disabled="!stopUrgingTypeOption.length"
        >
          <el-option
            v-for="item in stopUrgingTypeOption"
            :key="item.code"
            :label="item.info"
            :value="item.code"
          >
            {{ item.info }}
          </el-option>
        </el-select>
      </el-form-item>

      <el-form-item label="工单类型" prop="ticketType">
        <el-select
          v-model="queryParams.ticketType"
          placeholder="请输入或选择工单类型"
          clearable
          filterable
          multiple
          :reserve-keyword="false"
          collapse-tags
          collapse-tags-tooltip
          @focus="getWorkOrderTypes"
          style="width: 320px"
        >
          <el-option
            v-for="item in workOrderTypeOptions"
            :key="item.code"
            :label="item.info"
            :value="item.code"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="是否有和解">
        <el-select
          v-model="queryParams.reconcile"
          placeholder="请输入或选择"
          clearable
          filterable
          :reserve-keyword="false"
          style="width: 320px"
        >
          <el-option
            v-for="item in [
              {
                code: '1',
                info: '是',
              },
              {
                code: '0',
                info: '否',
              },
            ]"
            :key="item.code"
            :label="item.info"
            :value="item.code"
          />
        </el-select>
      </el-form-item>
    </el-form>

    <!-- 搜索 / 重置 -->
    <div class="text-center">
      <el-button type="primary" icon="Search" @click="antiShake(handleQuery)"
        >搜索
      </el-button>
      <el-button icon="Refresh" @click="antiShake(resetQuery)">重置</el-button>
    </div>

    <!-- 右侧工具栏：显示搜索、刷新、列设置 -->
    <el-row class="mb10 mt10 ali-push-toolbar-row">
      <right-toolbar
        v-model:showSearch="showSearch"
        :columns="columns"
        @queryTable="getList"
      ></right-toolbar>
    </el-row>

    <!-- 操作按钮：标签案件、推送至阿里、撤回案件、导出 -->
    <el-row class="mb10 h32 ali-push-action-row">
      <el-button
        v-hasPermi="['case:manage:tag']"
        plain
        :disabled="single"
        type="danger"
        @click="openLabelCase"
        >标签案件
      </el-button>
      <el-dropdown
        v-hasPermi="['case:manage:pushToAli']"
        class="ml10"
        @command="handlePushCommand"
      >
        <el-button type="primary">
          推送至阿里
          <el-icon class="el-icon--right"><arrow-down /></el-icon>
        </el-button>
        <template #dropdown>
          <el-dropdown-menu>
            <el-dropdown-item command="selected" :disabled="!canAliSelectedPushCommand">
              选中案件推送
            </el-dropdown-item>
            <el-dropdown-item command="import">导入案件推送</el-dropdown-item>
          </el-dropdown-menu>
        </template>
      </el-dropdown>
      <el-dropdown
        v-hasPermi="['case:manage:recallToAli']"
        class="ml10"
        @command="handleRevokeCommand"
      >
        <el-button plain >
          撤回案件
          <el-icon class="el-icon--right"><arrow-down /></el-icon>
        </el-button>
        <template #dropdown>
          <el-dropdown-menu>
            <el-dropdown-item command="selected" :disabled="!canAliSelectedRevokeCommand">
              选中案件撤回
            </el-dropdown-item>
            <el-dropdown-item command="import">导入案件撤回</el-dropdown-item>
          </el-dropdown-menu>
        </template>
      </el-dropdown>
      <el-button
        v-hasPermi="['case:manage:export:file']"
        class="ali-push-export-btn"
        plain
        type="danger"
        :disabled="single"
        @click="handleExport"
        >导出
      </el-button>
    </el-row>

    <!-- 本页选中 / 搜索结果全选及统计信息 -->
    <el-row class="mb10 hint">
      <el-checkbox-group v-model="checkedType" @change="checkedTypeChange">
        <el-checkbox
          v-for="item in checkStatus"
          :key="item.label"
          :label="item.label"
          :indeterminate="item.indeterminate"
          :disabled="caseList.length === 0"
        />
      </el-checkbox-group>

      <CaseSelectionHintTooltip>
        <p>
          本页选中：数据范围是当前结果页选中的案件；搜索结果全选：数据范围是当前列表的所有数据或者是当前搜索结果的全部数据合集；
        </p>
        <p>
          如需对案件进行操作，请先选择案件再进行操作，回收案件是指将分给机构名称的案件回收回来，分配状态变成资产未分配状态；
        </p>
        <p>
          恢复案件是将已停催的案件恢复成资产未分配状态，已停催的案件不可分配出去，也不可做催记；
        </p>
        <p>
          如需进行案件批量操作，请先下载模板，点击下载
          <span class="text-danger" style="cursor: pointer" @click="downTpl">案件批量操作模板</span>
        </p>
      </CaseSelectionHintTooltip>

      <div class="text-flex ml20">
        <span>债权总金额：</span>
        <span class="text-danger mr10">
          {{ proxy.numFilter(statistics.totalClientMoney || 0) }}
        </span>
        <span>剩余债权总额：</span>
        <span class="text-danger mr10">
          {{ proxy.numFilter(statistics.totalRemainingClaims || 0) }}
        </span>
        <span>剩余债权本金：</span>
        <span class="text-danger mr10">
          {{ proxy.numFilter(statistics.residualDebtPrincipal || 0) }}
        </span>
        <span>案件数量：</span>
        <span class="text-danger">
          {{ statistics.caseNum || 0 }}
        </span>
      </div>
      <!-- <div class="top-right-btn"> -->
      <!-- <el-radio-group v-model="settleState" @change="settleStateChange">
          <el-radio label="1">已结清</el-radio>
          <el-radio label="0">未结清</el-radio>
          <el-radio label="全部">全部</el-radio>
        </el-radio-group> -->
      <!-- </div> -->
    </el-row>

    <el-row class="mb10"> </el-row>

    <!-- 推送状态 Tab：未推送 / 已推送 / 推送已撤回 / 全部 -->
    <el-tabs class="mb8" v-model="activeTab" @tab-change="tabChange">
      <el-tab-pane
        v-for="item in allocation"
        :key="item.code"
        :label="item.info"
        :name="item.code"
      >
      </el-tab-pane>
    </el-tabs>

    <!-- 案件列表 -->
    <el-table
      v-loading="loading"
      ref="multipleTableRef"
      :data="caseList"
      @sort-change="sortChange"
      @selection-change="handleSelectionChange"
    >
      <el-table-column
        type="selection"
        :selectable="checkSelectable"
        width="30px"
        align="right"
      />
      <el-table-column
        label="案件ID"
        align="left"
        key="caseId"
        prop="caseId"
        v-if="columns[0].visible"
        :width="getWidth('caseId', caseList)"
      >
        <template #default="{ row }">
          <div class="df-center">
            <span class="primary-btn" @click="toDetails(row)">{{
              row.caseId
            }}</span>
            <caseLabel
              class="ml5"
              v-if="row.labelAsset"
              :code="row.labelAsset"
            />
          </div>
        </template>
      </el-table-column>
      <el-table-column
        label="工单类型"
        align="center"
        key="ticketType"
        prop="ticketType"
        width="120px"
        v-if="columns[29].visible"
        show-overflow-tooltip
      />
      <el-table-column
        label="承诺客户"
        align="center"
        key="promiseCustomers"
        prop="promiseCustomers"
        width="80px"
        v-if="columns[26].visible"
      >
        <template #default="{ row }">
          <span>{{ row.promiseCustomers ? "是" : "否" }}</span>
        </template>
      </el-table-column>
      <el-table-column
        label="停催类型"
        align="center"
        key="stopUrgingType"
        prop="stopUrgingType"
        width="180px"
        v-if="columns[27].visible"
      />
      <el-table-column
        label="借据号"
        align="center"
        key="contractNo"
        prop="contractNo"
        width="170px"
        v-if="columns[1].visible"
      />
      <el-table-column
        label="分配状态"
        align="center"
        key="allocatedStateStr"
        prop="allocatedStateStr"
        width="100px"
        v-if="columns[2].visible"
      />
      <el-table-column
        label="结清状态"
        align="center"
        key="settlementStatus"
        prop="settlementStatus"
        width="120"
        :formatter="settlementStatusFor"
        v-if="columns[3].visible"
      />
      <el-table-column
        label="还款状态"
        align="center"
        key="repaymentStatus"
        prop="repaymentStatu"
        width="120"
        v-if="columns[29].visible"
      >
        <template #default="{ row }">
          <span>{{ formatRepaymentState(row.repaymentStatus) }}</span>
        </template>
      </el-table-column>
      <el-table-column
        label="是否分配到处置人员"
        min-width="160"
        align="center"
        key="caseStateStr"
        prop="caseStateStr"
        v-if="columns[4].visible"
      />
      <el-table-column
        label="产品类型"
        min-width="140"
        align="center"
        key="productName"
        prop="productName"
        v-if="columns[5].visible"
        show-overflow-tooltip
      />
      <el-table-column
        label="资产包名称"
        align="center"
        key="packageName"
        prop="packageName"
        width="180px"
        v-if="columns[6].visible"
      />
      <el-table-column
        label="委案批次号"
        align="center"
        key="entrustingCaseBatchNum"
        prop="entrustingCaseBatchNum"
        v-if="columns[7].visible"
        width="160"
      />
      <el-table-column
        label="机构类别"
        align="center"
        :width="160"
        v-if="columns[8].visible"
      >
        <template #default="{ row }">
          <span v-if="row.category && row.teamLevelType"
            >{{ row.teamLevelType }}-{{ row.category }}</span
          >
        </template>
      </el-table-column>
      <el-table-column
        label="机构名称"
        min-width="120"
        align="center"
        key="outsourcingTeamName"
        prop="outsourcingTeamName"
        v-if="columns[9].visible"
        show-overflow-tooltip
      />
      <el-table-column
        label="员工工号"
        min-width="120"
        align="center"
        key="employeeId"
        prop="employeeId"
        v-if="columns[10].visible"
        show-overflow-tooltip
        width="120"
      />
      <el-table-column
        label="姓名"
        min-width="120"
        align="center"
        key="clientName"
        prop="clientName"
        v-if="columns[11].visible"
      />
      <el-table-column
        label="证件类型"
        width="120"
        align="center"
        key="clientIdType"
        prop="clientIdType"
        v-if="columns[12].visible"
      />
      <el-table-column
        label="证件号码【户籍地】"
        align="center"
        key="clientIdcard"
        prop="clientIdcard"
        v-if="columns[13].visible"
        width="180"
      >
        <template #default="{ row }">
          <div>
            {{ row.clientIdcard }}
          </div>
          <div class="text-ellipsis">
            {{ `【${row.clientCensusRegister || "--"}】` }}
          </div>
        </template>
      </el-table-column>
      <el-table-column
        label="手机号码"
        width="110"
        align="center"
        key="clientPhone"
        prop="clientPhone"
        v-if="columns[14].visible"
      />
      <el-table-column
        label="债权总金额"
        align="center"
        key="clientMoney"
        prop="clientMoney"
        sortable="clientMoney"
        width="180"
        v-if="columns[15].visible"
      >
        <template #header>
          <span>债权总金额</span>
          <el-tooltip effect="light" placement="bottom-start">
            <div class="table-title-question">
              <svg-icon class="hint-item" icon-class="question" />
            </div>
            <template #content>
              <div class="info-tip">
                <p>
                  注：最初导入系统的债权总额，包含本金、利息及其他应付款项的总和
                </p>
              </div>
            </template>
          </el-tooltip>
        </template>
        <template #default="{ row }">
          {{ numFilter(row.clientMoney || 0) }}
        </template>
      </el-table-column>
      <el-table-column
        label="债权本金"
        align="center"
        key="clientResidualPrincipal"
        prop="clientResidualPrincipal"
        sortable="clientResidualPrincipal"
        width="180"
        v-if="columns[16].visible"
      >
        <template #header>
          <span>债权本金</span>
          <el-tooltip effect="light" placement="bottom-start">
            <div class="table-title-question">
              <svg-icon class="hint-item" icon-class="question" />
            </div>
            <template #content>
              <div class="info-tip">
                <p>注：最初导入系统的案件本金</p>
              </div>
            </template>
          </el-tooltip>
        </template>
        <template #default="{ row }">
          {{ numFilter(row.clientResidualPrincipal || 0) }}
        </template>
      </el-table-column>
      <el-table-column
        label="实际逾期天数"
        align="center"
        key="clientOverdueDays"
        prop="clientOverdueDays"
        sortable="clientOverdueDays"
        width="130px"
        v-if="columns[17].visible"
      />
      <el-table-column
        label="第三方案件逾期状态"
        align="center"
        key="hirdOverdueStatus"
        prop="hirdOverdueStatus"
        width="130px"
        v-if="columns[30].visible"
      >
        <template #default="{ row }">
          <span>{{ formatThirdOverdueStatus(row.hirdOverdueStatus) }}</span>
        </template>
      </el-table-column>
      <el-table-column
        label="第三方案件逾期天数"
        align="center"
        key="thirdOverdueDays1"
        prop="thirdOverdueDays1"
        width="130px"
        v-if="columns[31].visible"
      >
        <template #default="{ row }">
          <span>
            {{
              row.thirdOverdueDays1 != null && row.thirdOverdueDays1 !== ""
                ? row.thirdOverdueDays2 != null && row.thirdOverdueDays2 !== ""
                  ? `${row.thirdOverdueDays1}-${row.thirdOverdueDays2}`
                  : row.thirdOverdueDays1
                : "-"
            }}
          </span>
        </template>
      </el-table-column>
      <el-table-column
        label="剩余应还债权总额"
        align="center"
        key="remainingDue"
        prop="remainingDue"
        sortable="remainingDue"
        width="190px"
        v-if="columns[18].visible"
      >
        <template #header>
          <span>剩余应还债权总额</span>
          <el-tooltip effect="light" placement="bottom-start">
            <div class="table-title-question">
              <svg-icon class="hint-item" icon-class="question" />
            </div>
            <template #content>
              <div class="info-tip">
                <p>注：尚未收回的贷款本金和利息以及其他应付款项的总和</p>
              </div>
            </template>
          </el-tooltip>
        </template>
        <template #default="{ row }">
          {{ proxy.numFilter(row.remainingDue || 0) }}
        </template>
      </el-table-column>
      <el-table-column
        label="剩余债权本金"
        align="center"
        key="syYhPrincipal"
        sortable="syYhPrincipal"
        width="180px"
        prop="syYhPrincipal"
        v-if="columns[19].visible"
      >
        <template #header>
          <span>剩余债权本金</span>
          <el-tooltip effect="light" placement="bottom-start">
            <div class="table-title-question">
              <svg-icon class="hint-item" icon-class="question" />
            </div>
            <template #content>
              <div class="info-tip">
                <p>注：尚未收回的贷款本金余额</p>
              </div>
            </template>
          </el-tooltip>
        </template>
        <template #default="{ row }">
          {{ proxy.numFilter(row.syYhPrincipal || 0) }}
        </template>
      </el-table-column>
      <el-table-column
        label="账期"
        width="100"
        align="center"
        key="accountPeriod"
        prop="accountPeriod"
        sortable="accountPeriod"
        v-if="columns[20].visible"
      />
      <el-table-column
        label="账龄"
        width="100"
        align="center"
        key="accountPeriodNum"
        prop="accountPeriodNum"
        sortable="accountPeriodNum"
        v-if="columns[28].visible"
      />
      <el-table-column
        label="跟进状态"
        min-width="120"
        align="center"
        key="followUpState"
        prop="followUpState"
        sortable="followUpState"
        width="100"
        v-if="columns[21].visible"
      />
      <el-table-column
        label="结清时间"
        align="center"
        key="clearDate"
        prop="clearDate"
        :width="160"
        v-if="columns[22].visible"
      />
      <el-table-column
        label="委案天数"
        min-width="120"
        align="center"
        key="commissionedDays"
        :width="100"
        prop="commissionedDays"
        sortable="commissionedDays"
        v-if="columns[23].visible"
      />
      <el-table-column
        label="委案日期"
        align="center"
        key="entrustingCaseDate"
        prop="entrustingCaseDate"
        v-if="columns[24].visible"
        width="100"
      />
      <el-table-column
        label="退案日期"
        align="center"
        key="returnCaseDate"
        prop="returnCaseDate"
        v-if="columns[25].visible"
        width="100"
      />
      <el-table-column label="操作" width="100" fixed="right">
        <template #default="{ row }">
          <el-dropdown trigger="hover" @command="handlesCommand">
            <span class="el-dropdown-link">
              操作栏
              <el-icon class="el-icon--right">
                <arrow-down />
              </el-icon>
            </span>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item
                  v-if="checkPermi(['case:manage:allocationHistory'])"
                  :command="{ data: row, func: openHistory }"
                  >分配历史
                </el-dropdown-item>
                <el-dropdown-item
                  v-if="checkPermi(['case:manage:installmentPlan'])"
                  :command="{ data: row, func: openInstallmentPlan }"
                  >查看分期计划
                </el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </template>
      </el-table-column>
    </el-table>

    <!-- 分页 -->
    <pagination
      v-show="total > 0"
      :total="total"
      v-model:page="queryParams.pageNum"
      v-model:limit="queryParams.pageSize"
      @pagination="getList"
    />

    <!-- 标签案件 -->
    <labelCaseVue ref="labelCaseRef" @getList="getList" />

    <!-- 案件分配历史 -->
    <history ref="historyRef" />

    <!-- 分期计划 -->
    <installmentPlan ref="installmentPlanRef" />

    <!-- 导出案件 -->
    <exportDialog
      :query="propData(queryParams)"
      :caseIds="caseIds"
      :checkedType="checkedType[0]"
      ref="exportdialogRef"
    />

    <!-- 导入案件推送（三步抽屉） -->
    <importPushAliDrawer
      ref="importPushAliDrawerRef"
      @getList="handleSelectDialogSuccess"
      @go-record="handleImportPushGoRecord"
    />

    <!-- 导入案件撤回（三步抽屉） -->
    <importRecallAliDrawer
      ref="importRecallAliDrawerRef"
      @getList="handleSelectDialogSuccess"
      @go-record="handleImportRevokeGoRecord"
    />

    <!-- 导入撤回（旧模板上传，保留备用） -->
    <templateAliOperation ref="templateAliOperationRef" @getList="handleSelectDialogSuccess" />

    <!-- 选中案件推送确认 -->
    <selectedPushDialog ref="selectedPushDialogRef" @getList="handleSelectDialogSuccess" />

    <!-- 选中案件撤回确认 -->
    <selectedRecallDialog ref="selectedRecallDialogRef" @getList="handleSelectDialogSuccess" />
  </div>
</template>

<script setup name="aliPush1">
/**
 * 阿里推送页面
 * 功能：按条件查询案件、勾选后推送至阿里、导出案件、标签案件等
 */

// 弹窗组件
import labelCaseVue from "./dialogIndex/labelCase.vue";
import exportDialog from "./dialogIndex/exportDialog.vue";
import importPushAliDrawer from "./drawer/importPushAliDrawer.vue";
import importRecallAliDrawer from "./drawer/importRecallAliDrawer.vue";
import selectedPushDialog from "./dialogIndex/selectedPushDialog.vue";
import selectedRecallDialog from "./dialogIndex/selectedRecallDialog.vue";
import caseLabel from "@/components/CaseLabel/index.vue";
import history from "./dialogIndex/history.vue";
import installmentPlan from "./dialogIndex/installmentPlan.vue";
import CaseSelectionHintTooltip from "@/components/CaseSelectionHintTooltip/index.vue";
import { blobToOriginalData } from "@/utils/common";
import {
  caseManageList,
  getBatchNums,
  getOwners,
  getLabels,
  getCaseCount,
  getProvinces,
  getProductTypes,
  getTeam,
  getStopType,
  getQuestionTypeStates,
  getEntrustingCaseBatchNums,
} from "@/api/assets/casemanage.js";
import { getTeamTree, selectDictData } from "@/api/team/team";
import { selectAllPackageWithId } from "@/api/assets/asset/asset";
import { checkPermi } from "@/utils/permission";
import { numFilter } from "@/utils/common";

const router = useRouter();
const { proxy } = getCurrentInstance();

// 列表加载与分页
const loading = ref(false);
const total = ref(0);

// 表单验证规则
const rules = {
  entrustingTeamIdList: [
    {
      validator: (rule, value, callback) => {
        if (queryParams.value.isFilter && (!value || value.length === 0)) {
          callback(new Error("过滤历史委案数据时，委案团队为必选项"));
        } else {
          callback();
        }
      },
      trigger: "change",
    },
  ],
};

// 下拉选项
const categoryOptions = ref([]); // 机构类别
const lawyerOptions = ref([]); // 律师

const data = reactive({
  queryParams: {
    pageNum: 1,
    pageSize: 50,
    allQuery: false, // 是否搜索结果全选
    ticketType: [], // 工单类型列表
    hirdOverdueStatus: undefined,
    thirdOverdueDays1: undefined,
    thirdOverdueDays2: undefined,
  },
});
/** 日期区间字段，提交前由 addFieldsRange 拆分为起止时间 */
const rangfiles = [
  "clientOverdueStart",
  "entrustingCaseDate",
  "returnCaseDate",
  "allocatedTime",
  "clearDate",
  "returnCaseDate",
  "entrustingDate",
];

const { queryParams } = toRefs(data);

// 筛选项数据源
const allocation = ref([]); // 推送状态 Tab
const batchs = ref([]); // 批次号
const entrusts = ref([]); // 转让方
const teamOptions = ref([]); // 机构名称
const tags = ref([]); // 标签
const backList = ref([]); // 资产包名称
const packageNameList = ref([]); // 已选资产包
const entrustingList = ref([]); // 委案批次号
const batchOption = ref([]); // 委案批次号选项
const stopUrgingTypeOption = ref([]); // 停催类型
const workOrderTypeOptions = ref([]); // 工单类型

const showSearch = ref(false); // 是否展开搜索区域

// 表格与勾选
const caseList = ref([]);
const multipleTableRef = ref();
const checkedType = ref([]); // 本页选中 / 搜索结果全选
const lastCheckedType = ref("");
const checkStatus = ref([
  { label: "本页选中", is_settle: "1", indeterminate: false },
  { label: "搜索结果全选", is_settle: "2", indeterminate: false },
]);
const caseIds = ref([]); //列表选中id集合
const single = ref(true); //是否可操作（本页是否有勾选）
const selectedArr = ref([]); //列表选中集合
const isApplyingSelection = ref(false);

/** 推送/撤回「选中」：支持本页勾选或「搜索结果全选」 */
const canAliSelectedCommand = computed(
  () =>
    caseIds.value.length > 0 ||
    selectedArr.value.length > 0 ||
    checkedType.value[0] === "搜索结果全选"
);

/** 选中案件推送：「未推送」「推送已撤回」「全部」Tab 且已选案件时可点 */
const canAliSelectedPushCommand = computed(() => {
  const tab = activeTab.value;
  if (tab !== "0" && tab !== "3" && tab !== "全部") return false;
  return canAliSelectedCommand.value;
});

/** 选中案件撤回：仅「已推送」「全部」Tab 且已选案件时可点 */
const canAliSelectedRevokeCommand = computed(() => {
  const tab = activeTab.value;
  if (tab !== "1" && tab !== "全部") return false;
  return canAliSelectedCommand.value;
});

// 单案操作是否禁用（只有选中1条数据时才可用）
const singleCaseDisabled = computed(() => {
  return caseIds.value.length !== 1;
});

// 减免登记是否禁用（需要选中1条数据且reductionFlag为true）
const reductionDisabled = computed(() => {
  return caseIds.value.length !== 1 || !selectedArr.value[0]?.reductionFlag;
});

const timer = ref(null); // 统计接口防抖计时器
let statisticsRequestSeq = 0;

// 勾选案件汇总统计
const statistics = ref({
  totalClientMoney: 0,
  caseNum: 0,
  totalRemainingClaims: 0,
  residualDebtPrincipal: 0,
});

function clearStaticTimer() {
  if (timer.value != null) {
    clearTimeout(timer.value);
    timer.value = null;
  }
}

function resetStatistics() {
  statistics.value = {
    totalClientMoney: 0,
    caseNum: 0,
    totalRemainingClaims: 0,
    residualDebtPrincipal: 0,
  };
}

function invalidateStatisticsRequest() {
  statisticsRequestSeq++;
  clearStaticTimer();
}

// 选中的案件信息（用于减免申请弹框）
const selectedCaseInfo = ref({});

const settleState = ref([]); // 还款状态筛选
const activeTab = ref("0"); // 当前推送状态 Tab

// 列显隐信息
const columns = ref([
  { key: 0, label: "案件ID", visible: true },
  { key: 29, label: "工单类型", visible: true },
  { key: 1, label: "借据号", visible: true },
  { key: 2, label: "分配状态", visible: true },
  { key: 3, label: "结清状态", visible: true },
  { key: 4, label: "是否分配到处置人员", visible: true },
  { key: 5, label: "产品类型", visible: true },
  { key: 6, label: "资产包名称", visible: true },
  { key: 7, label: "委案批次号", visible: true },
  { key: 8, label: "机构类别", visible: true },
  { key: 9, label: "机构名称", visible: true },
  { key: 10, label: "员工工号", visible: true },
  { key: 11, label: "姓名", visible: true },
  { key: 12, label: "证件类型", visible: true },
  { key: 13, label: "证件号码【户籍地】", visible: true },
  { key: 14, label: "手机号码", visible: true },
  { key: 15, label: "债权总金额", visible: true },
  { key: 16, label: "债权本金", visible: true },
  { key: 17, label: "实际逾期天数", visible: true },
  { key: 18, label: "剩余应还债权总额", visible: true },
  { key: 19, label: "剩余债权本金", visible: true },
  { key: 20, label: "账期", visible: true },
  { key: 21, label: "跟进状态", visible: true },
  { key: 22, label: "结清时间", visible: true },
  { key: 23, label: "委案天数", visible: true },
  { key: 24, label: "委案日期", visible: true },
  { key: 25, label: "退案日期", visible: true },
  { key: 26, label: "承诺客户", visible: true },
  { key: 27, label: "停催类型", visible: true },
  { key: 28, label: "账龄", visible: true },
  { key: 29, label: "还款状态", visible: true },
  { key: 30, label: "第三方案件逾期状态", visible: true },
  { key: 31, label: "第三方案件逾期天数", visible: true },
]);

//还款状态、产品类型、省份筛、委案团队选下拉框
const settlementStatus = [
  { label: "未还款", value: 0 },
  { label: "部分还款", value: 1 },
  { label: "结清还款", value: 2 },
];
const thirdOverdueStatusOptions = [
  { label: "未逾期", value: "0" },
  { label: "逾期", value: "1" },
];
const productType = ref([]);
const provinceScreening = ref([]);
const caseTeam = ref([]);
//过滤历史委案数据下拉框映射
const filterHistoryData = [
  { label: "是", value: true },
  { label: "否", value: false },
];
//委案时间区间
const entrustingDate = ref([]);

/** 批量操作成功后跳过一次 caseList 勾选恢复 */
const skipRestoreSelection = ref(false);

/** 清空表格勾选、搜索结果全选及底部统计（避免 getList 后 watch 又把行勾回来） */
function clearTableSelection() {
  skipRestoreSelection.value = true;
  invalidateStatisticsRequest();
  isApplyingSelection.value = true;
  caseIds.value = [];
  selectedArr.value = [];
  checkedType.value = [];
  lastCheckedType.value = "";
  queryParams.value.allQuery = false;
  single.value = true;
  checkStatus.value[0].indeterminate = false;
  checkStatus.value[1].indeterminate = false;
  resetStatistics();
  nextTick(() => {
    const table = multipleTableRef.value || proxy.$refs["multipleTableRef"];
    table?.clearSelection?.();
    nextTick(() => {
      isApplyingSelection.value = false;
    });
  });
}

/** 选中推送/撤回弹窗确认成功后：清空勾选并刷新表格 */
function handleSelectDialogSuccess() {
  clearTableSelection();
  queryParams.value.pageNum = 1;
  nextTick(() => {
    getList();
  });
}

/** 获取案件列表 */
function getList() {
  if (queryParams.value.name) {
    queryParams.value.outsourcingTeamId = queryParams.value.name.split(":")[1];
  } else {
    queryParams.value.outsourcingTeamId = undefined;
  }
  // 按 Tab 筛选外部推送状态
  queryParams.value.externalPushStatus =
    activeTab.value == "全部" ? undefined : activeTab.value;
  // 还款状态：有值时转为逗号分隔字符串
  if (
    settleState.value &&
    (Array.isArray(settleState.value) ? settleState.value.length > 0 : true)
  ) {
    queryParams.value.repaymentState = Array.isArray(settleState.value)
      ? settleState.value.join(",")
      : String(settleState.value);
  } else {
    delete queryParams.value.repaymentState;
  }
  loading.value = true;
  let form = proxy.addFieldsRange(queryParams.value, rangfiles);
  if (Array.isArray(form.batchNum)) {
    form.batchNum = String(form.batchNum);
  }
  // 工单类型数组转字符串（单选和多选都传字符串）
  if (Array.isArray(form.ticketType)) {
    form.ticketType = form.ticketType.join(",");
  }



  caseManageList(form)
    .then((res) => {
      caseList.value = res.rows;
      total.value = res.total;
      getStaticForQuery();
    })
    .finally(() => (loading.value = false));
}
/** 跳转案件详情 */
function toDetails(row) {
  const id = String(row?.caseId ?? "").trim();
  if (!/^\d+$/.test(id)) {
    proxy.$modal.msgWarning("案件ID格式不正确，无法打开案件详情");
    return;
  }
  router.push({ path: `/assets/caseManage-details/caseDetails/${id}` });
}

provide("getList", Function, true);

/** 仅首次进入页面拉列表；标签页切回由 keep-alive 缓存，不重复请求 */
onMounted(() => {
  getList();
});

/** 初始化推送状态 Tab 选项 */
function AllocatedStateStr(val) {
  allocation.value = [
    { code: "0", info: "未推送" },
    { code: "1", info: "已推送" },
    { code: "3", info: "推送已撤回" },
    { code: "全部", info: "全部" },
  ];
}

AllocatedStateStr();

/** 获取资产包名称列表 */
function getPackList() {
  selectAllPackageWithId().then((res) => {
    backList.value = res.data || [];
  });
}

getPackList();

/** 资产包多选变更 */
function changePackageName() {
  queryParams.value.packageNameList = packageNameList.value?.toString();
}

/** 委案批次号多选变更 */
function changeEntrusting() {
  queryParams.value.entrustingBatchNums = entrustingList.value?.join(",");
}

//获取还款状态
function getSettlementStatus() {}

//获取产品类型
function getProductType() {
  getProductTypes().then((res) => {
    productType.value = res.data;
  });
}

//获取省份筛选
function getProvince() {
  getProvinces().then((res) => {
    provinceScreening.value = res.data;
  });
}
getProvince();

//获取委案团队
function getCaseTeam() {
  getTeam().then((res) => {
    caseTeam.value = res.data;
  });
}

//获取批次号
function BatchList(val) {
  if (val) {
    getBatchNums().then((res) => {
      batchs.value = res.data;
    });
  }
}

//获取转让方
function OwnerList() {
  getOwners().then((res) => {
    entrusts.value = res.data;
  });
}

//获取机构名称
function getTeamOptions(val) {
  if (!val) return;
  getTeamTree().then((res) => {
    teamOptions.value = res.data;
  });
}

// 排序
function sortChange({ prop, order }) {
  const orderByObj = {
    clientMoney: 1,
    clientResidualPrincipal: 2,
    remainingDue: 4,
    syYhPrincipal: 5,
    clientOverdueDays: 3,
    commissionedDays: 6,
    accountPeriod: 7,
    followUpState: 8,
  };
  let orderBy = orderByObj[prop];
  queryParams.value.sortOrder = order == "ascending" ? 1 : 2;
  queryParams.value.orderBy = orderBy;
  getList();
}

//标签
function LabelList(val) {
  if (!val) {
    return false;
  }
  getLabels().then((res) => {
    tags.value = res.data;
  });
}

// 停催类型
function GetStopTypeList() {
  getStopType().then((res) => {
    stopUrgingTypeOption.value = res.data.map((v) => ({
      code: v,
      info: v,
    }));
  });
}
GetStopTypeList();

/** 获取工单类型下拉 */
function getWorkOrderTypes() {
  getQuestionTypeStates().then((res) => {
    workOrderTypeOptions.value = res.data;
  });
}

function formatThirdOverdueStatus(value) {
  if (value === 0 || value === "0") return "未逾期";
  if (value === 1 || value === "1") return "逾期";
  return value || "-";
}



/** 搜索：校验通过后重置勾选并查询 */
function handleQuery() {
  proxy.$refs["queryRef"].validate((valid) => {
    if (valid) {
      invalidateStatisticsRequest();
      caseIds.value = [];
      selectedArr.value = [];
      checkedType.value = [];
      lastCheckedType.value = "";
      queryParams.value.allQuery = false;
      queryParams.value.pageNum = 1;
      // queryParams.value.entrustingDate1 = entrustingDate.value[0];
      // queryParams.value.entrustingDate2 = entrustingDate.value[1];
      getList();
    }
  });
}

//下载模板
function downTpl() {
  proxy.download(
    "caseManage/case/download/batchOperationTemplate",
    {},
    `tpl_批量操作.xlsx`
  );
}

//还款状态变化时触发查询
function settleStateChange() {
  handleQuery();
}

/** 切换推送状态 Tab 后重新加载列表 */
function tabChange(tabName) {
  if (tabName !== undefined) {
    activeTab.value = tabName;
  }
  invalidateStatisticsRequest();
  isApplyingSelection.value = true;
  checkedType.value = [];
  lastCheckedType.value = "";
  queryParams.value.allQuery = false;
  selectedArr.value = [];
  caseIds.value = [];
  single.value = true;
  nextTick(() => {
    proxy.$refs["multipleTableRef"]?.clearSelection?.();
    nextTick(() => {
      isApplyingSelection.value = false;
    });
    getList();
  });
}

/** 重置查询条件与勾选状态 */
function resetQuery() {
  invalidateStatisticsRequest();
  proxy.$refs["queryRef"].resetFields();
  queryParams.value = {
    pageNum: 1,
    pageSize: 10,
    allQuery: false,
  };
  // entrustingDate.value = [];
  caseIds.value = [];
  settleState.value = [];
  selectedArr.value = [];
  checkedType.value = [];
  lastCheckedType.value = "";
  packageNameList.value = [];
  lawyerOptions.value = [];
  entrustingList.value = [];
  getList();
}

/** 根据当前勾选范围统计债权金额与案件数量（防抖 500ms） */
function getStaticForQuery() {
  const selectionType = checkedType.value[0];
  const isSearchAll = selectionType === "搜索结果全选";
  const selectedIds = caseIds.value.filter((id) => id != null && id !== "");
  const querySnapshot = JSON.parse(JSON.stringify(queryParams.value));

  if (!isSearchAll && selectedIds.length === 0) {
    invalidateStatisticsRequest();
    resetStatistics();
    return;
  }

  const requestSeq = ++statisticsRequestSeq;
  clearStaticTimer();
  const currentTimer = setTimeout(() => {
    let form = JSON.parse(JSON.stringify(querySnapshot));
    if (Array.isArray(form.batchNum)) {
      form.batchNum = String(form.batchNum);
    }
    // 工单类型数组转字符串（单选和多选都传字符串）
    if (Array.isArray(form.ticketType)) {
      form.ticketType = form.ticketType.join(",");
    }

    delete form.pageNum;
    delete form.pageSize;
    form.entrustingBatchNums = form.entrustingBatchNums
      ? String(form.entrustingBatchNums)
      : "";
    let req = proxy.addFieldsRange(form, rangfiles);

    if (!isSearchAll) {
      req = {
        caseIds: selectedIds,
      };
    }

    // 转换 caseIds 参数为数组格式
    const requestParams = { ...req };
    if (requestParams.caseIds && typeof requestParams.caseIds === "string") {
      requestParams.caseIds = requestParams.caseIds
        .split(",")
        .filter((id) => id.trim());
    }

    getCaseCount(requestParams)
      .then((res) => {
        if (requestSeq !== statisticsRequestSeq) return;
        statistics.value = res.data;
      })
      .catch(() => {
        /* 离开页面或参数不完整时忽略，避免 Uncaught (in promise) */
      })
      .finally(() => {
        if (timer.value === currentTimer) {
          timer.value = null;
        }
      });
  }, 500);
  timer.value = currentTimer;
}

onUnmounted(() => {
  invalidateStatisticsRequest();
});
watch(
  () => queryParams.value.pageSize,
  () => {
    invalidateStatisticsRequest();
    isApplyingSelection.value = true;
    caseIds.value = [];
    selectedArr.value = [];
    checkedType.value = [];
    lastCheckedType.value = "";
    queryParams.value.allQuery = false;
    single.value = true;
    resetStatistics();
    nextTick(() => {
      multipleTableRef.value?.clearSelection?.();
      nextTick(() => {
        isApplyingSelection.value = false;
      });
    });
  }
);

// 列表刷新后恢复勾选状态（含搜索结果全选）；无勾选时不恢复
watch(caseList, (newval) => {
  if (skipRestoreSelection.value) {
    skipRestoreSelection.value = false;
    return;
  }
  if (!newval?.length) return;
  if (queryParams.value.allQuery) {
    isApplyingSelection.value = true;
    queryParams.value.allQuery = false;
    nextTick(() => {
      selectTable().finally(() => {
        queryParams.value.allQuery = true;
        nextTick(() => {
          isApplyingSelection.value = false;
        });
      });
    });
    return;
  }
  if (!caseIds.value?.length) return;
  nextTick(() => {
    caseList.value?.forEach((item) => {
      if (caseIds.value?.includes(item.caseId)) {
        proxy.$refs["multipleTableRef"]?.toggleRowSelection(item, true);
      }
    });
  });
});

// 勾选变化时合并 caseIds 并更新统计
watch([selectedArr, checkedType], (newval) => {
  if (isApplyingSelection.value) return;
  nextTick(() => {
    if (isApplyingSelection.value) return;
    let select = newval[0];
    let type = newval[1][0];
    let pageIds = select.map((item) => item.caseId).filter((item) => item);
    if (type === "搜索结果全选") {
      caseIds.value = [];
      single.value = false;
      getStaticForQuery();
      return;
    }
    // 合并跨页已选案件 ID
    let caseTableIds = caseList.value.map((item) => item.caseId);
    caseIds.value = caseIds.value.filter(
      (item) => !caseTableIds.includes(item)
    );
    caseIds.value = [...new Set([...caseIds.value, ...pageIds])];
    single.value = !(caseIds.value?.length > 0);
    if (type === "本页选中" || caseIds.value?.length > 0) {
      getStaticForQuery();
    } else if (type === "搜索结果全选") {
      getStaticForQuery();
    } else {
      invalidateStatisticsRequest();
      resetStatistics();
    }
  });
});

/** 勾选当前页全部行（搜索结果全选时使用） */
function selectTable() {
  return new Promise((reslove, reject) => {
    try {
      caseList.value.map((item, index) => {
        multipleTableRef.value.toggleRowSelection(item, true);
      });
      reslove(true);
    } catch (error) {
      reject(error);
    }
  });
}

/** 切换本页选中 / 搜索结果全选 */
function checkedTypeChange(val) {
  const selectedType =
    val.length > 1
      ? val.find((item) => item !== lastCheckedType.value) || val[val.length - 1]
      : val[0];
  checkedType.value = selectedType ? [selectedType] : [];
  lastCheckedType.value = selectedType || "";

  if (checkedType.value.length === 0) {
    invalidateStatisticsRequest();
    isApplyingSelection.value = true;
    multipleTableRef.value?.clearSelection?.();
    checkStatus.value[0].indeterminate = false;
    caseIds.value = [];
    selectedArr.value = [];
    single.value = true;
    queryParams.value.allQuery = false;
    resetStatistics();
    nextTick(() => {
      isApplyingSelection.value = false;
    });
  } else if (checkedType.value[0] === "本页选中") {
    invalidateStatisticsRequest();
    isApplyingSelection.value = true;
    queryParams.value.allQuery = false;
    caseIds.value = [];
    selectedArr.value = [];
    multipleTableRef.value?.clearSelection?.();
    caseList.value.forEach((item) => {
      multipleTableRef.value?.toggleRowSelection(item, true);
    });
    caseIds.value = caseList.value
      .map((item) => item.caseId)
      .filter((id) => id != null && id !== "");
    selectedArr.value = [...caseList.value];
    single.value = false;
    getStaticForQuery();
    nextTick(() => {
      isApplyingSelection.value = false;
    });
  } else {
    invalidateStatisticsRequest();
    isApplyingSelection.value = true;
    caseIds.value = [];
    queryParams.value.allQuery = false;
    caseList.value.forEach((item) => {
      multipleTableRef.value?.toggleRowSelection(item, true);
    });
    selectedArr.value = [...caseList.value];
    single.value = false;
    queryParams.value.allQuery = true;
    getStaticForQuery();
    nextTick(() => {
      isApplyingSelection.value = false;
    });
  }
  if (checkedType.value[0] == "搜索结果全选") {
    checkStatus.value[0].indeterminate = false;
    queryParams.value.allQuery = true;
    single.value = false;
  } else if (checkedType.value[0] !== "本页选中") {
    queryParams.value.allQuery = false;
  }
}

/** 表格行勾选变化 */
function handleSelectionChange(selection) {
  if (isApplyingSelection.value) return;
  selectedArr.value = selection;
  if (checkedType.value[0] != "搜索结果全选") {
    if (
      caseList.value?.length > 0 &&
      selectedArr.value.length == caseList.value.length
    ) {
      checkedType.value[0] = "本页选中";
      lastCheckedType.value = "本页选中";
    } else {
      checkedType.value = [];
      lastCheckedType.value = "";
    }
    const caseTableIds = caseList.value.map((item) => item.caseId);
    const pageIds = selectedArr.value
      .map((item) => item.caseId)
      .filter((id) => id != null && id !== "");
    const offPageIds = caseIds.value.filter((id) => !caseTableIds.includes(id));
    caseIds.value = [...new Set([...offPageIds, ...pageIds])];
    single.value = caseIds.value.length === 0;
  }
}

/** 搜索结果全选时禁用行内复选框 */
function checkSelectable(row, index) {
  return !queryParams.value.allQuery;
}

//动态设置宽度
function getWidth(key, list) {
  //获取指定列
  let arr = list.map((item) => {
    return item[key];
  });
  let max_width = getMaxLength(arr);
  return max_width + 80 + "px";
}

//获取最长的内容
function getMaxLength(arr) {
  return arr.reduce((acc, item) => {
    if (item) {
      let calcLen = getTextWidth(item);
      if (acc < calcLen) {
        acc = calcLen;
      }
    }
    return acc;
  }, 0);
}

// 计算内容所占宽度
function getTextWidth(str) {
  let width = 0;
  let html = document.createElement("span");
  html.innerText = str;
  html.className = "getTextWidth";
  document.querySelector("body").appendChild(html);
  width = document.querySelector(".getTextWidth").offsetWidth;
  document.querySelector(".getTextWidth").remove();
  return width;
}

//结清状态
function settlementStatusFor(row) {
  return ["未结清", "已结清"][row.settlementStatus];
}

//还款状态
function formatRepaymentState(state) {
  const stateMap = {
    0: "未还款",
    1: "部分还款",
    2: "结清还款",
    null: "未还款",
  };

  return stateMap[state] || stateMap["null"];
}

/** 打开标签案件弹窗 */
function openLabelCase() {
  let data = {};
  if (checkedType.value[0] == "本页选中" || caseIds.value.length > 0) {
    data.caseIds = caseIds.value;
  } else {
    data.queryParams = proxy.addFieldsRange(queryParams.value, rangfiles);
    if (Array.isArray(data.queryParams.batchNum)) {
      data.queryParams.batchNumArr = data.queryParams.batchNum;
      data.queryParams.batchNum = undefined;
    }
    form.entrustingBatchNums = form.entrustingBatchNums
      ? String(form.entrustingBatchNums)
      : "";
    // 工单类型数组转字符串（单选和多选都传字符串）
    if (Array.isArray(data.queryParams.ticketType)) {
      data.queryParams.ticketType = data.queryParams.ticketType.join(",");
    }
  }
  proxy.$refs["labelCaseRef"].opendialog(data);
}

/** 查看分期计划 */
function openInstallmentPlan(row) {
  proxy.$refs["installmentPlanRef"].opendialog(row.caseId);
}

/** 打开导出案件弹窗 */
function handleExport() {
  proxy.$refs["exportdialogRef"].opendialog();
}

function buildAliQueryForm() {
  const form = proxy.addFieldsRange(queryParams.value, rangfiles);
  if (Array.isArray(form.batchNum)) {
    form.batchNum = String(form.batchNum);
  }
  if (Array.isArray(form.ticketType)) {
    form.ticketType = form.ticketType.join(",");
  }
  form.entrustingBatchNums = form.entrustingBatchNums
    ? String(form.entrustingBatchNums)
    : "";
  delete form.pageNum;
  delete form.pageSize;
  return form;
}

/** 选中推送：select/validate 请求体 */
function buildSelectPushPayload() {
  if (checkedType.value[0] === "搜索结果全选") {
    return {
      queryParams: {
        allQuery: true,
        ...buildAliQueryForm(),
      },
    };
  }
  return {
    caseIds: caseIds.value,
  };
}

/** 构建选中/全选案件的请求参数（撤回等沿用原结构） */
function buildAliOperationRequestData() {
  if (checkedType.value[0] === "搜索结果全选") {
    return {
      allQuery: true,
      queryParams: buildAliQueryForm(),
    };
  }
  return {
    queryParams: {
      caseIds: caseIds.value,
    },
  };
}

/** 推送至阿里下拉 */
function handlePushCommand(command) {
  const actions = {
    selected: () => handlePushToAli(),
    import: () => proxy.$refs["importPushAliDrawerRef"]?.open(),
  };
  actions[command]?.();
}

/** 导入推送完成：前往推送记录（案件推送 Tab → pushRecord） */
function handleImportPushGoRecord() {
  router.push({ path: "/assets/alipush/pushAndRecall", query: { type: "push" } });
}

/** 导入撤回完成：前往撤回记录（案件撤回 Tab → revokeRecord） */
function handleImportRevokeGoRecord() {
  router.push({ path: "/assets/alipush/pushAndRecall", query: { type: "revoke" } });
}

/** 撤回案件下拉 */
function handleRevokeCommand(command) {
  const actions = {
    selected: () => handleRevokePushToAli(),
    import: () => proxy.$refs["importRecallAliDrawerRef"]?.open(),
  };
  actions[command]?.();
}

/** 将选中案件推送至阿里（先弹出确认与预估信息） */
function handlePushToAli() {
  const tab = activeTab.value;
  if (tab !== "0" && tab !== "3" && tab !== "全部") {
    return;
  }
  const isSearchAll = checkedType.value[0] === "搜索结果全选";
  if (!isSearchAll && caseIds.value.length === 0) {
    proxy.$modal.msgWarning("请选择要推送的案件");
    return;
  }
  proxy.$refs["selectedPushDialogRef"]?.opendialog(buildSelectPushPayload());
}

/** 将选中案件从阿里撤回（打开三步撤回抽屉） */
function handleRevokePushToAli() {
  const tab = activeTab.value;
  if (tab !== "1" && tab !== "全部") {
    return;
  }
  const isSearchAll = checkedType.value[0] === "搜索结果全选";
  if (!isSearchAll && caseIds.value.length === 0) {
    proxy.$modal.msgWarning("请选择要撤回的案件");
    return;
  }
  proxy.$refs["selectedRecallDialogRef"]?.opendialog(buildSelectPushPayload());
}

/** 查看案件分配历史 */
function openHistory(row) {
  proxy.$refs["historyRef"].opendialog(row.caseId);
}

/** 传给子组件的查询参数（日期区间、批次号、工单类型等格式化） */
function propData(query) {
  let form = proxy.addFieldsRange(query, rangfiles);
  if (Array.isArray(form.batchNum)) {
    form.batchNum = String(form.batchNum);
  }
  // 工单类型数组转字符串（单选和多选都传字符串）
  if (Array.isArray(form.ticketType)) {
    form.ticketType = form.ticketType.join(",");
  }
  form.entrustingBatchNums = form.entrustingBatchNums
    ? String(form.entrustingBatchNums)
    : "";
  return form;
}
//获取委案批次号
getBatchOption();
function getBatchOption() {
  getEntrustingCaseBatchNums().then((res) => {
    batchOption.value = res.data;
  });
}

//机构类别下拉
selectDictData().then((res) => {
  categoryOptions.value = res.data;
});

function handlesCommand(command) {
  command.func(command.data);
}
</script>

<style lang="scss" scoped>
/* 工具栏行：取消绝对定位，避免与导出按钮重叠 */
.ali-push-toolbar-row {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  min-height: 32px;

  :deep(.top-right-btn) {
    position: static;
    right: auto;
  }
}

.ali-push-action-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
}

/* 导出按钮靠右 */
.ali-push-export-btn {
  margin-left: auto;
}

.form-content {
  overflow: hidden;
}

.h-50 {
  height: 50px;
}

.h-auto {
  height: auto !important;
}

.text-flex {
  display: inline-flex;
  align-items: center;
  height: 32px;
  font-size: 14px;
  font-weight: 500;
}

.text-flex .text-danger {
  font-weight: 600;
  font-size: 16px;
  line-height: 20px;
}

/* 表头问号提示（与 CaseSelectionHintTooltip 内样式一致） */
.hint-item {
  font-size: 18px;
  cursor: pointer;
}

.info-tip {
  border: unset;
}

:deep(.el-table__header-wrapper .el-checkbox) {
  display: none;
}

.table-title-question {
  display: inline-block;
  margin-left: 5px;
  color: var(--theme);
}
</style>

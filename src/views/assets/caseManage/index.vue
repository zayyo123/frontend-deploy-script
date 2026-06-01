<template>
  <div class="app-container">
    <el-form
      class="form-content h-50"
      :class="{ 'h-auto': showSearch }"
      :model="queryParams"
      ref="queryRef"
      :rules="rules"
      inline
      label-width="130px"
    >
      <el-form-item label="案件ID" prop="caseIdsStr">
        <el-input
          v-model="queryParams.caseId"
          placeholder="请输入案件ID，多个用英文逗号分隔"
          clearable
          style="width: 320px"
          @blur="handleCaseIdInput"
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
            oninput="value = value.replace(/[^\d.]/g, '')"
          />
          <span>—</span>
          <el-input
            v-model="queryParams.loanPrincipal2"
            style="width: 48%"
            placeholder="最高值"
            clearable
            oninput="value = value.replace(/[^\d.]/g, '')"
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
            :key="item"
            :label="item"
            :value="item"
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
            oninput="value = value.replace(/[^\d.]/g, '')"
          />
          <span>—</span>
          <el-input
            v-model="queryParams.entrustMoney2"
            style="width: 48%"
            placeholder="最高值"
            clearable
            oninput="value = value.replace(/[^\d.]/g, '')"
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
      <el-form-item label="省份筛选" prop="censusRegion">
        <el-cascader
          @focus="getProvince"
          v-model="registerList"
          :options="areaOptions"
          :props="cascaderProps"
          collapse-tags
          collapse-tags-tooltip
          filterable
          :reserve-keyword="false"
          clearable
          placeholder="请选择省 / 市 / 区（可输入搜索）"
          style="width: 320px"
          :max-collapse-tags="2"
          @change="changeProvince"
        >
        <template #header>
          <el-checkbox
            v-model="checkAll"
            :indeterminate="indeterminate"
            @change="handleCheckAll"
          >
            全选
          </el-checkbox>
        </template>
      </el-cascader>
      </el-form-item>
      <el-form-item label="户籍地法院" prop="clientCensusCourt">
        <el-input
          v-model="queryParams.clientCensusCourt"
          placeholder="请输入户籍地法院"
          clearable
          style="width: 320px"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="实际逾期天数">
        <div class="range-area" style="width: 320px">
          <el-input v-model="queryParams.clientOverdueDays1" clearable />
          <span>-</span>
          <el-input v-model="queryParams.clientOverdueDays2" clearable />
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

      <el-form-item label="是否失信被执行人" prop="isDishonest">
        <el-select
          v-model="queryParams.isDishonest"
          placeholder="请选择"
          clearable
          :reserve-keyword="false"
          style="width: 320px"
        >
          <el-option label="是" value="是" />
          <el-option label="否" value="否" />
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
      <el-form-item label="剩余债权本金">
        <div class="range-area" style="width: 320px">
          <el-input v-model="queryParams.syYhPrincipal1" clearable />
          <span>-</span>
          <el-input v-model="queryParams.syYhPrincipal2" clearable />
        </div>
      </el-form-item>
    </el-form>

    <div class="text-center">
      <el-button type="primary" icon="Search" @click="handleQuery"
        >搜索
      </el-button>
      <el-button icon="Refresh" @click="resetQuery">重置</el-button>
    </div>

    <el-row class="mb10 mt10 h32">
      <el-button
        v-if="checkPermi(['case:manage:recovery'])"
        plain
        :disabled="single"
        @click="opendialog({ type: 0 })"
        >回收案件
      </el-button>
      <el-button
        v-hasPermi="['case:manage:stay']"
        plain
        :disabled="single"
        type="success"
        @click="opendialog({ type: 2 })"
        >留案</el-button
      >

      <el-dropdown class="ml10 mr10" @command="handleCommand">
        <el-button type="danger" plain>
          停催操作<el-icon class="el-icon--right"><arrow-down /></el-icon>
        </el-button>
        <template #dropdown>
          <el-dropdown-menu>
            <el-dropdown-item
              command="0"
              v-hasPermi="['case:manage:stop']"
              :disabled="single"
              >批量停催（需勾选）</el-dropdown-item
            >
            <el-dropdown-item command="1">模版停催</el-dropdown-item>
            <el-dropdown-item
              command="2"
              v-if="checkPermi(['case:manage:recover'])"
              :disabled="single"
              >批量恢复（需勾选）</el-dropdown-item
            >
            <el-dropdown-item command="3">模版恢复</el-dropdown-item>
          </el-dropdown-menu>
        </template>
      </el-dropdown>
      <!-- <el-button v-hasPermi="['case:manage:stop']" plain :disabled="single" type="info"
        @click="opendialog({ type: 3 })">停催</el-button>
      <el-button v-if="checkPermi(['case:manage:recover'])" plain :disabled="single" type="warning"
        @click="opendialog({ type: 4 })">恢复案件</el-button> -->
      <el-button
        v-hasPermi="['case:manage:tag']"
        plain
        :disabled="single"
        type="danger"
        @click="openLabelCase"
        >标签案件
      </el-button>
      <el-dropdown
        v-hasPermi="['case:manage:single:operation']"
        class="ml10"
        @command="handleSingleCaseCommand"
      >
        <el-button type="primary" :disabled="singleCaseDisabled">
          单案自主操作<el-icon class="el-icon--right"><arrow-down /></el-icon>
        </el-button>
        <template #dropdown>
          <el-dropdown-menu>
            <el-dropdown-item command="payment" :disabled="singleCaseDisabled"
              >回款登记</el-dropdown-item
            >
            <el-dropdown-item command="reduction" :disabled="reductionDisabled"
              >减免登记</el-dropdown-item
            >
            <el-dropdown-item command="material" :disabled="singleCaseDisabled"
              >资料申请</el-dropdown-item
            >
          </el-dropdown-menu>
        </template>
      </el-dropdown>

      <right-toolbar
        v-model:showSearch="showSearch"
        :columns="columns"
        @queryTable="getList"
      ></right-toolbar>
    </el-row>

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

      <el-tooltip effect="light" placement="bottom-start">
        <div>
          <svg-icon class="hint-item text-warning" icon-class="question" />
        </div>
        <template #content>
          <div class="info-tip">
            <el-icon class="info-tip-icon" :size="16">
              <warning-filled />
            </el-icon>
            <div>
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
                <span
                  class="text-danger"
                  @click="downTpl"
                  style="cursor: pointer"
                  >案件批量操作模板</span
                >
              </p>
            </div>
          </div>
        </template>
      </el-tooltip>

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

    <el-row class="mb10">
      <el-dropdown
        v-hasPermi="['case:manage:division:pre']"
        class="mr10"
        @command="openPreDivisionDialog"
      >
        <el-button type="primary" plain>
          放入预分案池<el-icon class="el-icon--right"><arrow-down /></el-icon>
        </el-button>
        <template #dropdown>
          <el-dropdown-menu>
            <el-dropdown-item command="pre" :disabled="single"
              >放入预分案池</el-dropdown-item
            >
            <el-dropdown-item command="preTemplate"
              >模板导入预分案池</el-dropdown-item
            >
          </el-dropdown-menu>
        </template>
      </el-dropdown>
      <el-button
        v-hasPermi="['case:manage:division:fast']"
        plain
        :disabled="single"
        @click="toFast"
        >快速分案
      </el-button>
      <el-button
        v-hasPermi="['case:manage:division:rule']"
        plain
        :disabled="single"
        type="primary"
        @click="toRules"
      >
        规则分案
      </el-button>
      <el-button
        v-hasPermi="['case:manage:division:tpl']"
        plain
        type="info"
        @click="openTpldivision"
        >模板分案
      </el-button>
      <div class="top-right-btn">
        <el-button
          v-hasPermi="['case:manage:update:dishonest']"
          plain
          type="warning"
          @click="openUpdateDishonestExecutor"
          >更新失信执行人
        </el-button>
        <el-button
          v-hasPermi="['case:manage:division:joint']"
          plain
          type="success"
          @click="tojointDebt"
          >共债分案
        </el-button>
        <el-button
          v-hasPermi="['case:manage:batchandle']"
          plain
          type="warning"
          @click="caseBatchHandle"
          >案件批量操作
        </el-button>
        <el-dropdown
          v-hasPermi="['case:manage:export:file']"
          class="ml10"
          @command="handleExport"
        >
          <el-button plain type="danger">
            导出文件
            <el-icon class="el-icon--right">
              <arrow-down />
            </el-icon>
          </el-button>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item command="0"
                >导出案件（需选择案件）</el-dropdown-item
              >
              <el-dropdown-item command="1"
                >导出催记（需选择案件）</el-dropdown-item
              >
              <el-dropdown-item command="2">导出分案历史</el-dropdown-item>
              <el-dropdown-item command="3"
                >导出案件（按批次）</el-dropdown-item
              >
              <el-dropdown-item command="4"
                >导出催记（按批次）</el-dropdown-item
              >
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </div>
    </el-row>

    <el-tabs class="mb8" v-model="activeTab" @tab-click="tabChange">
      <el-tab-pane
        v-for="item in allocation"
        :key="item.code"
        :label="item.info"
        :name="item.code"
      >
      </el-tab-pane>
    </el-tabs>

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
        label="合同号"
        align="center"
        key="ycContractNo"
        prop="ycContractNo"
        width="170px"
        v-if="columns[35].visible"
        show-overflow-tooltip
      />
      <el-table-column
        label="工单类型"
        align="center"
        key="ticketType"
        prop="ticketType"
        width="120px"
        v-if="columns[33].visible"
        show-overflow-tooltip
      />
      <el-table-column
        label="承诺客户"
        align="center"
        key="promiseCustomers"
        prop="promiseCustomers"
        width="80px"
        v-if="columns[30].visible"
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
        v-if="columns[31].visible"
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
        v-if="columns[33].visible"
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
        label="证件号码"
        align="center"
        key="clientIdcard"
        prop="clientIdcard"
        v-if="columns[13].visible"
        width="180"
      />
      <el-table-column
        label="户籍省"
        align="center"
        key="clientCensusProvince"
        prop="clientCensusProvince"
        v-if="columns[14].visible"
        min-width="120"
      />
      <el-table-column
        label="户籍市"
        align="center"
        key="clientCensusCity"
        prop="clientCensusCity"
        v-if="columns[15].visible"
        min-width="120"
      />
      <el-table-column
        label="户籍区"
        align="center"
        key="clientCensusArea"
        prop="clientCensusArea"
        v-if="columns[16].visible"
        min-width="120"
      />
      <el-table-column
        label="手机号码"
        width="110"
        align="center"
        key="clientPhone"
        prop="clientPhone"
        v-if="columns[17].visible"
      />
      <el-table-column
        label="户籍地法院"
        min-width="140"
        align="center"
        key="clientCensusCourt"
        prop="clientCensusCourt"
        v-if="columns[18].visible"
      />
      <el-table-column
        label="债权总金额"
        align="center"
        key="clientMoney"
        prop="clientMoney"
        sortable="clientMoney"
        width="180"
        v-if="columns[19].visible"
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
        v-if="columns[20].visible"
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
        v-if="columns[21].visible"
      />
      <el-table-column
        label="剩余应还债权总额"
        align="center"
        key="remainingDue"
        prop="remainingDue"
        sortable="remainingDue"
        width="190px"
        v-if="columns[22].visible"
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
        v-if="columns[23].visible"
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
        v-if="columns[24].visible"
      />
      <el-table-column
        label="账龄"
        width="100"
        align="center"
        key="accountPeriodNum"
        prop="accountPeriodNum"
        sortable="accountPeriodNum"
        v-if="columns[32].visible"
      />
      <el-table-column
        label="跟进状态"
        min-width="120"
        align="center"
        key="followUpState"
        prop="followUpState"
        sortable="followUpState"
        width="100"
        v-if="columns[25].visible"
      />
      <el-table-column
        label="结清时间"
        align="center"
        key="clearDate"
        prop="clearDate"
        :width="160"
        v-if="columns[26].visible"
      />
      <el-table-column
        label="委案天数"
        min-width="120"
        align="center"
        key="commissionedDays"
        :width="100"
        prop="commissionedDays"
        sortable="commissionedDays"
        v-if="columns[27].visible"
      />
      <el-table-column
        label="委案日期"
        align="center"
        key="entrustingCaseDate"
        prop="entrustingCaseDate"
        v-if="columns[28].visible"
        width="100"
      />
      <el-table-column
        label="退案日期"
        align="center"
        key="returnCaseDate"
        prop="returnCaseDate"
        v-if="columns[29].visible"
        width="100"
      />
      <el-table-column
        label="是否失信被执行人"
        align="center"
        key="isDishonest"
        prop="isDishonest"
        v-if="columns[34].visible"
        width="120"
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
                  v-if="checkPermi(['case:manage:startworkorder'])"
                  :command="{ data: row, func: launchWork }"
                  >发起工单
                </el-dropdown-item>
                <el-dropdown-item
                  v-if="checkPermi(['case:manage:allocationHistory'])"
                  :command="{ data: row, func: openHistory }"
                  >分配历史
                </el-dropdown-item>
                <el-dropdown-item
                  v-if="
                    row.caseStateStr == '停催' &&
                    checkPermi(['case:manage:recover'])
                  "
                  :command="{ data: { type: 4, row: row }, func: opendialog }"
                >
                  恢复案件
                </el-dropdown-item>
                <el-dropdown-item
                  v-if="checkPermi(['case:manage:caseHistory'])"
                  :command="{ data: row, func: openCaseHistory }"
                  >历史持案
                </el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </template>
      </el-table-column>
    </el-table>

    <pagination
      v-show="total > 0"
      :total="total"
      v-model:page="queryParams.pageNum"
      v-model:limit="queryParams.pageSize"
      @pagination="getList"
    />

    <!-- 案件操作 -->
    <handleDialog
      :checkedType="checkedType[0]"
      :caseIds="caseIds"
      :selected="selectedArr"
      :query="propData(queryParams)"
      ref="handleDialogRef"
      @querylist="getList"
    />

    <!-- 标签案件 -->
    <labelCaseVue ref="labelCaseRef" @getList="getList" />

    <!-- 发起工单 -->
    <workorder ref="workorderRef" @getList="getList" />

    <!-- 案件分配历史 -->
    <history ref="historyRef" />

    <!-- 导出案件 -->
    <exportDialog
      :query="propData(queryParams)"
      :caseIds="caseIds"
      :checkedType="checkedType[0]"
      ref="exportdialogRef"
    />

    <!-- 模板分案 -->
    <tplDivision ref="tpldivisionRef" @querylist="getList" />

    <!-- 批量停催 -->
    <batchStopurging
      ref="batchStopurgingRef"
      :checkedType="checkedType[0]"
      :caseIds="caseIds"
      :selected="selectedArr"
      :query="propData(queryParams)"
      @querylist="getList"
    />

    <!-- 模版停催 -->
    <templateStopped ref="templateStoppedRef" @querylist="getList" />

    <!-- 模版恢复 -->
    <templateRestoration ref="templateRestorationRef" @querylist="getList" />

    <!-- 回款登记 -->
    <payment ref="paymentRef" @getcaseDetailInfo="getList" />

    <!-- 减免申请 -->
    <reduction
      ref="reductionRef"
      :infoLoan="selectedCaseInfo"
      @getDetails="getList"
    />

    <!-- 资料申请 -->
    <applyData ref="applyDataRef" />

    <!-- 更新失信执行人 -->
    <UpdateDishonestExecutorDrawer v-model="updateDishonestExecutorVisible" />
    <!-- 模板导入预分案池抽屉 -->
    <templateImportPreDivision ref="templateImportPreDivisionRef" />

    <!-- 历史持案 -->
    <caseHistoryDrawer ref="caseHistoryDrawerRef" />
  </div>
</template>

<script setup name="CaseManage">
import { getEntrustingCaseBatchNums } from "@/api/assets/caseApprove/allocated";
import handleDialog from "./dialogIndex/handleDialog.vue";
import labelCaseVue from "./dialogIndex/labelCase.vue";
import caseLabel from "@/components/CaseLabel/index.vue";
import workorder from "@/views/service/openCaseWork/dialogIndex/workorder.vue";
import history from "./dialogIndex/history.vue";
import caseHistoryDrawer from "./drawer/caseHistoryDrawer.vue";
import exportDialog from "./dialogIndex/exportDialog.vue";
import tplDivision from "./dialogIndex/tplDivision.vue";
import batchStopurging from "./dialogIndex/batchStopurging.vue";
import templateStopped from "./dialogIndex/templateStopped.vue";
import templateRestoration from "./dialogIndex/templateRestoration.vue";
import payment from "./dialogIndex/payment.vue";
import reduction from "./dialogIndex/reduction.vue";
import applyData from "./dialogIndex/applyData.vue";
import UpdateDishonestExecutorDrawer from "./drawer/UpdateDishonestExecutorDrawer.vue";
import templateImportPreDivision from "./dialogIndex/templateImportPreDivision.vue";
import { blobToOriginalData } from "@/utils/common";
import {
  caseManageList,
  getAllocatedState,
  getBatchNums,
  getOwners,
  getLabels,
  getCaseCount,
  getCityOptions,
  getProductTypes,
  getTeam,
  getStopType,
  getQuestionTypeStates,
  addPool,
  importPreAllocation,
} from "@/api/assets/casemanage.js";
import { getTeamTree, selectDictData } from "@/api/team/team";
import { getPackName } from "@/api/assets/asset/asset";
import { checkPermi } from "@/utils/permission";
import { numFilter } from "@/utils/common";
import { ElMessageBox, ElMessage } from "element-plus";

const router = useRouter();
const { proxy } = getCurrentInstance();
const loading = ref(false);
const total = ref(0);
const registerList = ref([]);
let ruleResult = false; //是否存在规则
const checkAll = ref(false);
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

const categoryOptions = ref([]);
const lawyerOptions = ref([]);

const data = reactive({
  queryParams: {
    pageNum: 1,
    pageSize: 50,
    allQuery: false, // 是否搜索结果全选
    ticketType: [], // 工单类型列表
    isDishonest: "", // 是否失信被执行人
  },
});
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

const allocation = ref([]);
const batchs = ref([]);
const entrusts = ref([]);
const teamOptions = ref([]);
const tags = ref([]);
const backList = ref([]);
const packageNameList = ref([]);
const entrustingList = ref([]);
const batchOption = ref([]);
const stopUrgingTypeOption = ref([]);
const workOrderTypeOptions = ref([]);

const showSearch = ref(false);

const caseList = ref([]);
const multipleTableRef = ref();
const checkedType = ref([]);
const checkStatus = ref([
  { label: "本页选中", is_settle: "1", indeterminate: false },
  { label: "搜索结果全选", is_settle: "2", indeterminate: false },
]);
const caseIds = ref([]); //列表选中id集合
const single = ref(true); //是否可操作
const selectedArr = ref([]); //列表选中集合

// 单案操作是否禁用（只有选中1条数据时才可用）
const singleCaseDisabled = computed(() => {
  return caseIds.value.length !== 1;
});

// 减免登记是否禁用（需要选中1条数据且reductionFlag为true）
const reductionDisabled = computed(() => {
  return caseIds.value.length !== 1 || !selectedArr.value[0]?.reductionFlag;
});

const timer = ref(null); //计时器

const statistics = ref({
  totalClientMoney: 0,
  caseNum: 0,
  totalRemainingClaims: 0,
  residualDebtPrincipal: 0,
});

// 选中的案件信息（用于减免申请弹框）
const selectedCaseInfo = ref({});

const settleState = ref([]);
const activeTab = ref("0");

// 更新失信执行人抽屉显示状态
const updateDishonestExecutorVisible = ref(false);

// 列显隐信息
const columns = ref([
  { key: 0, label: "案件ID", visible: true },
  { key: 31, label: "合同号", visible: true },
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
  { key: 13, label: "证件号码", visible: true },
  { key: 14, label: "户籍省", visible: true },
  { key: 15, label: "户籍市", visible: true },
  { key: 16, label: "户籍区", visible: true },
  { key: 17, label: "手机号码", visible: true },
  { key: 18, label: "户籍地法院", visible: true },
  { key: 19, label: "债权总金额", visible: true },
  { key: 20, label: "债权本金", visible: true },
  { key: 21, label: "实际逾期天数", visible: true },
  { key: 22, label: "剩余应还债权总额", visible: true },
  { key: 23, label: "剩余债权本金", visible: true },
  { key: 24, label: "账期", visible: true },
  { key: 25, label: "跟进状态", visible: true },
  { key: 26, label: "结清时间", visible: true },
  { key: 27, label: "委案天数", visible: true },
  { key: 28, label: "委案日期", visible: true },
  { key: 29, label: "退案日期", visible: true },
  { key: 30, label: "承诺客户", visible: true },
  { key: 31, label: "停催类型", visible: true },
  { key: 32, label: "账龄", visible: true },
  { key: 33, label: "还款状态", visible: true },
  { key: 34, label: "还款状态", visible: true },
  { key: 35, label: "是否失信被执行人", visible: true },
]);

//还款状态、产品类型、省份筛、委案团队选下拉框
const settlementStatus = [
  { label: "未还款", value: 0 },
  { label: "部分还款", value: 1 },
  { label: "结清还款", value: 2 },
];
const productType = ref([]);

const cascaderProps = {
  checkStrictly: true, // 允许选任意层级
  emitPath: true, // 返回完整路径 [省, 市, 区]
  multiple: true,
  value: "label",
  label: "label",
};

const areaNameList = computed(() => {
  return registerList.value
    .map((item) => (Array.isArray(item) ? item.join("/") : String(item || "")))
    .filter(Boolean)
    .join(",");
});

// 省市区三级联动假数据
const areaOptions = ref([]);
const caseTeam = ref([]);
//过滤历史委案数据下拉框映射
const filterHistoryData = [
  { label: "是", value: true },
  { label: "否", value: false },
];
//委案时间区间
const entrustingDate = ref([]);

//获取列表数据
function getList() {
  if (queryParams.value.name) {
    queryParams.value.outsourcingTeamId = queryParams.value.name.split(":")[1];
  } else {
    queryParams.value.outsourcingTeamId = undefined;
  }
  queryParams.value.allocatedStateStr =
    activeTab.value == "全部" ? undefined : activeTab.value;
  // 处理还款状态参数，有值时转换为逗号分隔的字符串，无值时不传参数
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

  // 处理案件ID，将逗号分隔的字符串转换为逗号拼接的字符串格式
  if (form.caseId) {
    form.caseIdsArr = form.caseId
      .split(",")
      .filter((id) => id.trim())
      .join(",");
    delete form.caseId;
  }

  form.censusRegion = areaNameList.value || undefined;
  caseManageList(form)
    .then((res) => {
      caseList.value = res.rows;
      total.value = res.total;
      getStaticForQuery();
    })
    .finally(() => (loading.value = false));
}
// 跳转详情
function toDetails(row) {
  const path = `/assets/caseManage-details/caseDetails/${row.caseId}`;
  router.push({ path });
}

provide("getList", Function, true);
getList();
//获取分配状态
function AllocatedStateStr(val) {
  getAllocatedState().then((res) => {
    allocation.value = res.data;
    allocation.value.push({
      code: "全部",
      info: "全部",
    });
  });
}

AllocatedStateStr();

//获取资产包
function getPackList() {
  getPackName().then((res) => {
    backList.value = res.data;
  });
}

getPackList();

//切换资产包
function changePackageName() {
  queryParams.value.packageNameList = packageNameList.value?.toString();
}

// 处理委案批次号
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
  getCityOptions().then((res) => {
    areaOptions.value = res.data;
  });
}
getProvince()

//省份全选
function handleCheckAll(val) {
  if(val) {
  const allCheck=  areaOptions.value.map(item => {
    return [item.label];
  });
  registerList.value = allCheck;
  }else {
    registerList.value = [];
  }
}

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

// 获取工单类型
function getWorkOrderTypes() {
  getQuestionTypeStates().then((res) => {
    workOrderTypeOptions.value = res.data;
  });
}

// 处理案件ID输入，自动转换中文逗号为英文逗号
function handleCaseIdInput() {
  if (queryParams.value.caseId) {
    // 将中文逗号转换为英文逗号
    queryParams.value.caseId = queryParams.value.caseId.replace(/，/g, ",");
    // 去除多余的空格
    queryParams.value.caseId = queryParams.value.caseId
      .replace(/\s*,\s*/g, ",")
      .trim();
  }
}

//搜索
function handleQuery() {
  proxy.$refs["queryRef"].validate((valid) => {
    if (valid) {
      caseIds.value = [];
      selectedArr.value = [];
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
    `tpl_批量操作.xlsx`,
  );
}

//还款状态变化时触发查询
function settleStateChange() {
  handleQuery();
}

//tab选择
function tabChange() {
  selectedArr.value = [];
  caseIds.value = [];
  // entrustingList.value = [];
  nextTick(() => {
    getList();
  });
}

//重置
function resetQuery() {
  proxy.$refs["queryRef"].resetFields();
  queryParams.value = {
    pageNum: 1,
    pageSize: 10,
    allQuery: checkedType.value[0] === "搜索结果全选" ? true : false,
  };
  // entrustingDate.value = [];
  caseIds.value = [];
  settleState.value = [];
  selectedArr.value = [];
  packageNameList.value = [];
  lawyerOptions.value = [];
  entrustingList.value = [];
  registerList.value = [];
  getList();
}

let allocationCountReqSeq = 0; // 统计请求序号，避免旧响应覆盖新数据
function getStaticForQuery() {
  if (timer.value != null) {
    clearTimeout(timer.value);
    timer.value = null;
  }
  timer.value = setTimeout(() => {
    timer.value = null;
    const currentReqSeq = ++allocationCountReqSeq;
    let form = JSON.parse(JSON.stringify(queryParams.value));
    if (Array.isArray(form.batchNum)) {
      form.batchNum = String(form.batchNum);
    }
    // 工单类型数组转字符串（单选和多选都传字符串）
    if (Array.isArray(form.ticketType)) {
      form.ticketType = form.ticketType.join(",");
    }

    // 处理案件ID，将逗号分隔的字符串转换为逗号拼接的字符串格式
    if (form.caseId) {
      form.caseIdsArr = form.caseId
        .split(",")
        .filter((id) => id.trim())
        .join(",");
      delete form.caseId;
    }
    form.censusRegion = areaNameList.value || undefined;
    delete form.pageNum;
    delete form.pageSize;
    form.entrustingBatchNums = form.entrustingBatchNums
      ? String(form.entrustingBatchNums)
      : "";
    let req = proxy.addFieldsRange(form, rangfiles);
    if (
      (checkedType.value[0] == "本页选中" ||
        checkedType.value[0] == undefined) &&
      caseIds.value.length > 0 // 只有在有选中案件时才传递caseIds
    ) {
      // 本页选中：只传递当前页的案件ID，不传递筛选条件
      // 获取当前页实际选中的案件ID（不包括其他页面的选中项）
      const currentPageIds = selectedArr.value
        .map((item) => item.caseId)
        .filter((item) => item);
      req = {
        caseIds: currentPageIds.toString(),
      };
    }
    form.entrustingBatchNums = form.entrustingBatchNums
      ? String(form.entrustingBatchNums)
      : "";

    // 转换 caseIds 参数为数组格式
    const requestParams = { ...req };
    if (requestParams.caseIds && typeof requestParams.caseIds === "string") {
      requestParams.caseIds = requestParams.caseIds
        .split(",")
        .filter((id) => id.trim());
    }

    getCaseCount(requestParams).then((res) => {
      if (currentReqSeq === allocationCountReqSeq) {
        //避免旧响应覆盖新数据
        statistics.value = res.data;
      }
    });
  }, 500);
}
watch(
  () => queryParams.value.pageSize,
  () => {
    selectedArr.value = [];
  },
);

watch(caseList, (newval, preval) => {
  if (newval.length > 0) {
    //处理禁用表格复选框时无法选中的情况
    if (queryParams.value.allQuery) {
      queryParams.value.allQuery = false;
      nextTick(() => {
        selectTable().finally(() => {
          queryParams.value.allQuery = true;
        });
      });
    } else {
      nextTick(() => {
        caseList.value?.forEach((item, index) => {
          if (caseIds.value?.includes(item.caseId)) {
            proxy.$refs["multipleTableRef"].toggleRowSelection(item, true);
          }
        });
      });
    }
  }
});

watch([selectedArr, checkedType], (newval) => {
  nextTick(() => {
    let select = newval[0];
    let type = newval[1][0];
    let pageIds = select.map((item) => item.caseId).filter((item) => item);
    //添加选择的数据
    let caseTableIds = caseList.value.map((item) => item.caseId);
    caseIds.value = caseIds.value.filter(
      (item) => !caseTableIds.includes(item),
    );
    caseIds.value = [...new Set([...caseIds.value, ...pageIds])];
    single.value = !(caseIds.value?.length > 0);
    if (type === "本页选中" || caseIds.value?.length > 0) {
      getStaticForQuery();
    } else if (type === "搜索结果全选") {
      getStaticForQuery();
    } else {
      statistics.value = {
        statistics: 0,
        caseNum: 0,
        totalRemainingClaims: 0,
        residualDebtPrincipal: 0,
      };
    }
  });
});

//表格选中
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

//全选类型
function checkedTypeChange(val) {
  checkedType.value.length > 1 && checkedType.value.shift(); //单选
  if (checkedType.value.length === 0) {
    //全不选
    multipleTableRef.value.clearSelection();
    checkStatus.value[0].indeterminate = false;
    caseIds.value = []; // 清空案件ID，避免传递错误的ID
    selectedArr.value = []; // 清空选中数组
  } else {
    // 切换选择模式时，先清空之前的选择状态
    if (checkedType.value[0] === "本页选中") {
      // 从"搜索结果全选"切换到"本页选中"时，清空之前的选择
      caseIds.value = [];
      selectedArr.value = [];
      multipleTableRef.value.clearSelection();

      // 然后选中当前页所有案件
      caseList.value.length > 0 &&
        caseList.value.map((item) => {
          multipleTableRef.value.toggleRowSelection(item, true);
        });

      // 重新收集当前页的案件ID
      const currentPageIds = caseList.value.map((item) => item.caseId);
      caseIds.value = currentPageIds;
      selectedArr.value = [...caseList.value];
    } else {
      // 切换到"搜索结果全选"
      caseList.value.length > 0 &&
        caseList.value.map((item) => {
          multipleTableRef.value.toggleRowSelection(item, true);
        });
    }
  }
  if (checkedType.value[0] == "搜索结果全选") {
    checkStatus.value[0].indeterminate = false;
    queryParams.value.allQuery = true;
  } else {
    // 切换到"本页选中"时，确保重置allQuery状态
    queryParams.value.allQuery = false;
  }
}

//选择列表
function handleSelectionChange(selection) {
  selectedArr.value = selection;
  // 只在非"搜索结果全选"模式下处理选择状态
  if (checkedType.value[0] != "搜索结果全选") {
    if (selectedArr.value.length == caseList.value?.length) {
      checkedType.value[0] = "本页选中";
    } else {
      checkedType.value = [];
    }

    // 重新计算 caseIds.value，确保只包含当前页实际选中的案件ID
    const currentPageSelectedIds = selectedArr.value
      .map((item) => item.caseId)
      .filter((id) => id);
    caseIds.value = currentPageSelectedIds;
  }
}

//表格行能否选择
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

//快速分案
function toFast() {
  let obj = {};
  if (checkedType.value[0] === "本页选中" || checkedType.value.length === 0) {
    obj = caseIds.value;
  } else {
    obj = proxy.addFieldsRange(queryParams.value, rangfiles);
    if (Array.isArray(obj.batchNum)) {
      obj.batchNum = String(obj.batchNum);
    }
    obj.entrustingBatchNums = obj.entrustingBatchNums
      ? String(obj.entrustingBatchNums)
      : "";
    obj.censusRegion = areaNameList.value || undefined;
  }
  let time = new Date().getTime();
  let objStorage = {
    checkedType: checkedType.value[0] ? checkedType.value[0] : undefined,
    query: obj,
    totalRemainingClaims: statistics.value.totalRemainingClaims,
  };
  localStorage.setItem(`${time}`, JSON.stringify(objStorage));
  router.push({
    path: `/assets/caseManage-outcase/fast/${time}`,
    query: { time },
  });
}

//规则分案
function toRules() {
  let obj = {};
  if (checkedType.value[0] === "本页选中" || checkedType.value.length === 0) {
    obj = caseIds.value;
  } else {
    obj = proxy.addFieldsRange(queryParams.value, rangfiles);
    if (Array.isArray(obj.batchNum)) {
      obj.batchNum = String(obj.batchNum);
    }
    obj.entrustingBatchNums = obj.entrustingBatchNums
      ? String(obj.entrustingBatchNums)
      : "";
    obj.censusRegion = areaNameList.value || undefined;
  }
  let time = new Date().getTime();
  let objStorage = {
    checkedType: checkedType.value[0],
    query: obj,
  };
  localStorage.setItem(`${time}`, JSON.stringify(objStorage));
  router.push({
    path: `/assets/caseManage-outcase/rules/${time}`,
    query: { time },
  });
}

//导出操作
async function handleExport(i) {
  if (i !== "2") {
    proxy.$refs["exportdialogRef"].opendialog(i);
  } else {
    //导出分案历史
    let form = {};
    if (caseIds.value.length === 0) {
      proxy.$modal.msgWarning("请选择案件后再进行操作～");
      return false;
    } else if (
      checkedType.value[0] === "本页选中" ||
      checkedType.value.length === 0
    ) {
      form = {
        caseIds: caseIds.value,
      };
    } else if (checkedType.value[0] === "搜索结果全选") {
      form = proxy.addFieldsRange(queryParams.value, rangfiles);
      if (Array.isArray(form.batchNum)) {
        form.batchNum = String(form.batchNum);
      }
      // 工单类型数组转字符串（单选和多选都传字符串）
      if (Array.isArray(form.ticketType)) {
        form.ticketType = form.ticketType.join(",");
      }

      // 处理案件ID，将逗号分隔的字符串转换为逗号拼接的字符串格式
      if (form.caseId) {
        form.caseIdsArr = form.caseId
          .split(",")
          .filter((id) => id.trim())
          .join(",");
        delete form.caseId;
      }

      form.censusRegion = areaNameList.value || undefined;
      form.pageNum = undefined;
      form.pageSize = undefined;
      form.entrustingBatchNums = form.entrustingBatchNums
        ? String(form.entrustingBatchNums)
        : "";
    }
    const result = await proxy.downloadforjson(
      "caseManage/case/download/exportAllocationHistory",
      form,
      `tpl_分案历史.xlsx`,
    );

    blobToOriginalData(result)
      .then((array) => {
        proxy.$modal.alertWarning(
          `此导出操作已成功提交，请前往导出日志查看导出结果!\n
         任务文件名称：${array.data}`,
        );
      })
      .catch((error) => {
        console.error("转换出错：", error);
      });
  }
}

//打开模板分案
function openTpldivision() {
  proxy.$refs["tpldivisionRef"].opendialog();
}

//共债分案
function tojointDebt() {
  router.push("/assets/caseManage-outcase/jointDebt");
}

//案件批量操作
function caseBatchHandle() {
  router.push("/assets/caseManage-handle/batchHandle");
}

//打开更新失信执行人抽屉
function openUpdateDishonestExecutor() {
  updateDishonestExecutorVisible.value = true;
}

//打开回收案件等案件操作
function opendialog(data) {
  proxy.$refs["handleDialogRef"].openDialog(data.type, data.row);
}

//打开历史持案
function openCaseHistory(row) {
  proxy.$refs?.caseHistoryDrawerRef.open(row)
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

//标签案件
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
    data.queryParams.censusRegion = areaNameList.value || undefined;
  }
  proxy.$refs["labelCaseRef"].opendialog(data);
}

//操作栏
function handlesCommand(command) {
  command.func(command.data);
}

//发起工单
function launchWork(row) {
  const data = {
    workIds: [row.caseId],
    allQuery: false,
    queryParams: { allQuery: false },
  };
  proxy.$refs["workorderRef"].opendialog(data);
}

//案件分配历史
function openHistory(row) {
  proxy.$refs["historyRef"].opendialog(row.caseId);
}

//子组件查询参数处理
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

  // 处理案件ID，将逗号分隔的字符串转换为逗号拼接的字符串格式
  if (form.caseId) {
    form.caseIdsArr = form.caseId
      .split(",")
      .filter((id) => id.trim())
      .join(",");
    delete form.caseId;
  }

  form.censusRegion = areaNameList.value || undefined;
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

const resetTeamTree = () => {
  queryParams.value.category = undefined;
  lawyerOptions.value = [];
};

// 处理机构下拉
const changeCategory = (value) => {
  if (value) {
    resetTeamTree();
    const lawyerArr = categoryOptions.value.filter(
      (item) => item.teamType == value,
    );
    lawyerArr.forEach((item) => {
      lawyerOptions.value = item.categoryList;
    });
  } else {
    resetTeamTree();
  }
};

const handleCommand = (v) => {
  const actions = {
    0: () => proxy.$refs["batchStopurgingRef"].opendialog(),
    1: () => proxy.$refs["templateStoppedRef"].opendialog(),
    2: () => opendialog({ type: 4 }),
    3: () => proxy.$refs["templateRestorationRef"].opendialog(),
  };

  const action = actions[v];
  if (action) action();
};

// 单案自主操作下拉菜单处理函数
const handleSingleCaseCommand = (command) => {
  // 检查是否只选中了一条数据
  if (caseIds.value.length !== 1) {
    proxy.$modal.msgWarning("请选择一条案件数据进行操作");
    return;
  }

  const selectedCaseId = caseIds.value[0];
  const selectedCase = selectedArr.value[0];

  switch (command) {
    case "payment":
      // 回款登记弹框
      const paymentData = {
        caseId: selectedCaseId,
        clientName: selectedCase.clientName,
        // 添加其他需要的字段
      };
      proxy.$refs["paymentRef"].opendialog(paymentData);
      break;
    case "reduction":
      // 检查减免标志位
      if (!selectedCase || !selectedCase.reductionFlag) {
        proxy.$modal.msgWarning("当前案件不支持减免登记操作");
        return;
      }
      // 减免申请弹框，只传入caseId，弹框组件通过getCaseInfo接口获取所有数据
      proxy.$refs["reductionRef"].opendialog(selectedCaseId);
      break;
    case "material":
      // 资料申请弹框
      proxy.$refs["applyDataRef"].opendialog(selectedCaseId);
      break;
    default:
      break;
  }
};

//是否放入预分案池弹窗
const openPreDivisionDialog = (command) => {
  ElMessageBox.confirm(
    `
  <div>
    <div style="color:#303133;font-size:14px;">
      此操作将对案件放入预分案池，是否继续？
    </div>
    <div style="color:#909399;font-size:12px;margin-top:6px;">
      将会按照预分案规则的案件别除设置进行案件剔除
    </div>
  </div>
  `,
    "提示",
    {
      dangerouslyUseHTMLString: true,
      type: "warning",
      confirmButtonText: "确定",
      cancelButtonText: "取消",
      beforeClose: async (action, instance, done) => {
        if (action === "confirm") {
          // 点击确定时，不立即关闭，显示 loading
          instance.confirmButtonLoading = true;
          try {
            if (command === "pre") {
              toPreDivision()
                .then(() => {
                  done();
                })
                .catch((err) => {
                  done();
                  // 从 Error 对象的 message 属性中获取错误信息
                  const errorMessage = err?.message || String(err) || "";

                  // 只有当错误信息包含"【人工操作】预分案规则未开启！"时才弹出弹窗
                  if (errorMessage.includes("【人工操作】预分案规则未开启！")) {
                    // 关闭 request.js 中统一弹出的 message 提示
                    ElMessage.closeAll();
                    // 使用 nextTick 确保消息已关闭后再显示弹窗
                    nextTick(() => {
                      ElMessageBox.confirm(
                        `
                        <div>
                          <div style="color:#303133;font-size:14px;">
                            请先开启人工类型的预分案规则设置
                          </div>
                          <div style="color:#909399;font-size:12px;margin-top:6px;">
                            需要先开启规则再操作放入预分案池
                          </div>
                        </div>
                        `,
                        "提示",
                        {
                          dangerouslyUseHTMLString: true,
                          type: "error",
                          confirmButtonText: "前往设置",
                          cancelButtonText: "关闭",
                        },
                      )
                        .then(() => {
                          router.push("/assets/preallocation/rulesSetting");
                        })
                        .catch(() => {
                          // 用户点击关闭，不做任何操作
                        });
                    });
                  }
                })
                .finally(() => {
                  instance.confirmButtonLoading = false;
                });
            } else {
              toPreDivisionTemplate();
              done(); //关闭弹窗
            }
          } catch (error) {
            instance.confirmButtonLoading = false;
            // 请求失败关闭弹窗
            done();
          }
        } else {
          // 点击取消时直接关闭
          done();
        }
      },
    },
  ).catch(() => {
    // 用户点击关闭按钮或取消按钮
  });
};

// 放入预分案池
const toPreDivision = async () => {
  try {
    let obj = {};
    if (checkedType.value[0] === "本页选中" || checkedType.value.length === 0) {
      obj.caseIdsStr = caseIds.value.join(",");
      obj.allQuery = false;
    } else {
      if (queryParams.value.name) {
        queryParams.value.outsourcingTeamId =
          queryParams.value.name.split(":")[1];
      } else {
        queryParams.value.outsourcingTeamId = undefined;
      }
      queryParams.value.allocatedStateStr =
        activeTab.value == "全部" ? undefined : activeTab.value;
      // 处理还款状态参数，有值时转换为逗号分隔的字符串，无值时不传参数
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
      let form = proxy.addFieldsRange(queryParams.value, rangfiles);
      if (Array.isArray(form.batchNum)) {
        form.batchNum = String(form.batchNum);
      }
      // 工单类型数组转字符串（单选和多选都传字符串）
      if (Array.isArray(form.ticketType)) {
        form.ticketType = form.ticketType.join(",");
      }
      form.censusRegion = areaNameList.value || undefined;
      form.entrustingBatchNums = form.entrustingBatchNums
        ? String(form.entrustingBatchNums)
        : "";
      delete form.pageSize;
      delete form.pageNum;

      obj = {
        allQuery: true,
        ...form,
      };
    }
    // return Promise，让 await 等待请求完成
    return addPool(obj)
      .then(() => {
        proxy.$modal.msgSuccess("放入预分案池成功");
      })
      .catch((err) => {
        proxy.$modal.msgError(err.message);
        throw err; // 重新抛出错误，让调用方知道请求失败
      });
  } catch (error) {
    console.error("---调试---:", error);
    throw error;
  }
};

// 模板导入放入预分案池
const toPreDivisionTemplate = async () => {
  // 打开模板导入预分案池抽屉
  proxy.$refs["templateImportPreDivisionRef"].opendialog();
};


//省份筛选选择
function changeProvince(value) {
  if(value.length == areaOptions.value.length) {
    checkAll.value = true;
  }else {
    checkAll.value = false;
  }
}
</script>

<style lang="scss" scoped>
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

:deep(.hint .el-tooltip__trigger) {
  display: inline-flex;
  align-items: center;
  margin-left: 10px;
}

.hint-item {
  font-size: 18px;
  // color: #5a5e66;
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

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
      <el-form-item label="案件ID" prop="caseIds">
        <el-input
          v-model="queryParams.caseIds"
          placeholder="请输入案件ID"
          clearable
          style="width: 320px"
          @input="onCaseIdInput"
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
          @change="changeProvince"
          placeholder="请选择省 / 市 / 区（可输入搜索）"
          style="width: 320px"
          :max-collapse-tags="2"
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
            v-for="(item, index) in batchOption"
            :key="Date.now() + '_' + index"
            :label="item"
            :value="item"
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
      <el-form-item label="预分案状态">
        <el-select
          v-model="queryParams.preAllocationStatus"
          placeholder="请选择预分案状态"
          clearable
          filterable
          multiple
          collapse-tags
          collapse-tags-tooltip
          :reserve-keyword="false"
          style="width: 320px"
        >
          <el-option
            v-for="item in [
              {
                code: '待预分案',
                info: '待预分案',
              },
              {
                code: '已锁定',
                info: '已锁定',
              },
              {
                code: '预分案成功',
                info: '预分案成功',
              },
            ]"
            :key="item.code"
            :label="item.info"
            :value="item.code"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="操作类型">
        <el-select
          v-model="queryParams.poolOperation"
          placeholder="请选择操作类型"
          clearable
          filterable
          :reserve-keyword="false"
          style="width: 320px"
        >
          <el-option
            v-for="item in [
              {
                label: '系统操作',
              },
              {
                label: '人工操作',
              },
            ]"
            :key="item.label"
            :label="item.label"
            :value="item.label"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="分配状态">
        <el-select
          v-model="queryParams.allocatedStateStr"
          placeholder="请选择分配状态"
          clearable
          filterable
          :reserve-keyword="false"
          style="width: 320px"
        >
          <el-option
            v-for="item in [
              {
                code: '0',
                info: '否',
              },
              {
                code: '1',
                info: '是',
              },
            ]"
            :key="item.code"
            :label="item.info"
            :value="item.code"
          />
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
      <el-form-item label="剩余债权本金">
        <div class="range-area" style="width: 320px">
          <el-input v-model="queryParams.syYhPrincipal1" clearable />
          <span>-</span>
          <el-input v-model="queryParams.syYhPrincipal2" clearable />
        </div>
      </el-form-item>
      <!-- 已分案时间 -->
      <!-- <el-form-item label="已分案时间">
        <el-date-picker
          style="width: 320px"
          v-model="queryParams.caseDivisionTime"
          value-format="YYYY-MM-DD"
          type="daterange"
          range-separator="-"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
        />
      </el-form-item> -->
      <el-form-item label="过往分案机构">
        <el-select
          v-model="teamName"
          placeholder="请选择过往分案机构"
          @focus="getTeamOptions"
          clearable
          filterable
          multiple
          collapse-tags
          collapse-tags-tooltip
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
      <el-form-item label="户籍地法院" prop="registeredAddressCourt">
        <el-input
          v-model="queryParams.registeredAddressCourt"
          placeholder="请输入户籍地法院"
          clearable
          style="width: 320px"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="过往分案时间">
        <el-date-picker
          style="width: 320px"
          v-model="queryParams.pastDivisionTime"
          value-format="YYYY-MM-DD"
          type="daterange"
          range-separator="-"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
        />
      </el-form-item>
    </el-form>

    <div class="text-center">
      <el-button type="primary" icon="Search" @click="handleQuery"
        >搜索
      </el-button>
      <el-button icon="Refresh" @click="resetQuery">重置</el-button>
    </div>
    <el-row>
      <right-toolbar
        v-model:showSearch="showSearch"
        :columns="columns"
        @queryTable="getList"
      ></right-toolbar>
    </el-row>

    <el-row class="mb10 hint mt20">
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
    </el-row>

    <el-row class="mb10">
      <el-dropdown
        v-hasPermi="['preallocation:allocationpool:pre']"
        class="mr10"
        @command="preCase"
      >
        <el-button type="primary" plain>
          预分案<el-icon class="el-icon--right"><arrow-down /></el-icon>
        </el-button>
        <template #dropdown>
          <el-dropdown-menu>
            <el-dropdown-item command="1" :disabled="single"
              >预分案</el-dropdown-item
            >
            <el-dropdown-item command="0">模板导入预分案</el-dropdown-item>
          </el-dropdown-menu>
        </template>
      </el-dropdown>
      <el-dropdown
        v-hasPermi="['preallocation:allocationpool:del']"
        class="mr10"
        @command="remove"
      >
        <el-button type="" plain>
          移出案件池<el-icon class="el-icon--right"><arrow-down /></el-icon>
        </el-button>
        <template #dropdown>
          <el-dropdown-menu>
            <el-dropdown-item command="1" :disabled="single"
              >移出预分案池</el-dropdown-item
            >
            <el-dropdown-item command="0">模板移出预分案池</el-dropdown-item>
          </el-dropdown-menu>
        </template>
      </el-dropdown>
      <el-dropdown
        v-hasPermi="['preallocation:allocationpool:lock']"
        class="mr10"
        @command="lock"
      >
        <el-button type="danger" plain>
          锁定<el-icon class="el-icon--right"><arrow-down /></el-icon>
        </el-button>
        <template #dropdown>
          <el-dropdown-menu>
            <el-dropdown-item command="1" :disabled="single"
              >手动锁定</el-dropdown-item
            >
            <el-dropdown-item command="0">模板锁定</el-dropdown-item>
          </el-dropdown-menu>
        </template>
      </el-dropdown>
      <el-dropdown
        v-hasPermi="['preallocation:allocationpool:unlock']"
        class="mr10"
        @command="unlockFun"
      >
        <el-button type="" plain>
          解除锁定<el-icon class="el-icon--right"><arrow-down /></el-icon>
        </el-button>
        <template #dropdown>
          <el-dropdown-menu>
            <el-dropdown-item command="1" :disabled="single"
              >手动解除锁定</el-dropdown-item
            >
            <el-dropdown-item command="0">模板解除锁定</el-dropdown-item>
          </el-dropdown-menu>
        </template>
      </el-dropdown>
      <div class="top-right-btn">
        <el-button
          v-hasPermi="['preallocation:allocationpool:update']"
          plain
          type="success"
          @click="updateCaseFun"
          >更新案件
        </el-button>
        <el-button
          v-hasPermi="['preallocation:allocationpool:export']"
          plain
          type="warning"
          @click="exportCaseFun"
          >导出
        </el-button>
      </div>
    </el-row>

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
        v-if="columns[1].visible"
        show-overflow-tooltip
      />
      <el-table-column
        label="承诺客户"
        align="center"
        key="promiseCustomers"
        prop="promiseCustomers"
        width="80px"
        v-if="columns[2].visible"
      >
        <template #default="{ row }">
          <span>{{ row.promiseCustomers ? "是" : "否" }}</span>
        </template>
      </el-table-column>
      <el-table-column
        label="分配状态"
        align="center"
        key="allocatedStateStr"
        prop="allocatedStateStr"
        width="100px"
        v-if="columns[3].visible"
      />
      <el-table-column
        label="案件状态"
        min-width="160"
        align="center"
        key="caseStateStr"
        prop="caseStateStr"
        v-if="columns[4].visible"
      />
      <el-table-column
        label="操作类型"
        align="center"
        key="poolOperation"
        prop="poolOperation"
        width="100px"
        v-if="columns[5].visible"
      />
      <el-table-column
        label="预分案状态"
        align="center"
        key="preAllocationStatus"
        prop="preAllocationStatus"
        width="100px"
        v-if="columns[6].visible"
      />
      <el-table-column
        label="预分案机构"
        align="center"
        key="preAllocationOrgName"
        prop="preAllocationOrgName"
        width="140px"
        show-overflow-tooltip
      />
      <el-table-column
        label="转让方"
        align="center"
        key="entrustingPartyName"
        prop="entrustingPartyName"
        width="100px"
        v-if="columns[7].visible"
      />
      <el-table-column
        label="姓名"
        min-width="120"
        align="center"
        key="clientName"
        prop="clientName"
        v-if="columns[8].visible"
      />
      <el-table-column
        label="停催类型"
        align="center"
        key="stopUrgingType"
        prop="stopUrgingType"
        width="180px"
        v-if="columns[9].visible"
      />
      <el-table-column
        label="借据号"
        align="center"
        key="contractNo"
        prop="contractNo"
        width="170px"
        v-if="columns[10].visible"
      />
      <el-table-column
        label="结清状态"
        align="center"
        key="settlementStatus"
        prop="settlementStatus"
        width="120"
        :formatter="settlementStatusFor"
        v-if="columns[11].visible"
      />
      <el-table-column
        label="还款状态"
        align="center"
        key="repaymentStatus"
        prop="repaymentStatu"
        width="120"
        v-if="columns[12].visible"
      >
        <template #default="{ row }">
          <span>{{ formatRepaymentState(row.repaymentStatus) }}</span>
        </template>
      </el-table-column>

      <el-table-column
        label="产品类型"
        min-width="140"
        align="center"
        key="productName"
        prop="productName"
        v-if="columns[13].visible"
        show-overflow-tooltip
      />
      <el-table-column
        label="资产包名称"
        align="center"
        key="packageName"
        prop="packageName"
        width="180px"
        v-if="columns[14].visible"
      />
      <el-table-column
        label="委案批次号"
        align="center"
        key="entrustingCaseBatchNum"
        prop="entrustingCaseBatchNum"
        v-if="columns[15].visible"
        width="160"
      />
      <el-table-column
        label="机构类别"
        align="center"
        :width="160"
        v-if="columns[16].visible"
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
        v-if="columns[17].visible"
        show-overflow-tooltip
      />
      <el-table-column
        label="员工工号"
        min-width="120"
        align="center"
        key="employeeId"
        prop="employeeId"
        v-if="columns[18].visible"
        show-overflow-tooltip
        width="120"
      />
      <el-table-column
        label="证件类型"
        width="120"
        align="center"
        key="clientIdType"
        prop="clientIdType"
        v-if="columns[19].visible"
      />
      <el-table-column
        label="证件号码"
        align="center"
        key="clientIdcard"
        prop="clientIdcard"
        v-if="columns[20].visible"
        width="180"
      >
        <template #default="{ row }">
          <div>
            {{ row.clientIdcard }}
          </div>
        </template>
      </el-table-column>
      <el-table-column
        label="户籍省"
        width="120"
        align="center"
        key="registeredProvince"
        prop="registeredProvince"
        v-if="columns[21].visible"
        show-overflow-tooltip
      />
      <el-table-column
        label="户籍市"
        width="120"
        align="center"
        key="registeredCity"
        prop="registeredCity"
        v-if="columns[22].visible"
        show-overflow-tooltip
      />
      <el-table-column
        label="户籍区"
        width="120"
        align="center"
        key="registeredArea"
        prop="registeredArea"
        v-if="columns[23].visible"
        show-overflow-tooltip
      />
      <el-table-column
        label="手机号码"
        width="110"
        align="center"
        key="clientPhone"
        prop="clientPhone"
        v-if="columns[24].visible"
      />
      <el-table-column
        label="户籍地法院"
        min-width="140"
        align="center"
        key="registeredAddressCourt"
        prop="registeredAddressCourt"
        v-if="columns[25].visible"
        show-overflow-tooltip
      />
      <el-table-column
        label="债权总金额"
        align="center"
        key="clientMoney"
        prop="clientMoney"
        sortable="clientMoney"
        width="180"
        v-if="columns[26].visible"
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
        v-if="columns[27].visible"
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
        v-if="columns[28].visible"
      />
      <el-table-column
        label="剩余应还债权总额"
        align="center"
        key="remainingDue"
        prop="remainingDue"
        sortable="remainingDue"
        width="190px"
        v-if="columns[29].visible"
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
        v-if="columns[30].visible"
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
        v-if="columns[31].visible"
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
        v-if="columns[33].visible"
      />
      <el-table-column
        label="结清时间"
        align="center"
        key="clearDate"
        prop="clearDate"
        :width="160"
        v-if="columns[34].visible"
      />
      <el-table-column
        label="委案天数"
        min-width="120"
        align="center"
        key="commissionedDays"
        :width="100"
        prop="commissionedDays"
        sortable="commissionedDays"
        v-if="columns[35].visible"
      />
      <el-table-column
        label="委案日期"
        align="center"
        key="entrustingCaseDate"
        prop="entrustingCaseDate"
        v-if="columns[36].visible"
        width="100"
      />
      <el-table-column
        label="退案日期"
        align="center"
        key="returnCaseDate"
        prop="returnCaseDate"
        v-if="columns[37].visible"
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

    <!-- 标签案件 -->
    <labelCaseVue ref="labelCaseRef" @getList="getList" />

    <!-- 发起工单 -->
    <workorder ref="workorderRef" @getList="getList" />

    <!-- 案件分配历史 -->
    <history ref="historyRef" />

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

    <!-- 锁定结果预览弹窗 -->
    <handLock ref="handLockRef" @getList="getList" />

    <!-- 模板导入预分案 -->
    <telementPre ref="telementPreRef" />
    <!-- 通用模板 -->
    <telementPreCom ref="telementPreComRef" @querylist="getList" />
    <!-- 导出案件 -->
    <exportDialog
      :query="queryParamsHandle()"
      :caseIds="caseIds"
      :checkedType="checkedType[0]"
      ref="exportdialogRef"
    />
  </div>
</template>
  
<script setup name="Allocationpool">
import { selectAllPreEntrustBatchNo } from "@/api/assets/preallocation/task";
import labelCaseVue from "@/views/assets/caseManage/dialogIndex/labelCase.vue";
import caseLabel from "@/components/CaseLabel/index.vue";
import workorder from "@/views/service/openCaseWork/dialogIndex/workorder.vue";
import history from "@/views/assets/caseManage/dialogIndex/history.vue";
// import exportDialog from "@/views/assets/caseManage/dialogIndex/exportDialog.vue";
import tplDivision from "@/views/assets/caseManage/dialogIndex/tplDivision.vue";
import batchStopurging from "@/views/assets/caseManage/dialogIndex/batchStopurging.vue";
import templateStopped from "@/views/assets/caseManage/dialogIndex/templateStopped.vue";
import templateRestoration from "@/views/assets/caseManage/dialogIndex/templateRestoration.vue";
import payment from "@/views/assets/caseManage/dialogIndex/payment.vue";
import reduction from "@/views/assets/caseManage/dialogIndex/reduction.vue";
import applyData from "@/views/assets/caseManage/dialogIndex/applyData.vue";
import handLock from "@/views/assets/preallocation/allocationpool/dialog/handLock.vue";
import telementPre from "./dialog/telementPre.vue";
import telementPreCom from "./dialog/telementPreCom.vue";
import { blobToOriginalData } from "@/utils/common";
import {
  caseManageList,
  getBatchNums,
  getOwners,
  getLabels,
  getCityOptions,
  getProductTypes,
  getTeam,
  getStopType,
  getQuestionTypeStates,
  updateCase,
} from "@/api/assets/casemanage.js";
import { getTeamTree, selectDictData } from "@/api/team/team";
import { getPackName } from "@/api/assets/asset/asset";
import { checkPermi } from "@/utils/permission";
import { numFilter } from "@/utils/common";
import { ElMessageBox } from "element-plus";
import {
  getAllocationList,
  getAllocationCount,
  removeCasePool,
  importRemoveCasePool,
  importLock,
  importUnlock,
  unlock,
} from "@/api/assets/preallocation/allocationpool.js";
import exportDialog from "./dialog/exportDialog.vue";

const router = useRouter();
const { proxy } = getCurrentInstance();
const loading = ref(false);
const total = ref(0);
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
  },
});
const rangfiles = [
  "caseDivisionTime",
  "pastDivisionTime",
  "clientOverdueStart",
  "entrustingCaseDate",
  "returnCaseDate",
  "allocatedTime",
  "clearDate",
  "returnCaseDate",
  "entrustingDate",
];

const { queryParams } = toRefs(data);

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

const timer = ref(null); //计时器teamName

const statistics = ref({
  totalClientMoney: 0,
  caseNum: 0,
  totalRemainingClaims: 0,
  residualDebtPrincipal: 0,
});

// 选中的案件信息（用于减免申请弹框）
const selectedCaseInfo = ref({});

const settleState = ref([]);
const teamName = ref([]);
const registerList = ref([]);

// 列显隐信息
const columns = ref([
  { key: 0, label: "案件ID", visible: true },
  { key: 1, label: "工单类型", visible: true },
  { key: 2, label: "承诺客户", visible: true },
  { key: 3, label: "分配状态", visible: true },
  { key: 4, label: "案件状态", visible: true },
  { key: 5, label: "操作类型", visible: true },
  { key: 6, label: "预分案状态", visible: true },
  { key: 7, label: "转让方", visible: true },
  { key: 8, label: "姓名", visible: true },
  { key: 9, label: "停催类型", visible: true },
  { key: 10, label: "借据号", visible: true },
  { key: 11, label: "结清状态", visible: true },
  { key: 12, label: "还款状态", visible: true },
  { key: 13, label: "产品类型", visible: true },
  { key: 14, label: "资产包名称", visible: true },
  { key: 15, label: "委案批次号", visible: true },
  { key: 16, label: "机构类别", visible: true },
  { key: 17, label: "机构名称", visible: true },
  { key: 18, label: "员工工号", visible: true },
  { key: 19, label: "证件类型", visible: true },
  { key: 20, label: "证件号码", visible: true },
  { key: 21, label: "户籍省", visible: true },
  { key: 22, label: "户籍市", visible: true },
  { key: 23, label: "户籍区", visible: true },
  { key: 24, label: "手机号码", visible: true },
  { key: 25, label: "户籍地法院", visible: true },
  { key: 26, label: "债权总金额", visible: true },
  { key: 27, label: "债权本金", visible: true },
  { key: 28, label: "实际逾期天数", visible: true },
  { key: 29, label: "剩余应还债权总额", visible: true },
  { key: 30, label: "剩余债权本金", visible: true },
  { key: 31, label: "账期", visible: true },
  { key: 32, label: "账龄", visible: true },
  { key: 33, label: "跟进状态", visible: true },
  { key: 34, label: "结清时间", visible: true },
  { key: 35, label: "委案天数", visible: true },
  { key: 36, label: "委案日期", visible: true },
  { key: 37, label: "退案日期", visible: true },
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
  value: 'label', 
  label: 'label',
};

const areaNameList = computed(() => {
  console.log('registerList.value',registerList.value)
  return registerList.value.map(item => item.join('')).join(',')
})

// 省市区三级联动数据
const areaOptions = ref([]);
const caseTeam = ref([]);
//过滤历史委案数据下拉框映射
const filterHistoryData = [
  { label: "是", value: true },
  { label: "否", value: false },
];

// 案件ID输入仅保留数字与中/英文逗号
function onCaseIdInput(val) {
  if (queryParams.value.caseIds) {
    queryParams.value.caseIds = String(val || "")
      .replace(/[^\d,，]/g, "")
      .replace(/\s+/g, "");
    // 将中文逗号统一为英文逗号

    queryParams.value.caseIds = String(queryParams.value.caseIds).replace(
      /，/g,
      ","
    ).split(",");
  }
}

//搜索参数统一处理
function queryParamsHandle() {
  if (queryParams.value.name) {
    queryParams.value.outsourcingTeamId = queryParams.value.name.split(":")[1];
  } else {
    queryParams.value.outsourcingTeamId = undefined;
  }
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
  if(!queryParams.value.caseIds) {
    delete queryParams.value.caseIds;
  }
  let form = proxy.addFieldsRange(queryParams.value, rangfiles);
  form.registerList = areaNameList.value || undefined;
  form.preAllocationStatus =
    queryParams.value?.preAllocationStatus?.join(",") || undefined;
  form.previousCreate =
    queryParams.value?.previousCreate?.join(",") || undefined;
  if (Array.isArray(form.batchNum)) {
    form.batchNum = String(form.batchNum);
  }
  // 工单类型数组转字符串（单选和多选都传字符串）
  if (Array.isArray(form.ticketType)) {
    form.ticketType = form.ticketType.join(",");
  }
  // 处理机构名称：可能是数组或单个值
  if (teamName.value) {
    const nameArray = Array.isArray(teamName.value) 
      ? teamName.value 
      : [teamName.value];
    form.previousCreate = nameArray
      .map((item) => {
        return String(item).replace(/^temd:/, "");
      })
      .join(",");
  } else {
    form.previousCreate = undefined;
  }
  return form;
}

//获取列表数据
function getList() {
  loading.value = true;
  let form = queryParamsHandle();
  getAllocationList(form)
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
    `tpl_批量操作.xlsx`
  );
}

//重置
function resetQuery() {
  proxy.$refs["queryRef"].resetFields();
  queryParams.value = {
    pageNum: 1,
    pageSize: 50,
    allQuery: checkedType.value[0] === "搜索结果全选" ? true : false,
  };
  // entrustingDate.value = [];
  caseIds.value = [];
  settleState.value = [];
  selectedArr.value = [];
  packageNameList.value = [];
  lawyerOptions.value = [];
  entrustingList.value = [];
  teamName.value = [];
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
    delete form.pageNum;
    delete form.pageSize;
    let req = queryParamsHandle();
    if (
      checkedType.value[0] == "本页选中" ||
      checkedType.value[0] == undefined
    ) {
      req.caseIds = caseIds.value;
    }
    getAllocationCount(req)
      .then((res) => {
        if (currentReqSeq === allocationCountReqSeq) {//避免旧响应覆盖新数据
          statistics.value = res.data;
        }
      });
  }, 500);
}
watch(
  () => queryParams.value.pageNum,
  () => {
    selectedArr.value = [];
  }
);
watch(
  () => queryParams.value.pageSize,
  () => {
    selectedArr.value = [];
  }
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
  console.log("选择列表触发",JSON.parse(JSON.stringify(newval[0])));
  nextTick(() => {
    let select = newval[0];
    let type = newval[1][0];
    let pageIds = select.map((item) => item.caseId).filter((item) => item);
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
  } else {
    caseList.value.length > 0 &&
      caseList.value.map((item) => {
        multipleTableRef.value.toggleRowSelection(item, true);
      });
  }
  if (checkedType.value[0] == "搜索结果全选") {
    checkStatus.value[0].indeterminate = false;
    queryParams.value.allQuery = true;
  } else {
    queryParams.value.allQuery = false;
  }
}

//选择列表
function handleSelectionChange(selection) {
  selectedArr.value = selection;
  if (checkedType.value[0] != "搜索结果全选") {
    if (selectedArr.value.length == caseList.value?.length) {
      checkedType.value[0] = "本页选中";
    } else {
      checkedType.value = [];
    }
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
  return form;
}
//获取委案批次号（去重，避免 filterable 时因重复项导致错误匹配）
function getBatchOption() {
  selectAllPreEntrustBatchNo().then((res) => {
    batchOption.value = res.data ? [...new Set(res.data)] : [];
  });
}
getBatchOption();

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
      (item) => item.teamType == value
    );
    lawyerArr.forEach((item) => {
      lawyerOptions.value = item.categoryList;
    });
  } else {
    resetTeamTree();
  }
};
// 放入预分案池
const preCase = (command) => {
  if (command == "1") {
    let obj = {};
    if (checkedType.value[0] === "本页选中" || checkedType.value.length === 0) {
      obj = caseIds.value;
    } else {
      obj = queryParamsHandle();
      // obj = JSON.parse(JSON.stringify(queryParams.value));
    }
    let objStorage = {
      checkedType: checkedType.value[0] ? checkedType.value[0] : undefined,
      query: obj,
      totalRemainingClaims: statistics.value.totalRemainingClaims,
    };
    let time = new Date().getTime();

    localStorage.setItem(`${time}`, JSON.stringify(objStorage));
    router.push({
      path: `/assets/preallocation-allocationpool/preCase/${time}`,
      query: { time },
    });
  } else {
    proxy.$refs["telementPreRef"].opendialog();
  }
};

//移出预分案池
const remove = (command) => {
  if (command == "1") {
    ElMessageBox.confirm(
      `
    <div>
      <div style="color:#303133;font-size:14px;">
        此操作将对案件移出预分案池，是否继续？
      </div>
    </div>
    `,
      "提示",
      {
        dangerouslyUseHTMLString: true,
        type: "warning",
        confirmButtonText: "确定",
        cancelButtonText: "取消",
      }
    )
      .then(() => {
        let obj = {};
        if (
          checkedType.value[0] === "本页选中" ||
          checkedType.value.length === 0
        ) {
          obj.caseIds = caseIds.value;
          obj.allQuery = false;
        } else {
          obj = queryParamsHandle();
          delete obj.pageSize;
          delete obj.pageNum;
          obj.allQuery = true;
          loading.value = true;
        }

        removeCasePool(obj)
          .then((res) => {
            proxy.$modal.msgSuccess("移出预分案池成功");
            getList();
          })
          .catch((err) => {
            console.error(err, "err");
          })
          .finally(() => {
            loading.value = false;
          });
      })
      .catch(() => {
        console.log("取消移出预分案池");
      });
  } else {
    proxy.$refs["telementPreComRef"].opendialog(
      "模板移出预分案池",
      importRemoveCasePool
    );
  }
};

//锁定
const lock = (command) => {
  if (command == "1") {
    let data = {
      allQuery: false,
    };
    // proxy.$refs["handLockRef"].openDialog();
    if (checkedType.value[0] === "本页选中" || checkedType.value.length === 0) {
      data.caseIds = caseIds.value;
    } else {
      data = queryParamsHandle();
      delete data.pageSize;
      delete data.pageNum;
      data.allQuery = true;
    }
    proxy.$refs["handLockRef"].openDialog(data);
  } else {
    console.log("模板锁定");
    proxy.$refs["telementPreComRef"].opendialog("模板锁定", importLock);
  }
};

//解除锁定
const unlockFun = (command) => {
  if (command == "1") {
    console.log("解除锁定");
    ElMessageBox.confirm(
      `
    <div>
      <div style="color:#303133;font-size:14px;">
        案件预分案状态操作为“待分案”状态。是否继续？
      </div>
      <div style="color:#909399;font-size:12px;margin-top:6px;">
        待分案状态下的案件可以进行预分案操作
      </div>
    </div>
    `,
      "提示",
      {
        dangerouslyUseHTMLString: true,
        type: "warning",
        confirmButtonText: "确定",
        cancelButtonText: "取消",
      }
    )
      .then(() => {
        console.log("确定解除锁定");
        let obj = {};
        if (
          checkedType.value[0] === "本页选中" ||
          checkedType.value.length === 0
        ) {
          obj.caseIds = caseIds.value;
          obj.allQuery = false;
        } else {
          obj = queryParamsHandle();
          delete obj.pageSize;
          delete obj.pageNum;
          obj.allQuery = true;
        }
        unlock(obj)
          .then((res) => {
            proxy.$modal.msgSuccess("解除锁定成功");
            getList();
          })
          .catch((err) => {
            console.error(err, "err");
          });
      })
      .catch(() => {
        console.log("取消解除锁定");
      });
  } else {
    console.log("模板解除锁定");
    proxy.$refs["telementPreComRef"].opendialog("模板解除锁定", importUnlock);
  }
};
let isUpdate = false;
//更新案件
function updateCaseFun() {
  if(isUpdate) {
    proxy.$modal.msgWarning("正在更新中，请勿重复操作");
    return;
  }
  isUpdate = true;
  updateCase().then(() => {
    proxy.$modal.msgSuccess("更新案件成功");
    getList();
  }).finally(() => {
    isUpdate = false;
  });
}

//导出
function exportCaseFun() {
  proxy.$refs["exportdialogRef"].opendialog();
}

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
  
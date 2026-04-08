<template>
  <div class="mt20">
    <el-form :model="queryParams" ref="queryRef" :inline="true" class="form-content h-50 mt20"
      :class="{ 'h-auto': showSearch }" label-width="120px">
      <el-form-item label="案件ID" prop="caseId">
        <el-input v-model="queryParams.caseId" placeholder="请输入案件ID，多个用英文逗号分隔" clearable
          style="width: 320px" @blur="handleCaseIdInput" @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="借款人" prop="clientName">
        <el-input v-model="queryParams.clientName" placeholder="请输入借款人" clearable style="width: 320px"
          @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="证件号码" prop="clientIdcard">
        <el-input v-model="queryParams.clientIdcard" placeholder="请输入证件号码" clearable style="width: 320px"
          @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="委托金额" prop="yhDebtAmount">
        <el-input v-model="queryParams.yhDebtAmount" placeholder="请输入委托金额" clearable style="width: 320px"
          oninput="value=value.replace(/[^\d.]/g, '').replace(/\.{2,}/g, '.').replace(/(\..*)\./g, '$1')"
          @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="债权金额" prop="entrustMoney">
        <el-input v-model="queryParams.entrustMoney" placeholder="请输入债权金额" clearable style="width: 320px"
          oninput="value=value.replace(/[^\d.]/g, '').replace(/\.{2,}/g, '.').replace(/(\..*)\./g, '$1')"
          @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="债权本金" prop="residualPrincipal">
        <el-input v-model="queryParams.residualPrincipal" placeholder="请输入债权本金" clearable style="width: 320px"
          oninput="value=value.replace(/[^\d.]/g, '').replace(/\.{2,}/g, '.').replace(/(\..*)\./g, '$1')"
          @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="减免金额" prop="amountDeduction">
        <el-input v-model="queryParams.amountDeduction" placeholder="请输入减免金额" clearable style="width: 320px"
          oninput="value=value.replace(/[^\d.]/g, '').replace(/\.{2,}/g, '.').replace(/(\..*)\./g, '$1')"
          @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="资产包名称" prop="packageNameList">
        <el-select v-model="packageNameList" placeholder="请输入或选择资产包名称" clearable filterable :reserve-keyword="false"
          multiple collapse-tags collapse-tags-tooltip :loading="selectLoading" @visible-change="getPackList"
          @change="changePackageName" style="width: 320px">
          <el-option v-for="item in backList" :key="item" :label="item" :value="item" />
        </el-select>
      </el-form-item>
      <el-form-item label="申请时间" prop="createTime">
        <el-date-picker v-model="queryParams.createTime" style="width: 320px" value-format="YYYY-MM-DD HH:mm:ss"
          type="daterange" range-separator="-" start-placeholder="开始日期" end-placeholder="结束日期"></el-date-picker>
      </el-form-item>
      <el-form-item label="批次号" prop="batchNum">
        <el-select v-model="queryParams.batchNum" placeholder="请输入或选择批次号" clearable filterable :reserve-keyword="false"
          @visible-change="BatchList" :loading="selectLoading" style="width: 320px">
          <el-option v-for="item in batchs" :key="item.info" :label="item.info" :value="item.info" />
        </el-select>
      </el-form-item>
      <el-form-item label="申请人" prop="registrar">
        <el-input v-model="queryParams.registrar" placeholder="请输入申请人" clearable style="width: 320px"
          @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="处理时间" prop="approveTime">
        <el-date-picker v-model="queryParams.approveTime" style="width: 320px" value-format="YYYY-MM-DD HH:mm:ss"
          type="daterange" range-separator="-" start-placeholder="开始日期" end-placeholder="结束日期"></el-date-picker>
      </el-form-item>
      <el-form-item label="委案日期" prop="entrustingCaseDate">
        <el-date-picker v-model="queryParams.entrustingCaseDate" style="width: 320px" value-format="YYYY-MM-DD"
          type="daterange" range-separator="-" start-placeholder="开始日期" end-placeholder="结束日期"></el-date-picker>
      </el-form-item>
      <el-form-item label="退案日期" prop="returnCaseDate">
        <el-date-picker v-model="queryParams.returnCaseDate" style="width: 320px" value-format="YYYY-MM-DD"
          type="daterange" range-separator="-" start-placeholder="开始日期" end-placeholder="结束日期"></el-date-picker>
      </el-form-item>
      <el-form-item label="审批状态" prop="examineState">
        <el-select v-model="queryParams.examineState" multiple collapse-tags collapse-tags-tooltip
          placeholder="请输入或选择审核状态" clearable filterable :reserve-keyword="false" @visible-change="ExamineStates"
          :loading="selectLoading" style="width: 320px">
          <el-option v-for="item in ExamineOptions" :key="item.info" :label="item.info" :value="item.info" />
        </el-select>
      </el-form-item>
      <el-form-item label="委案批次号" prop="entrustingBatchNums">
        <el-select v-model="queryParams.entrustingBatchNums" multiple collapse-tags collapse-tags-tooltip
          placeholder="请输入或选择委案批次号" clearable filterable :reserve-keyword="false" :loading="selectLoading"
          style="width: 320px">
          <el-option v-for="item in entrusteNumOption" :key="item.info" :label="item.info" :value="item.info" />
        </el-select>
      </el-form-item>
      <el-form-item label="机构名称" prop="outsourcingTeamId">
        <el-select v-model="queryParams.outsourcingTeamId" multiple collapse-tags collapse-tags-tooltip
          placeholder="请选择机构名称" clearable filterable :reserve-keyword="false" style="width: 320px">
          <el-option-group v-for="group in teamOption" :key="group.label" :label="group.label">
            <el-option v-for="item in group.children" :key="item.label" :label="item.label" :value="item.id" />
          </el-option-group>
        </el-select>
      </el-form-item>
      <el-form-item label="还款日所属账龄" prop="repayAgeingList">
        <el-select v-model="queryParams.repayAgeingList" multiple collapse-tags collapse-tags-tooltip
          placeholder="请选择还款日所属账龄" clearable filterable :reserve-keyword="false" :loading="selectLoading"
          style="width: 320px" @visible-change="getAgeRangeOptions">
          <el-option v-for="item in ageRangeOptions" :key="item.info" :label="item.info" :value="item.info" />
        </el-select>
      </el-form-item>
      <el-form-item label="还款时间" prop="billRepaymentTime">
        <el-date-picker v-model="queryParams.billRepaymentTime" style="width: 320px" value-format="YYYY-MM-DD"
          type="daterange" range-separator="-" start-placeholder="开始日期" end-placeholder="结束日期"></el-date-picker>
      </el-form-item>
      <el-form-item label="锁定时间" prop="billLockTime">
        <el-date-picker v-model="queryParams.billLockTime" style="width: 320px" value-format="YYYY-MM-DD"
          type="daterange" range-separator="-" start-placeholder="开始日期" end-placeholder="结束日期"></el-date-picker>
      </el-form-item>
    </el-form>
    <div class="text-center">
      <el-button type="primary" icon="Search" @click="antiShake(handleQuery)">搜索</el-button>
      <el-button icon="Refresh" @click="antiShake(resetQuery)">重置</el-button>
    </div>
    <div class="handle-div mt20 mb10">
      <el-button v-if="activeTab == '2' && checkPermi(['assets:caseApprove:notpass'])" type="warning" plain
        :disabled="single || loading" @click="approveHandle">不通过</el-button>
      <el-button v-if="activeTab == '0' && settleState == '结清还款' && checkPermi(['assets:caseApprove:Prove'])"
        type="primary" plain :disabled="single || loading" @click="createSettleProve">下发结清证明</el-button>
        <el-button v-if=" checkPermi(['assets:caseApprove:startBill'])" type="primary" plain
        :disabled="activeTab !== '2' || loading" @click="startRec">开始对账</el-button>
      <div class="top-right-btn">
        <el-radio-group class="mr20" v-model="settleState" @change="settleStateChange">
          <el-radio label="全部">全部</el-radio>
          <el-radio label="部分还款">部分还款</el-radio>
          <el-radio label="结清还款">结清还款</el-radio>
        </el-radio-group>
        <el-button icon="Download" :disabled="single"
          v-if="activeTab != 8 && checkPermi(['assets:caseApprove:caseExport'])" @click="download">导出</el-button>
      </div>
    </div>
    <el-row>
      <el-checkbox-group v-model="checkedType" @change="checkedTypeChange" :disabled="caseList.length === 0">
        <el-checkbox v-for="item in checkStatus" :key="item.label" :label="item.label"
          :indeterminate="item.indeterminate" />
      </el-checkbox-group>

      <div class="text-flex ml20">
        <span>案件量（件）：</span>
        <span class="text-danger">
          {{ ids?.length > 0 ? proxy.formatAmountWithComma(statistics.caseNum || 0) : 0 }}</span>
        <span class="ml10">还款总金额（元）：</span>
        <span class="text-danger">
          {{ statistics.caseNum > 0 ? proxy.numFilter(statistics.payMoney || 0) : 0 }}</span>
      </div>

      <right-toolbar v-model:showSearch="showSearch" :columns="columns" @queryTable="getList" :tabTitle="tabTitle"></right-toolbar>
    </el-row>

    <el-tabs class="mb8" v-model="activeTab" @tab-click="tabChange">
      <el-tab-pane label="待主管审核" name="-1" />
      <el-tab-pane label="待处理" name="2" />
      <el-tab-pane label="已同意" name="0" />
      <el-tab-pane label="未同意" name="1" />
      <el-tab-pane label="已退案关闭" name="4" />
      <el-tab-pane label="其他审批数据" name="8" v-if="isAdmin" />
      <el-tab-pane label="全部" name="全部" />
    </el-tabs>

    <el-table v-loading="loading" ref="multipleTableRef" :data="caseList" @selection-change="handleSelectionChange"
      @sort-change="sortChange">
      <el-table-column type="selection" :selectable="checkSelectable" width="30px" align="right" />
      <el-table-column label="资产包名称" align="center" width="160" key="packageName" prop="packageName"
        v-if="columns[0].visible" />
      <el-table-column label="案件ID" width="120" align="center" key="id" prop="id" v-if="columns[1].visible">
        <template #default="{ row }">
          <el-button type="text" v-if="row.button == 0" @click="toDetails(row)">{{ row.caseId }}</el-button>
          <span v-else>{{ row.caseId }}</span>
        </template>
      </el-table-column>
      <el-table-column label="借款人" width="100" align="center" key="clientName" prop="clientName"
        v-if="columns[2].visible" />
      <el-table-column label="证件号码" width="180" align="center" key="clientIdcard" prop="clientIdcard"
        v-if="columns[3].visible" />
      <el-table-column label="委托金额" width="120" align="center" key="yhDebtAmount" prop="yhDebtAmount"
        v-if="columns[21].visible">
        <template #default="{ row }"> {{ numFilter(row.yhDebtAmount || 0) }} </template>
      </el-table-column>
      <el-table-column label="债权金额" width="120" align="center" key="entrustMoney" prop="entrustMoney"
        v-if="columns[22].visible">
        <template #default="{ row }"> {{ numFilter(row.entrustMoney || 0) }} </template>
      </el-table-column>
      <el-table-column label="债权本金" width="120" align="center" key="residualPrincipal" prop="residualPrincipal"
        v-if="columns[28].visible">
        <template #default="{ row }"> {{ numFilter(row.residualPrincipal || 0) }} </template>
      </el-table-column>
      <el-table-column label="减免金额" width="120" align="center" key="amountDeduction" prop="amountDeduction"
        v-if="columns[24].visible">
        <template #default="{ row }"> {{ numFilter(row.amountDeduction || 0) }} </template>
      </el-table-column>
      <el-table-column label="还款金额" width="120" align="center" key="repaymentMoney" prop="repaymentMoney"
        sortable="repaymentMoney" v-if="columns[4].visible">
        <template #default="{ row }"> {{ numFilter(row.repaymentMoney || 0) }} </template>
      </el-table-column>
      <el-table-column label="还款渠道" width="120" align="center" key="repaymentMode" prop="repaymentMode"
        v-if="columns[5].visible" />
      <el-table-column label="交易时间" width="120" align="center" key="repaymentDate" prop="repaymentDate"
        sortable="repaymentDate" v-if="columns[6].visible" />
      <el-table-column label="还款时间" width="160" align="center" key="billRepaymentTime" prop="billRepaymentTime"
        v-if="columns[30].visible" />
      <el-table-column label="锁定时间" width="160" align="center" key="billLockTime" prop="billLockTime"
        v-if="columns[31].visible" />
      <el-table-column label="还款日所属账龄" width="140" align="center" key="repayAgeing" prop="repayAgeing"
        v-if="columns[29].visible" />
      <el-table-column label="转账人姓名" width="120" align="center" key="transferorName" prop="transferorName"
        v-if="columns[7].visible" />
      <el-table-column label="转账人账号" width="120" align="center" key="accountNumber" prop="accountNumber"
        v-if="columns[8].visible" />
      <el-table-column label="交易流水号" width="180" align="center" key="orderNo" prop="orderNo"
        v-if="columns[9].visible" />
      <el-table-column label="委案批次号" width="180" align="center" key="entrustingCaseBatchNum"
        prop="entrustingCaseBatchNum" v-if="columns[10].visible" />
      <el-table-column label="证件类型" width="120" align="center" key="clientIdType" prop="clientIdType"
        v-if="columns[11].visible" />
      <el-table-column label="机构名称" width="160" align="center" key="outsourcingTeamName" prop="outsourcingTeamName"
        v-if="columns[12].visible" />
      <el-table-column label="申请人" width="160" align="center" key="registrar" prop="registrar"
        v-if="columns[13].visible" />
      <el-table-column label="申请时间" align="center" key="createTime" prop="createTime" width="160"
        v-if="columns[14].visible" />
      <el-table-column label="代还申请" align="center" key="delegatedExamineState" prop="delegatedExamineState" width="160"
        v-if="columns[32].visible" :formatter="row => row.delegatedExamineState || '-'" />
      <el-table-column label="还款类型" width="120" align="center" key="repaymentType" prop="repaymentType"
        v-if="columns[15].visible" />
      <el-table-column label="还款阶段" width="120" align="center" key="repaymentStage" prop="repaymentStage"
        v-if="columns[16].visible" />
      <template v-if="activeTab != -1">
        <el-table-column label="处理状态" width="120" align="center" key="approveStart" prop="approveStart"
          :formatter="row => handleStateEnum[row.approveStart]" v-if="columns[17].visible" />
        <el-table-column label="处理人" width="120" align="center" key="reviewer" prop="reviewer"
          v-if="columns[18].visible" />
        <el-table-column label="处理时间" width="160" align="center" key="approveTime" prop="approveTime"
          v-if="columns[19].visible" />
        <el-table-column label="审核状态" width="120" align="center" key="examineState" prop="examineState"
          v-if="columns[20].visible">
          <template #default="{ row, $index }">
            <el-popover placement="bottom" :width="550" :ref="`popover-${$index}`" trigger="click">
              <template #reference>
                <el-button @click="showPopover(row)" type="text">{{ row.examineState }}</el-button>
              </template>
              <el-table :data="gridData">
                <el-table-column width="200" property="approveTime" label="处理时间" />
                <el-table-column property="userName" label="处理人" show-overflow-tooltip />
                <el-table-column property="approveStart" label="处理状态"
                  :formatter="row => approveStateEnum[row.approveStart] || '--'" />
                <el-table-column width="150" property="refuseReason" label="原因"
                  v-if="['未通过', '已退案关闭'].includes(row.examineState)" />
              </el-table>
            </el-popover>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="280px" fixed="right">
          <template #default="{ row }">
            <div v-if="row.examineState != '已退案关闭' && activeTab != 8">
              <el-button type="text" v-hasPermi="['assets:caseApprove:paymentCheck']" @click="openVoucher(row)">
                查看凭证
              </el-button>
              <el-button type="text" v-if="row.state === '已通过'" v-hasPermi="['assets:caseApprove:review']"
                @click="openReview(row)">
                复核
              </el-button>
              <el-button type="text" v-hasPermi="['assets:caseApprove:reviewRecord']" @click="openReviewRecord(row)"
                v-if="row.reviewFlag === 1">
                复核记录
              </el-button>
              <el-button v-if="[null, 2].includes(row.approveStart) && checkPermi(['assets:caseApprove:notpass'])"
                type="text" @click="approveHandle(row)" :disabled="loading || row.authority == 0">不通过</el-button>
              <el-button v-if="[null, 2].includes(row.approveStart) && checkPermi(['assets:caseApprove:checkalter'])"
                type="text" :disabled="loading || row.authority == 0" @click="openCheckalter(row)">修正</el-button>
              <el-button
                v-if="[null, 2].includes(row.approveStart) && checkPermi(['assets:caseApprove:relationBelong'])"
                type="text" :disabled="loading || row.authority == 0" @click="openDrawer(row)">关联未归属</el-button>
              <el-button
                v-if="row.repaymentType === '结清还款' && row.examineStateCode == '3' && !row.settleCertificateUrl && checkPermi(['assets:caseApprove:Prove'])"
                type="text" :disabled="loading" @click="createSettleProve(row, 1)">下发结清证明</el-button>
              <el-button v-if="row.settleCertificateUrl && checkPermi(['assets:caseApprove:download'])" type="primary"
                :disabled="loading" @click="downSettleProve(row.settleCertificateUrl)">下载结清证明</el-button>
            </div>
          </template>
        </el-table-column>
      </template>
    </el-table>

    <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum"
      v-model:limit="queryParams.pageSize" @pagination="getList" />

    <el-dialog title="回款审核" v-model="open" width="600px" append-to-body :before-close="cancel"
      :close-on-click-modal="false">
      <el-form :model="form" :rules="rules" ref="formRef" label-width="68px">
        <el-form-item label="类型" prop="notPassType">
          <el-select v-model="form.notPassType" placeholder="请选择" style="width: 300px">
            <el-option v-for="item in notPassTypes" :key="item.code" :label="item.info" :value="item.code"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="审核原因" prop="reason">
          <el-input type="textarea" show-word-limit maxlength="300" v-model="form.reason" placeholder="请输入"></el-input>
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" :loading="subloading" @click="submit">确 定</el-button>
          <el-button @click="cancel">取 消</el-button>
        </div>
      </template>
    </el-dialog>

    <el-dialog title="案件回款" v-model="checkalter.open" width="630px" append-to-body>
      <el-form :model="checkalter.form" :rules="checkalter.rules" ref="checkalterformRef" label-width="200px">
        <el-form-item label="还款类型" prop="repaymentType">
          <el-radio-group v-model="checkalter.form.repaymentType">
            <el-radio label="结清还款">结清还款</el-radio>
            <el-radio label="部分还款">部分还款</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="还款渠道" prop="repaymentMode">
          <el-select v-model="checkalter.form.repaymentMode" @change="repaymentModeChoose" placeholder="请选择">
            <el-option v-for="item in repayOptions" :key="item.code" :label="item.info" :value="item.info"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="还款阶段" prop="repaymentStage">
          <el-select v-model="checkalter.form.repaymentStage" placeholder="请选择">
            <el-option v-for="item in repaymentStageOption" :key="item.dictLabel" :label="item.dictLabel"
              :value="item.dictLabel" />
          </el-select>
        </el-form-item>
        <el-form-item v-if="mustfield.indexOf('转账人账号') > -1" label="转账人账号" prop="accountNumber">
          <el-input v-model="checkalter.form.accountNumber" placeholder="请输入转账人账号" style="width: 300px" />
        </el-form-item>
        <el-form-item v-if="mustfield.indexOf('支付宝账号') > -1" label="支付宝账号" prop="alipayAccoun">
          <el-input v-model="checkalter.form.alipayAccoun" placeholder="请输入支付宝账号" style="width: 300px" />
        </el-form-item>
        <el-form-item v-if="mustfield.indexOf('交易流水号') > -1" label="交易流水号" prop="orderNo">
          <el-input v-model="checkalter.form.orderNo" placeholder="请输入交易流水号" style="width: 300px" />
        </el-form-item>
        <el-form-item v-if="mustfield.indexOf('对方开户机构') > -1" label="对方开户机构" prop="ycAccountAgency">
          <el-input v-model="checkalter.form.ycAccountAgency" placeholder="请输入对方开户机构" style="width: 300px" />
        </el-form-item>
        <el-form-item v-if="mustfield.indexOf('贷方发生额/元(收入)') > -1" label="还款金额" prop="repaymentMoney">
          <el-input v-inputMoney v-model="checkalter.form.repaymentMoney" placeholder="请输入还款金额" style="width: 300px" />
        </el-form-item>
        <el-form-item v-if="mustfield.indexOf('交易时间') > -1" label="交易时间" prop="repaymentDate">
          <el-date-picker v-model="checkalter.form.repaymentDate" type="date" placeholder="请选择交易时间" />
        </el-form-item>
        <el-form-item label="转账是否为本人" prop="myself">
          <el-radio-group v-model="checkalter.form.myself">
            <el-radio v-for="(v, i) in isNoEnum" :key="+i" :label="+i">{{ v }}</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item v-if="checkalter.form.myself == 0" label="实际转账人姓名" prop="transferorName">
          <el-input v-model="checkalter.form.transferorName" placeholder="请输入实际转账人姓名" maxlength="20" />
        </el-form-item>
        <el-form-item v-if="checkalter.form.isInstalments" label="请填写分期期数" prop="repaymentInstalments">
          <el-input style="width:90%;" v-model="checkalter.form.repaymentInstalments" placeholder="请填写分期期数"
            maxlength="20" />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" @click="checkalterSubmit">下一步，关联未归属</el-button>
          <el-button @click="checkalterCancel">取 消</el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 案件通过信息 -->
    <ToolTipBoxDialog ref="toolTipBoxDialogRef" align="right" confirmText="不通过" @submit="approveHandle"
      @cancel="listCancel" />

    <!-- 关联未归属 -->
    <billVue :data="checkalter.form" ref="billRef" @parentgetList="getList" v-model:checkalterOpen="checkalter.open"
      :settleState="settleState" />

    <!-- 图片预览 -->
    <el-image-viewer ref="imageView" v-if="showImageViewer" hide-on-click-modal :url-list="[url]" @close="close" />

    <!-- 复核弹框 -->
    <Review ref="ReviewRef" :getList="getList" />

    <!-- 复核记录弹框 -->
    <ReviewRecord ref="ReviewRecordRef" :getList="getList" />
  </div>
</template>

<script setup>
import { ElLoading } from "element-plus";
import billVue from "./paymentpart/bill";
import Review from "../dialog/review.vue";
import ReviewRecord from "../dialog/reviewRecord.vue";
import {
  getHideConfig,
} from '@/api/rightBtn'
import {
  repaymentList,
  repaymentListCount,
  repaymentNotPass,
  getNotPassType,
  getRepaymentOptions,
  getRegisterPayment,
  getRepaymentInfo,
  settleCertificate,
  relevanceDetermine,
  getRepayAgeingOption,
  startReconciliation
} from "@/api/assets/caseApprove/payment";
import { getRepaymentStageEnumsApi } from "@/api/options";
import { getProceIndex } from "@/api/assets/caseApprove";
import { getTeamTree } from "@/api/team/team";
import { approveStateEnum, handleStateEnum, isNoEnum } from "@/utils/enum";

import { getExamineStates } from "@/api/assets/caseApprove/allocated";
import { getBatchNums, getEntrustingCaseBatchNums } from "@/api/assets/casemanage";
import { getPackName } from "@/api/assets/asset/asset";

import { checkPermi } from "@/utils/permission";
import { numFilter, blobToOriginalData } from "@/utils/common";
const props = defineProps({
  code: { type: [String, Number] },
});
const store = useStore()
const emit = defineEmits();
const router = useRouter()
const { proxy } = getCurrentInstance();
let tabTitle ='回款审批'
const queryParams = ref({
  pageNum: 1,
  pageSize: 10,
  entrustMoney: undefined, // 委托金额
  yhDebtAmount: undefined, // 债权金额
  residualPrincipal: undefined, // 债权本金
  amountDeduction: undefined, // 减免金额
  repayAgeingList: [], // 还款日所属账龄
  approveTime: [],
  createTime: [],
  entrustingCaseDate: [],
  returnCaseDate: [],
  billRepaymentTime: [], // 还款时间
  billLockTime: [], // 锁定时间
});
const packageNameList = ref([]);
const gridData = ref([]);
const single = ref(true);

const repaymentStageOption = ref([]);
const showSearch = ref(false);
const checkedType = ref([]);
const checkStatus = ref([
  { label: "本页选中", is_settle: "1", indeterminate: false },
  { label: "搜索结果全选", is_settle: "2", indeterminate: false },
]);
const allQuery = ref(false);
const ids = ref([]);
const selectedArr = ref([]);
const statistics = ref({
  caseNum: 0,
  payMoney: 0,
});
const settleState = ref("全部");
const activeTab = ref("2");

const selectLoading = ref(false);
const backList = ref([]);
const batchs = ref([]);
const entrusteNumOption = ref([]);
const teamOption = ref([]);
const ExamineOptions = ref([]);
const ageRangeOptions = ref([]);

const caseList = ref([]);
const loading = ref(false);
const total = ref(0);

const rangFields = ["approveTime", "createTime", "entrustingCaseDate", "returnCaseDate", "billRepaymentTime", "billLockTime"]; //范围字段

// 图片预览
const url = ref([]);
const showImageViewer = ref(false);
const imageView = ref(null);
const ReviewRef = ref(null);
const ReviewRecordRef = ref(null);

/**
 * 回款审核
 * */
const open = ref(false);
const subloading = ref(false);
const notPassTypes = ref([]);
const data = reactive({
  form: {},
  rules: {
    notPassType: [{ required: true, message: "请选择类型", trigger: "change" }],
  },
});
const { form, rules } = toRefs(data);

/**
 * 核销
 */
const checkalter = ref({
  open: false,
  form: {},
  rules: {
    myself: [{ required: true, message: "请选择转账是否为本人！", trigger: "blur" }],
    repaymentType: [{ required: true, message: "请选择还款类型！", trigger: "blur" }],
    repaymentMode: [{ required: true, message: "请选择还款渠道！", trigger: "change" }],
    transferorName: [{ required: true, message: "请输入实际转账人姓名", trigger: "blur" }],
    accountNumber: [{ required: true, message: "请输入转账人账号！", trigger: "blur" }],
    repaymentStage: [{ required: true, message: "请输入还款阶段！", trigger: "blur" }],
    ycAccountAgency: [
      { required: true, message: "请输入对方开户机构！", trigger: "blur" },
    ],
    alipayAccoun: [{ required: true, message: "请输入支付宝账号！", trigger: "blur" }],
    orderNo: [
      { required: true, message: "请输入交易流水！", trigger: "blur" },
    ],
    repaymentInstalments: [
      { required: true, message: "请填写分期期数！", trigger: "blur" },
      { pattern: /^[0-9]+$/, message: "请输入数字", trigger: "blur", },
    ],
    repaymentMoney: [
      { required: true, message: "请输入贷方发生额/元(收入)！", trigger: "blur" },
      {
        pattern: /(^[1-9]([0-9]+)?(\.[0-9]{1,2})?$)|(^(0){1}$)|(^[0-9]\.[0-9]([0-9])?$)/,
        message: "请输⼊正确的格式,可保留两位⼩数",
      },
    ],
    repaymentDate: [{ required: true, message: "请选择交易时间！", trigger: "change" }],
  },
});
const repayOptions = ref([]);
const mustfield = ref([]); //还款渠道的必填字段
const subFields = {
  //所有有可能提交的字段
  "转账人姓名": "transferorName",
  "转账人账号": "accountNumber",
  "交易流水": "orderNo",
  "贷方发生额/元(收入)": "repaymentMoney",
  "交易时间": "repaymentDate",
  "对方开户机构": "ycAccountAgency",
};

//列显示/隐藏
const columns = ref([
  { "key": 0, "label": "资产包名称", "visible": true },
  { "key": 1, "label": "案件ID", "visible": true },
  { "key": 2, "label": "借款人", "visible": true },
  { "key": 3, "label": "证件号码", "visible": true },
  { "key": 4, "label": "还款金额", "visible": true },
  { "key": 5, "label": "还款渠道", "visible": true },
  { "key": 6, "label": "交易时间", "visible": true },
  { "key": 7, "label": "转账人姓名", "visible": true },
  { "key": 8, "label": "转账人账号", "visible": true },
  { "key": 9, "label": "交易流水号", "visible": true },
  { "key": 10, "label": "委案批次号", "visible": true },
  { "key": 11, "label": "证件类型", "visible": true },
  { "key": 12, "label": "机构名称", "visible": true },
  { "key": 13, "label": "申请人", "visible": true },
  { "key": 14, "label": "申请时间", "visible": true },
  { "key": 15, "label": "还款类型", "visible": true },
  { "key": 16, "label": "还款阶段", "visible": true },
  { "key": 17, "label": "处理状态", "visible": true },
  { "key": 18, "label": "处理人", "visible": true },
  { "key": 19, "label": "处理时间", "visible": true },
  { "key": 20, "label": "审核状态", "visible": true },
  { "key": 21, "label": "委托金额", "visible": true },
  { "key": 22, "label": "债权金额", "visible": true },
  { "key": 23, "label": "债权本金", "visible": true },
  { "key": 24, "label": "减免金额", "visible": true },
  { "key": 25, "label": "扣除金额", "visible": true },
  { "key": 26, "label": "YH债务金额", "visible": true },
  { "key": 27, "label": "委托金额", "visible": true },
  { "key": 28, "label": "债权本金", "visible": true },
  { "key": 29, "label": "还款日所属账龄", "visible": true },
  { "key": 30, "label": "还款时间", "visible": true },
  { "key": 31, "label": "锁定时间", "visible": true },
  { "key": 32, "label": "代还申请", "visible": true }
]);
//获取之前配置的隐藏列
onMounted(() => {
  getHideConfig({tabTitle}).then((res)=>{
    columns.value = columns.value.map(item => {
        return {
          ...item,
          visible: !res.data.valueList.includes(item.label)
        };
      });
  })
});

//获取列表
function getList() {
  loading.value = true;
  queryParams.value.approveState = activeTab.value == "全部" ? undefined : activeTab.value;
  queryParams.value.repaymentType = settleState.value == "全部" ? undefined : settleState.value;
  let req = JSON.parse(JSON.stringify(proxy.addFieldsRange(queryParams.value, rangFields)));
  req.approveTime2 = req.approveTime2?.replace(/\d{2}:\d{2}:\d{2}$/, "23:59:59");
  req.createTime2 = req.createTime2?.replace(/\d{2}:\d{2}:\d{2}$/, "23:59:59");
  req.billRepaymentTime2 = req.billRepaymentTime2?.replace(/\d{2}:\d{2}:\d{2}$/, "23:59:59");
  req.billLockTime2 = req.billLockTime2?.replace(/\d{2}:\d{2}:\d{2}$/, "23:59:59");
  req.entrustingBatchNums = req.entrustingBatchNums ? String(req.entrustingBatchNums) : ''
  if (req.outsourcingTeamId) {
    req.outsourcingTeamId = req.outsourcingTeamId.map(item => item.split(':')[1])
    req.outsourcingTeamId = String(req.outsourcingTeamId)
  }
  if (req.examineState) {
    req.examineState = String(req.examineState)
  }

  // 处理案件ID，将逗号分隔的字符串转换为逗号拼接的字符串格式
  if (req.caseId) {
    req.caseIdsArr = req.caseId.split(',').filter(id => id.trim()).join(',');
    delete req.caseId;
  }

  // if (req.repayAgeingList && req.repayAgeingList.length > 0) {
  //   req.repayAgeingList = req.repayAgeingList.join(',')
  // }
  repaymentList(req).then((res) => {
    caseList.value = res.rows;
    total.value = res.total;
    loading.value = false;
  }).finally(() => {
    selectedArr.value = [];
    ids.value = [];
    loading.value = false;
  });
}
getList();

// 跳转详情
function toDetails(row) {
  const path = `/assets/caseManage-details/caseDetails/${row.caseId}`
  router.push({ path })
}
//全选类型
function checkedTypeChange(val) {
  checkedType.value.length > 1 && checkedType.value.shift(); //单选
  if (checkedType.value.length === 0) {
    //全不选
    proxy.$refs["multipleTableRef"].clearSelection();
    checkStatus.value[0].indeterminate = false;
  } else {
    caseList.value.length > 0 &&
      caseList.value.map((item) => {
        proxy.$refs["multipleTableRef"].toggleRowSelection(item, true);
      });
  }
  if (checkedType.value[0] == "搜索结果全选") {
    checkStatus.value[0].indeterminate = false;
    allQuery.value = true;
  } else {
    allQuery.value = false;
  }
}

//气泡框展示
function showPopover(row) {
  let req = { applyId: row.id, code: props.code };
  getProceIndex(req).then((res) => {
    gridData.value = res.data;
  })
}

//不通过取消
function listCancel() {
  getList()
}

// 处理案件ID输入，自动转换中文逗号为英文逗号
function handleCaseIdInput() {
  if (queryParams.value.caseId) {
    // 将中文逗号转换为英文逗号
    queryParams.value.caseId = queryParams.value.caseId.replace(/，/g, ',');
    // 去除多余的空格
    queryParams.value.caseId = queryParams.value.caseId.replace(/\s*,\s*/g, ',').trim();
  }
}

//搜索
function handleQuery() {
  ids.value = [];
  selectedArr.value = []
  queryParams.value.pageNum = 1;
  getList();
}

//清除查询
function resetIds() {
  ids.value = [];
  selectedArr.value = [];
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
function checkSelectable() {
  return !allQuery.value;
}

//还款类型查询
function settleStateChange(val) {
  selectedArr.value = [];
  ids.value = [];
  nextTick(() => {
    getList()
  });
}

// 还款阶段
getRepaymentStageEnumsFun()
function getRepaymentStageEnumsFun() {
  getRepaymentStageEnumsApi().then(res => {
    repaymentStageOption.value = res.data
  })
}
//导出
async function download() {
  let req = {};
  if (checkedType.value[0] == "本页选中" || checkedType.value.length === 0) {
    //本页选中
    req.ids = ids.value;
    req.queryParam = {}
    req.queryParam.approveState = activeTab.value == "全部" ? undefined : activeTab.value; // 只有全部时不传，其他都要传
  } else {
    //搜索结果全选
    req.queryParam = JSON.parse(JSON.stringify(proxy.addFieldsRange(queryParams.value, rangFields)));
    req.queryParam.pageNum = undefined;
    req.queryParam.pageSize = undefined;
    req.queryParam.allQuery = true;
    req.queryParam.approveTime2 = req.queryParam?.approveTime2?.replace(/\d{2}:\d{2}:\d{2}$/, "23:59:59");
    req.queryParam.createTime2 = req.queryParam?.createTime2?.replace(/\d{2}:\d{2}:\d{2}$/, "23:59:59");
    if (req.queryParam.outsourcingTeamId) {
      req.queryParam.outsourcingTeamId = req.queryParam.outsourcingTeamId.map(item => item.split(':')[1])
      req.queryParam.outsourcingTeamId = String(req.queryParam.outsourcingTeamId)
    }
    if (req.queryParam.examineState) {
      req.queryParam.examineState = String(req.queryParam.examineState)
    }
    
    // 处理案件ID，将逗号分隔的字符串转换为逗号拼接的字符串格式
    if (req.queryParam.caseId) {
      req.queryParam.caseIdsArr = req.queryParam.caseId.split(',').filter(id => id.trim()).join(',');
      delete req.queryParam.caseId;
    }
    
    // if (req.queryParam.repayAgeingList && req.queryParam.repayAgeingList.length > 0) {
    //   req.queryParam.repayAgeingList = req.queryParam.repayAgeingList.join(',')
    // }
    req.queryParam.approveState = activeTab.value == "全部" ? undefined : activeTab.value; // 只有全部时不传，其他都要传
    req.queryParam.entrustingBatchNums = req.queryParam.entrustingBatchNums ? String(req.queryParam.entrustingBatchNums) : ''
  }
  req.approveState = activeTab.value == "全部" ? undefined : activeTab.value; // 只有全部时不传，其他都要传
  const result = await proxy.downloadforjson("caseManage/approve/exportRepayment", req, `回款数据.xlsx`);
  blobToOriginalData(result).then(array => {
    proxy.$modal.alertWarning(
      `此导出操作已成功提交，请前往导出日志查看导出结果!\n
         任务文件名称：${array.data}`
    )
  }).catch(error => {
    proxy.$modal.alertWarning(`此导出操作已成功提交，请前往导出日志查看导出结果!`)
    console.error('转换出错：', error);
  });
}

//获取案件详情
async function getListCount(isCurrentPageOnly = false) {
  let req = JSON.parse(JSON.stringify(proxy.addFieldsRange(queryParams.value, rangFields)));
  req.allQuery = allQuery.value;
  req.entrustingBatchNums = req.entrustingBatchNums ? String(req.entrustingBatchNums) : ''
  req.outsourcingTeamId = req.outsourcingTeamId ? String(req.outsourcingTeamId.map(item => item.split(':')[1])) : ''
  if (req.examineState) {
    req.examineState = String(req.examineState)
  }

  // 处理案件ID，将逗号分隔的字符串转换为逗号拼接的字符串格式
  if (req.caseId) {
    req.caseIdsArr = req.caseId.split(',').filter(id => id.trim()).join(',');
    delete req.caseId;
  }

  // if (req.repayAgeingList && req.repayAgeingList.length > 0) {
  //   req.repayAgeingList = req.repayAgeingList.join(',')
  // }
  if (!allQuery.value) {
    // 如果是本页选中模式，只传递当前页选中的ID
    if (isCurrentPageOnly) {
      const currentPageIds = selectedArr.value.map((item) => item.id).filter((item) => item);
      req.ids = currentPageIds;
    } else {
      req.ids = ids.value;
    }
  }
  delete req.pageNum;
  delete req.pageSize;
  return new Promise((reslove, reject) => {
    repaymentListCount(req)
      .then((res) => {
        statistics.value.payMoney = res.data;
        reslove(true);
      })
      .catch(() => {
        statistics.value.payMoney = 0;
        reject();
      });
  });
}

//tab
function tabChange() {
  selectedArr.value = [];
  ids.value = [];
  nextTick(() => {
    getList()
  });
}

//下发结清证明
function createSettleProve(row, type) {
  let LoadingInstance = ElLoading.service({
    text: "下发结清证明中...",
    background: "rgba(0, 0, 0, 0.7)",
  });
  try {
    let query = {
      queryParam: {},
    };
    let hint_text = "";
    query.queryParam.allQuery = allQuery.value;
    if (type) {
      //列表操作栏
      query.ids = [row.id];
      query.queryParam.allQuery = false;
      hint_text = "是否确认为该案件生成结清证明!";
    } else {
      hint_text = "是否确认为选中案件生成结清证明!";
      if (checkedType.value.length === 0 || checkedType.value[0] == "本页选中") {
        query.ids = ids.value;
      } else {
        let obj = JSON.parse(JSON.stringify(queryParams.value));
        obj.pageNum = undefined;
        obj.pageSize = undefined;
        if (obj.examineState) {
          obj.examineState = String(obj.examineState)
        }
        // if (obj.repayAgeingList && obj.repayAgeingList.length > 0) {
        //   obj.repayAgeingList = obj.repayAgeingList.join(',')
        // }
        Object.assign(query.queryParam, obj);
      }
    }
    proxy.$modal.confirm(`${hint_text}`).then(() => {
      return settleCertificate(query);
    }).then((res) => {
      getList();
      proxy.$modal.msgSuccess(res.msg);
    }).finally(() => {
      LoadingInstance.close();
    });
  } catch (error) {
    console.log(error);
    LoadingInstance.close();
  }

}

//下载结清证明
function downSettleProve(url) {
  window.open(url);
}

//不通过
async function approveHandle(row) {
  reset();
  getNotPassType()
    .then((res) => {
      notPassTypes.value = res.data;
    })
    .catch(() => {
      return false;
    });
  if (row.id) {
    //单个
    form.value.ids = [row.id];
    form.value.approveState = activeTab.value == "全部" ? undefined : activeTab.value;
  } else {
    //批量
    if (selectedArr.value.length === 0) {
      proxy.$modal.msgWarning("请选择案件后再进行操作～");
      loading.value = false;
      return false;
    }
    if (checkedType.value[0] == "本页选中" || checkedType.value.length === 0) {
      //本页选中
      form.value.ids = ids.value;
      form.value.queryParam = {
        allQuery: false,
      };
    } else {
      //搜索结果全选
      form.value.ids = undefined;
      form.value.queryParam = JSON.parse(JSON.stringify(queryParams.value));
      form.value.queryParam.allQuery = allQuery.value;
      if (form.value.queryParam.outsourcingTeamId) {
        form.value.queryParam.outsourcingTeamId = form.value.queryParam.outsourcingTeamId.map(item => item.split(':')[1])
        form.value.queryParam.outsourcingTeamId = String(form.value.queryParam.outsourcingTeamId)
      }
      if (form.value.queryParam.examineState) {
        form.value.queryParam.examineState = String(form.value.queryParam.examineState)
      }
    }
    // 为批量操作设置approveState
    form.value.approveState = activeTab.value == "全部" ? undefined : activeTab.value;
  }
  open.value = true;
}

//开始对账
function startRec() {
  startReconciliation({}).then((res) => { 
  }).catch((err)=>{console.log('自动对账失败',err)});
}


//重置不通过表单
function reset() {
  proxy.resetForm("formRef");
  form.value = {
    notPassType: undefined,
    reason: undefined,
  };
}

//取消
function cancel() {
  if (subloading.value) return false;
  reset();
  loading.value = false;
  open.value = false;
}

//提交不通过
function submit() {
  subloading.value = true;
  proxy.$refs["formRef"].validate((valid) => {
    if (valid) {
      const reqForm = JSON.parse(JSON.stringify(form.value))
      const queryParam = reqForm.queryParam

      // 确保 approveState 字段存在
      if (!reqForm.approveState) {
        reqForm.approveState = activeTab.value == "全部" ? undefined : activeTab.value;
      }

      if (queryParam) {
        queryParam.entrustingBatchNums = queryParam.entrustingBatchNums ? String(queryParam.entrustingBatchNums) : ''
        queryParam.outsourcingTeamId = queryParam.outsourcingTeamId ? String(queryParam.outsourcingTeamId.map(item => item.split(':')[1])) : ''
        if (queryParam.examineState) {
          queryParam.examineState = String(queryParam.examineState)
        }
        
        // 处理案件ID，将逗号分隔的字符串转换为逗号拼接的字符串格式
        if (queryParam.caseId) {
          queryParam.caseIdsArr = queryParam.caseId.split(',').filter(id => id.trim()).join(',');
          delete queryParam.caseId;
        }
        
        // if (queryParam.repayAgeingList && queryParam.repayAgeingList.length > 0) {
        //   queryParam.repayAgeingList = queryParam.repayAgeingList.join(',')
        // }
        for (const key in queryParam) {
          if (Object.prototype.hasOwnProperty.call(queryParam, key) && Array.isArray(queryParam[key])) {
            if (queryParam[key].length > 0) {
              queryParam[key] = String(queryParam[key])
            } else {
              delete queryParam[key]
            }
          }
        }
        delete queryParam.pageNum
        delete queryParam.pageSize
      }

      repaymentNotPass(reqForm).then((res) => {
        subloading.value = false;
        proxy.$modal.msgSuccess("操作成功！");
        getList()
        cancel();
      }).finally(() => subloading.value = false);
    } else {
      subloading.value = false;
    }
  });
}

//获取核销必填字段
function getMustFields() {
  let val = checkalter.value.form.repaymentMode;
  let id = null;
  for (let i = 0; i < repayOptions.value.length; i++) {
    const item = repayOptions.value[i];
    if (item.info == val) {
      id = item.code;
      break;
    }
  }
  getRegisterPayment(id).then((res) => {
    mustfield.value = res.data;
  });
}

//修正
function openCheckalter(row) {
  checkalterReset(); //重置表单
  //获取回款记录信息
  getRepaymentInfo(row.id).then((res) => {
    let { data } = res;
    for (const key in checkalter.value.form) {
      if (data[key]) {
        checkalter.value.form[key] = data[key];
      }
    }
    checkalter.value.form = data;
    checkalter.value.open = true;
    //获取还款渠道下拉
    getRepaymentOptions().then((res) => {
      repayOptions.value = res.data;
      getMustFields();
    });
  });
}

//查看凭证
function openVoucher(row) {
  if (row.repaymentProof) {
    url.value = row.repaymentProof;
    showImageViewer.value = true;
  } else {
    proxy.$modal.msgError("该案件没有凭证");
  }
}

const close = () => {
  showImageViewer.value = false;
};

// 复核
function openReview(row) {
  proxy.$refs.ReviewRef.openDialog(row);
}

// 复核记录
function openReviewRecord(row) {
  proxy.$refs.ReviewRecordRef.openDialog(row);
}

//还款渠道选择
function repaymentModeChoose() {
  if (repayOptions.value.length === 0) {
    return;
  }
  getMustFields();
}

//下一步，关联未归属
function checkalterSubmit() {
  proxy.$refs["checkalterformRef"].validate((valid) => {
    if (valid) {
      for (const key in subFields) {
        //清空其他不需要提交的字段
        if (mustfield.value.indexOf(key) === -1) {
          const form_key = subFields[key]; //form表单字段
        }
      }
      checkalter.value.open = false;
      let req = JSON.parse(JSON.stringify(checkalter.value.form));
      openDrawer(req);
    }
  });
}

//取消核销
function checkalterCancel() {
  checkalterReset();
  checkalter.value.open = false;
}

//重置核销表单
function checkalterReset() {
  proxy.resetForm("checkalterformRef");
  checkalter.value.form = {};
}

//打开关联未归属
function openDrawer(row) {
  //判断回款是否过期
  let req = { id: row.id };
  loading.value = true;
  relevanceDetermine(req).then((res) => {
    if (res.data?.state == 0) {
      //获取通过信息
      checkalterReset(); //重置表单
      checkalter.value.form.id = row.id;
      //获取回款记录信息
      getRepaymentInfo(row.id).then((res) => {
        let { data } = res;
        checkalter.value.form = data;
        let formData = JSON.parse(JSON.stringify(row));
        Object.keys(formData).forEach((key) => {
          res.data[key] = formData[key];
        });
        checkalter.value.form = res.data;
        if (data.accountNumber && data.accountNumber != "") {
          checkalter.value.form.accountNumberFront = data.accountNumber.slice(0, 4);
          checkalter.value.form.accountNumberBehind = data.accountNumber.slice(-4);
        }
        proxy.$refs["billRef"].openDrawer(row.repaymentType);
        loading.value = false;
      });
    } else {
      proxy.$refs["toolTipBoxDialogRef"].opendialog({
        tipMsg:
          "催员在申请回款时，资管业务人员审批未及时，退案后再审批，将会出现回款数据出现异常，请点击不通过进行处理",
        params: row,
      });
    }
  }).finally(() => loading.value = false);
}

//表格选中
function selectTable() {
  return new Promise((reslove, reject) => {
    try {
      caseList.value.map((item, index) => {
        proxy.$refs["multipleTableRef"].toggleRowSelection(item, true);
      });
      reslove(true);
    } catch (error) {
      reject(error);
    }
  });
}

//获取审核状态下拉
function ExamineStates(val) {
  if (!val) return;
  selectLoading.value = true;
  getExamineStates()
    .then((res) => {
      ExamineOptions.value = res.data;
    })
    .finally(() => {
      selectLoading.value = false;
    });
}

//获取批次号
function BatchList(val) {
  if (!val) return;
  selectLoading.value = true;
  getBatchNums()
    .then((res) => {
      batchs.value = res.data;
    })
    .finally(() => {
      selectLoading.value = false;
    });
}

//切换资产包
function changePackageName() {
  queryParams.value.packageNameList = packageNameList.value?.toString();
}

//获取资产包
function getPackList() {
  selectLoading.value = true;
  getPackName().then((res) => {
    backList.value = res.data;
    selectLoading.value = false;
  });
}

//重置
function resetQuery() {
  proxy.resetForm("queryRef");
  queryParams.value = {
    pageNum: 1,
    pageSize: 10,
    entrustingCaseDate: [],
    repayAgeingList: [], // 重置账龄筛选
    billRepaymentTime: [], // 重置还款时间
    billLockTime: [], // 重置锁定时间
    allQuery: checkedType.value[0] === "搜索结果全选" ? true : false,
  };
  ids.value = [];
  selectedArr.value = []
  packageNameList.value = []
  handleQuery();
}

// 排序
function sortChange({ prop, order }) {
  const orderByObj = { repaymentDate: 1, repaymentMoney: 2 }
  queryParams.value.orderBy = orderByObj[prop]
  queryParams.value.sortOrder = proxy.orderEnum[order]
  getList();
}

watch(caseList, (newval, preval) => {
  if (newval.length > 0) {
    //处理禁用表格复选框时无法选中的情况
    if (allQuery.value) {
      // allQuery.value = false;
      nextTick(() => {
        selectTable()
          .then((res) => { })
          .finally(() => {
            allQuery.value = true;
          });
      });
    } else {
      nextTick(() => {
        caseList.value?.forEach((item, index) => {
          if (ids.value?.includes(item.id)) {
            proxy.$refs["multipleTableRef"].toggleRowSelection(item, true);
          }
        });
      });
    }
  }
});

// 添加防抖定时器
const statisticsTimer = ref(null);

// 获取统计数据（参考案件管理页面的逻辑）
function getStatisticsForQuery() {
  if (statisticsTimer.value != null) {
    clearTimeout(statisticsTimer.value);
    statisticsTimer.value = null;
  }
  statisticsTimer.value = setTimeout(async () => {
    let type = checkedType.value[0];
    
    // 统一处理统计逻辑
    if (type === "搜索结果全选") {
      statistics.value.caseNum = total.value;
      await getListCount(false); // 搜索结果全选，使用累积的ids
    } else if (type === "本页选中" || (type === undefined && ids.value?.length > 0)) {
      statistics.value.caseNum = selectedArr.value?.length || ids.value?.length;
      await getListCount(true); // 本页选中，只使用当前页选中的ids
    } else {
      // 清空统计数据
      statistics.value = {
        caseNum: 0,
        payMoney: 0,
      };
    }
  }, 500); // 500ms防抖
}

watch([selectedArr, checkedType], (newval) => {
  nextTick(() => {
    let select = newval[0];
    let type = newval[1][0] || checkedType.value[0];
    let pageIds = select.map((item) => item.id).filter((item) => item);
    //添加选择的数据
    let caseTableIds = caseList.value.map((item) => item.id);
    ids.value = ids.value.filter((item) => !caseTableIds.includes(item));
    ids.value = [...new Set([...ids.value, ...pageIds])];
    single.value = !(ids.value?.length > 0);
    
    // 简化触发条件，参考案件管理页面
    if (type === "本页选中" || ids.value?.length > 0) {
      getStatisticsForQuery();
    } else if (type === "搜索结果全选") {
      getStatisticsForQuery();
    } else {
      // 清空统计数据
      statistics.value = {
        caseNum: 0,
        payMoney: 0,
      };
    }
  });
});
// 获取委案批次号
getEntrustingCaseBatchNumsFunc()
function getEntrustingCaseBatchNumsFunc() {
  getEntrustingCaseBatchNums().then((res) => {
    entrusteNumOption.value = res.data;
  })
}
// 获取机构
getTeamTree().then((res) => {
  teamOption.value = res.data;
})
//获取账龄选项
function getAgeRangeOptions(val) {
  if (!val) return;
  // selectLoading.value = true;
  // 这里可以调用实际的API获取账龄选项，暂时使用模拟数据
  getRepayAgeingOption().then((res) => {
    ageRangeOptions.value = res.data

  })

}
const isAdmin = computed(() => store.getters.isAdmin)

// 组件卸载时清理防抖定时器
onBeforeUnmount(() => {
  if (statisticsTimer.value) {
    clearTimeout(statisticsTimer.value);
    statisticsTimer.value = null;
  }
});

defineExpose({
  getList,
  resetIds,
});
</script>

<style scoped>
.handle-div {
  position: relative;
  display: flex;
  height: 30px;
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

.top-right-btn {
  display: flex;
  align-items: center;
  justify-content: flex-start;
}

:deep(.el-table__header-wrapper .el-checkbox) {
  display: none;
}
</style>

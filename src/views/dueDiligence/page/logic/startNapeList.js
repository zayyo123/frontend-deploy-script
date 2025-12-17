import { handleFileList } from './common'


// 构建立项的请求参数结构
export function SNSubmitData(form, operationType) {
    const toNumber = (val) => Number(val) || 0;
    const normalizeDate = (val) => {
      if (Array.isArray(val)) return val.join(' - ');
      if (typeof val === 'string') return val.trim();async function handleAddOperation(submitData, operationType) {
        if (operationType === 1) {
          const { data: newId } = await addNapeList(submitData);
          await refreshDetailData(newId);
          proxy.$modal.msgSuccess("保存成功");
        } else if(operationType == 2 && isDetails.value == 1) {
          handleSubmitOperation()
        }else if(operationType == 2 && isDetails.value == 0){
          console.log(' c:>> ', );
          const { data: newId } = await addNapeList(submitData);
          proxy.$modal.msgSuccess("新增成功");
          router.push({ path: `/dueDiligence/startNapeList` });
        }
      }
      return '';
    };
    const parseNameId = (nameField, idField) => {
      if (nameField && nameField.includes("-")) {
        const match = nameField.match(/(\d+)\s*-\s*(.+)/);
        if (match) {
          return { id: toNumber(match[1]), name: match[2].trim() };
        }
        const arr = nameField.split("-");
        return { id: toNumber(arr[0].replace(/[^\d]/g, "")), name: arr.slice(1).join("-").trim() };
      }
      return { id: toNumber(idField), name: (nameField || "").trim() };
    };
  
    // 解析四个字段
    const { id: transferorId, name: transferor } = parseNameId(form.transferor, form.transferorId);
    const { id: productId, name: productName } = parseNameId(form.productName, form.productId);
    const { id: projectHostId, name: projectHostName } = parseNameId(form.projectHostName, form.projectHostId);
    const { id: projectOrganizeId, name: projectOrganizeName } = parseNameId(form.projectOrganizeName, form.projectOrganizeId);
  
    // 处理 isMargin
    const isMargin = (form.isMargin === "是" || form.isMargin === 1 || form.isMargin === "1") ? 1 : 0;
  
    return {
      ...form,
      transferor,
      transferorId,
      productId,
      productName,
      projectHostId,
      projectHostName,
      projectOrganizeId,
      projectOrganizeName,
      totalDebt: toNumber(form.totalDebt),
      principal: toNumber(form.principal),
      principalInterest: toNumber(form.principalInterest),
      householdCount: toNumber(form.householdCount),
      priceLimit: toNumber(form.priceLimit),
      isMargin,
      marginAmount: toNumber(form.marginAmount),
      createTime: normalizeDate(form.createTime),
      baseDate: normalizeDate(form.baseDate),
      planBiddingDate: normalizeDate(form.planBiddingDate),
      projProposalList: handleFileList(form.projProposalList),
      otherAccessoryList: handleFileList(form.otherAccessoryList),
      assetEvaluationList: handleFileList(form.assetEvaluationList),
      operationType
    };
  }
  
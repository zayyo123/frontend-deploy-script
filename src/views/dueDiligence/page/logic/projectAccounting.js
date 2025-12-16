import { handleFileList } from './common'

export function PASubmitData(formValue, rowData) {
    const numericFields = ["approveId", "id", "contractAmount", "applyAmount"];
  
    const toNumberIfValid = (val) => {
      if (val === undefined || val === null || val === "") return val;
      if (typeof val === "number") return val;
      const num = Number(val);
      return isNaN(num) ? val : num;
    };
  
    // 创建副本并处理数值字段
    const processedForm = { ...formValue };
    for (const key of numericFields) {
      if (key in processedForm) {
        processedForm[key] = toNumberIfValid(processedForm[key]);
      }
    }
  
    return {
      approveCode: "accounting",
      approveData: {
        projectId:rowData.projectId,
        id: rowData.id,
        ...processedForm,
        projProposalList: handleFileList(processedForm.projProposalList),
      },
    };
  }
  
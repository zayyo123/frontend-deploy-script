/**
 * 计算等距点在数据序列中的索引位置
 * 只显示第一个点和最后一个点
 * 
 * @param {number} dataLength - 数据长度
 * @param {number} maxLabels - 最多显示的标签数（默认 12）
 * @returns {number[]} 等距点的索引数组
 */
export function calculateEquidistantIndices(dataLength, maxLabels = 12) {
  // 边界情况：数据长度为 0
  if (dataLength === 0) {
    return [];
  }

  // 边界情况：数据长度为 1
  if (dataLength === 1) {
    return [0];
  }

  // 只显示第一个点和最后一个点
  return [0, dataLength - 1];
}

/**
 * 为所有数据点生成标签
 * 所有数据点都有标签，用于 tooltip 显示
 * 
 * @param {Array} mapData - 原始数据数组，每个元素应包含 year 和 month 属性
 * @returns {string[]} 标签数组
 */
export function generateAxisLabels(mapData) {
  // 如果数据为空，返回空数组
  if (!mapData || mapData.length === 0) {
    return [];
  }

  // 为每个数据点生成标签
  const labels = mapData.map((item, idx) => {
    let label = "";

    // 如果数据项包含 year 和 month，格式化为 YY-MM
    if (item && item.year != null && item.month != null) {
      const yy = String(item.year).slice(-2);
      const mm = String(item.month).padStart(2, "0");
      label = `${yy}-${mm}`;
    } else {
      // 否则使用索引 + 1
      label = String(idx + 1);
    }

    return label;
  });

  return labels;
}

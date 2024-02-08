import { nextTick } from "vue";

export function handleSelected(selection, row, ids, single, multiple, id) {
    ids.value = ids.value.filter((item) => item != row[id]);
    nextTick(() => {
        const curPageSelected = selection.map((item) => item[id]);
        ids.value = [...new Set([...ids.value, ...curPageSelected])];
        single.value = selection.length < 1;
        multiple.value = !selection.length;
    });
}
export function handleSelectedAll(selection, dataList, ids, single, multiple, id) {
    if (selection.length > 0) {
        const curPageSelected = selection.map((item) => item[id]);
        ids.value = [...new Set([...ids.value, ...curPageSelected])];
    } else {
        const curPageNotSelected = dataList.value.map((item) => item[id]);
        ids.value = ids.value.filter((item) => !curPageNotSelected.includes(item));
    }
    single.value = selection.length < 1;
    multiple.value = !selection.length;
}
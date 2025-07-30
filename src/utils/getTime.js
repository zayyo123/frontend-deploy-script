/**
 * 获取本周、本⽉、本年 开始⽇期、结束⽇期
 */
var now = new Date(); //当前⽇期
var nowDayOfWeek = now.getDay(); //今天本周的第⼏天
var nowDay = now.getDate(); //当前⽇
var nowMonth = now.getMonth(); //当前⽉
var nowYear = now.getFullYear(); //当前年

//格式化⽇期：yyyy-MM-dd
function formatDate(date) {
  var myyear = date.getFullYear();
  var mymonth = date.getMonth() + 1;
  var myweekday = date.getDate();
  if (mymonth < 10) {
    mymonth = "0" + mymonth;
  }
  if (myweekday < 10) {
    myweekday = "0" + myweekday;
  }
  return (myyear + "-" + mymonth + "-" + myweekday);
}

//获取某月天数
function getMonthDays(myMonth) {
  var monthStartDate = new Date(nowYear, myMonth, 1);
  var monthEndDate = new Date(nowYear, myMonth + 1, 1);
  var days = (monthEndDate - monthStartDate) / (1000 * 60 * 60 * 24);
  return days;
}

//获得本周的开始⽇期
function getWeekStartDate() {
  var weekStartDate = new Date(nowYear, nowMonth, nowDay - nowDayOfWeek);
  return formatDate(weekStartDate);
}
//获得本周的结束⽇期
function getWeekEndDate() {
  var weekEndDate = new Date(nowYear, nowMonth, nowDay + (6 - nowDayOfWeek));
  return formatDate(weekEndDate);
}

//获得本⽉的开始⽇期
function getMonthStartDate() {
  var monthStartDate = new Date(nowYear, nowMonth, 1);
  return formatDate(monthStartDate);
}
//获得本⽉的结束⽇期
function getMonthEndDate() {
  var monthEndDate = new Date(nowYear, nowMonth, getMonthDays(nowMonth));
  return formatDate(monthEndDate);
}

//获取本周范围
export function getWeekRange() {
  return [getWeekStartDate(), getWeekEndDate()]
}

//获取本月时间范围
export function getMonthRange() {
  return [getMonthStartDate() , getMonthEndDate()]
}

//获取本年时间范围
export function getYearRange() {
  return [`${nowYear}-01-01`,`${nowYear}-12-31`]
}
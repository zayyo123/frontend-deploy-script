<template>
    <div id="mapDom" style="height: 800px; width: 100%"></div>
</template>
<script setup>
import * as echarts from "echarts";
import china from "./china.json";
function createMap(rankData) {
    let cityPosition = rankData.sort((a, b) => b.count - a.count).filter((item) => item.longitude);
    let data = cityPosition.map((i) => {
        let Start = i.longitude?.split(",");
        return {
            name: i.outsideAddress,
            value: [Start[0], Start[1]],
            title: i.title,
            count: i.count,
        };
    });
    data = data.map((item, index) => {
        if (index < 3) {
            item.color = "red";
        } else {
            item.color = "#409eff";
        }
        item.show = true
        item.roundSize = "30";
        return item;
    });
    nextTick(() => {
        // 加这个是为了切换页面的时候echarts不显示的问题
        let changeDom = document.getElementById("mapDom");
        changeDom.removeAttribute("_echarts_instance_");
        let initMap = echarts.init(changeDom);
        const chinaData = []
        china.features.forEach((item, index) => {
            chinaData.push({ ...item.properties, value: index * 16 })
        })
        echarts.registerMap("china", china);
        initMap.setOption({
            visualMap: {
                min: 0,
                max: 500,
                text: ['多', '少'],
                realtime: false,
                calculable: true,
                // top: 350,
                inRange: {
                    color: ['yellow', 'orangered']
                },
                seriesIndex: 0
            },
            title: {
                text:
                    "{roundBox1|}{title|立案数量 0 ~ 200 }{roundBox2|}{title|立案数量 200 ~ 500}{roundBox3|}{title|立案数量 ≥ 500}",
                textStyle: {
                    rich: {
                        title: {
                            fontSize: 12,
                            color: "#333",
                            padding: [2, 20, 0, 5],
                        },
                        roundBox1: {
                            width: 12,
                            height: 12,
                            backgroundColor: "#FED23D",
                            borderRadius: 50,
                        },
                        roundBox2: {
                            width: 12,
                            height: 12,
                            backgroundColor: "#FE993B",
                            borderRadius: 50,
                        },
                        roundBox3: {
                            width: 12,
                            height: 12,
                            backgroundColor: "#F75A5B",
                            borderRadius: 50,
                        },
                    },
                },
            },
            // 必须设置
            // 地图阴影配置
            geo: {
                show: true,
                map: "china",
                label: {
                    show: false,
                },
                zoom: 1.25,
                silent: true, // 不响应鼠标时间
                show: true,
                roam: false, // 地图缩放和平移
                aspectScale: 0.85, // scale 地图的长宽比
                itemStyle: {
                    borderColor: "#0FA3F0",
                    borderWidth: 1,
                    areaColor: "#070f71",
                    shadowColor: "rgba(1,34,73,0.48)",
                    shadowBlur: 10,
                    shadowOffsetX: -10,
                    shadowOffsetY: 10,
                },
                select: {
                    disabled: true,
                },
                emphasis: {
                    disabled: true,
                    areaColor: "#00F1FF",
                },
                // 地图区域的多边形 图形样式 阴影效果
                // z值小的图形会被z值大的图形覆盖
                top: "10%",
                left: "center",
                // 去除南海诸岛阴影 series map里面没有此属性
                regions: [
                    {
                        name: "南海诸岛",
                        selected: false,
                        emphasis: {
                            disabled: true,
                        },
                        itemStyle: {
                            areaColor: "#00000000",
                            borderColor: "#00000000",
                        },
                    },
                ],
                z: 1,
            },
            series: [
                // 地图配置
                {
                    type: "map",
                    map: "china",
                    zoom: 1.25,
                    label: {
                        show: true, // 显示省份名称
                        color: "#000",
                        align: "center",
                        // fontSize: 10,
                    },
                    top: "10%",
                    left: "center",
                    aspectScale: 0.85,
                    roam: false, // 地图缩放和平移
                    itemStyle: {
                        borderColor: "#ffffff", // 省分界线颜色  阴影效果的
                        borderWidth: 1,
                        areaColor: "#6ec8f0",
                        opacity: 1,
                    },
                    // 去除选中状态
                    select: {
                        disabled: true,
                    },
                    // 控制鼠标悬浮上去的效果
                    emphasis: {
                        // 聚焦后颜色
                        disabled: false, // 开启高亮
                        label: {
                            align: "center",
                            color: "#000",
                        },
                        itemStyle: {
                            color: "#ffffff",
                            areaColor: "#0075f4", // 阴影效果 鼠标移动上去的颜色
                        },
                    },
                    z: 2,
                    data: chinaData,
                },
                {
                    type: "scatter",
                    coordinateSystem: "geo",
                    symbol: "pin",
                    symbolSize: (rawValue, params) => params.data.roundSize,
                    label: {
                        color: 'red',
                        normal: {
                            formatter: ({ data }) => data.show ? "{title|" + data.title + " }" : "",
                            show: true,
                            lineHeight: 20,
                            backgroundColor: "#ecf5ff",
                            borderRadius: 5,
                            padding: [5, 15, 5],
                            position: "top",
                            rich: {
                                title: {
                                    color: "#000",
                                    fontWeight: "bold",
                                    fontSize: 16,
                                    padding: [0, 0, 0, 10],
                                },
                            },
                        },
                    },
                    itemStyle: {
                        //标志颜色
                        color: value => value.data.color,
                    },
                    z: 2,
                    data: data,
                },
            ],
        });
    });
    function resize() {
        changeDom.resize();
    }
    window.addEventListener('resize', resize);
};
defineExpose({ createMap })
</script>
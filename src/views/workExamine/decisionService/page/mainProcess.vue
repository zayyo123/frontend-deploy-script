<template>
  <div id="container" :key="route" style="width: 100vw; height: 100vh;"></div>
  <TeleportContainer />
  <!-- 规则弹窗 -->
  <rulesProcessVue ref="rulesProcessVueRef" />
  <!-- 接收方弹窗 -->
  <keepProcessVue ref="keepProcessVueRef" />
  <!-- 批次号弹窗 -->
  <dataProcessVue ref="dataProcessVueRef" />
</template>
<script setup>
const { proxy } = getCurrentInstance();
const route = useRoute();
import AlgoNode from "./component/AlgoNode.vue";
import rulesProcessVue from "./dialog/rulesProcess.vue";
import keepProcessVue from "./dialog/keepProcess.vue";
import dataProcessVue from "./dialog/dataProcess.vue";
import { register, getTeleport } from '@antv/x6-vue-shape'
import { Graph, Shape } from '@antv/x6'
import { Stencil } from '@antv/x6-plugin-stencil'
import { Transform } from '@antv/x6-plugin-transform'
import { Selection } from '@antv/x6-plugin-selection'
import { Snapline } from '@antv/x6-plugin-snapline'
import { Keyboard } from '@antv/x6-plugin-keyboard'
import { Clipboard } from '@antv/x6-plugin-clipboard'
import { History } from '@antv/x6-plugin-history'
import insertCss from 'insert-css'
import { onMounted } from 'vue'


function aaa() {
  // #region 初始化画布
  const graph = new Graph({
    container: document.getElementById('graph-container'),
    grid: true,
    panning: {
      enabled: true,
      modifiers: [],
      eventTypes: ['leftMouseDown'],
    },
    mousewheel: {
      enabled: true,
      zoomAtMousePosition: true,
      modifiers: 'ctrl',
      minScale: 0.5,
      factor:0.8,
      maxScale: 3,
    },
    connecting: {
      router: 'manhattan',
      connector: {
        snap: true,
        allowBlank: false,
        allowLoop: false,
        allowNode: false,
        highlight: true,
        name: 'rounded',
        args: {
          radius: 8,
        },
      },
      anchor: 'center',
      connectionPoint: 'anchor',
      allowBlank: false,
      snap: {
        radius: 20,
      },
      createEdge() {
        return new Shape.Edge({
          attrs: {
            line: {
              stroke: '#A2B1C3',
              strokeWidth: 2,
              targetMarker: {
                name: 'block',
                width: 12,
                height: 8,
              },
            },
          },
          zIndex: 0,
        })
      },
      validateConnection({ targetMagnet }) {
        return !!targetMagnet
      },
      validateMagnet({ magnet }) {
        return magnet.getAttribute('port-group') !== 'in'
      },

    },
    validateConnection({ sourceMagnet, targetMagnet }) {
      // 只能从输出链接桩创建连接
      if (
        !sourceMagnet ||
        sourceMagnet.getAttribute('port-group') === 'in'
      ) {
        return false
      }
      // 只能连接到输入链接桩
      if (
        !targetMagnet ||
        targetMagnet.getAttribute('port-group') !== 'in'
      ) {
        return false
      }
      return true
    },
    highlighting: {
      magnetAdsorbed: {
        name: 'stroke',
        args: {
          attrs: {
            fill: '#5F95FF',
            stroke: '#5F95FF',
          },
        },
      },
    },
  })
  // #endregion

  // #region 使用插件
  graph.use(
    new Transform({
      resizing: true,
      rotating: true,
    }),
  )
    .use(
      new Selection({
        rubberband: true,
        showNodeSelectionBox: true,
      }),
    )
    .use(new Snapline())
    .use(new Keyboard())
    .use(new Clipboard())
    .use(new History())
  // #endregion

  // #region 初始化 stencil
  const stencil = new Stencil({
    title: '流程图',
    target: graph,
    stencilGraphWidth: 300,
    stencilGraphHeight: 800,
    collapsable: true,
    groups: [
      {
        title: '基础流程图',
        name: 'group1',
        graphHeight: 800,
      },
    //   {
    //     title: '操作状态',
    //     name: 'group2',
    //     graphHeight: 400,
    //   },
    ],
    layoutOptions: {
      columns: 1,
      columnWidth: 240,
      rowHeight: 60,
    },
  })
  document.getElementById('stencil').appendChild(stencil.container)
  // #endregion

  // #region 快捷键与事件
  graph.bindKey(['meta+c', 'ctrl+c'], () => {
    const cells = graph.getSelectedCells()
    if (cells.length) {
      graph.copy(cells)
    }
    return false
  })
  graph.bindKey(['meta+x', 'ctrl+x'], () => {
    const cells = graph.getSelectedCells()
    if (cells.length) {
      graph.cut(cells)
    }
    return false
  })
  graph.bindKey(['meta+v', 'ctrl+v'], () => {
    if (!graph.isClipboardEmpty()) {
      const cells = graph.paste({ offset: 32 })
      graph.cleanSelection()
      graph.select(cells)
    }
    return false
  })

  // undo redo
  graph.bindKey(['meta+z', 'ctrl+z'], () => {
    if (graph.canUndo()) {
      graph.undo()
    }
    return false
  })
  graph.bindKey(['meta+shift+z', 'ctrl+shift+z'], () => {
    if (graph.canRedo()) {
      graph.redo()
    }
    return false
  })

  // select all
  graph.bindKey(['meta+a', 'ctrl+a'], () => {
    const nodes = graph.getNodes()
    if (nodes) {
      graph.select(nodes)
    }
  })

  // delete
  graph.bindKey('backspace', () => {
    const cells = graph.getSelectedCells()
    if (cells.length) {
      graph.removeCells(cells)
    }
  })

  // zoom
  graph.bindKey(['ctrl+1', 'meta+1'], () => {
    const zoom = graph.zoom()
    if (zoom < 1.5) {
      graph.zoom(0.1)
    }
  })
  graph.bindKey(['ctrl+2', 'meta+2'], () => {
    const zoom = graph.zoom()
    if (zoom > 0.5) {
      graph.zoom(-0.1)
    }
  })

  // 控制连接桩显示/隐藏
  const showPorts = (ports, show) => {
    for (let i = 0, len = ports.length; i < len; i += 1) {
      ports[i].style.visibility = show ? 'visible' : 'hidden'
    }
  }
  graph.on('node:mouseenter', () => {
    const container = document.getElementById('graph-container')
    const ports = container.querySelectorAll(
      '.x6-port-body',
    )
    showPorts(ports, true)
  })
  graph.on('node:dblclick', (data) => {
    console.log(data.node?.getData())
    if(data.node?.getData().status == "rules"){
        setRules()
    }
    if(data.node?.getData().status == "keep"){
        setKeeps()
    }
    if(data.node?.getData().status == "data"){
        setBatch()
    }
  })
  graph.on('node:mouseleave', () => {
    const container = document.getElementById('graph-container')
    const ports = container.querySelectorAll('.x6-port-body',)
    showPorts(ports, false)
  })
  graph.on('edge:mouseenter', ({ cell }) => {
    cell.addTools([
      {
        name: 'source-arrowhead',
      },
      {
        name: 'target-arrowhead',
        args: {
          attrs: {
            fill: 'red',
          },
        },
      },
    ])
  })
  graph.on('edge:mouseleave', ({ cell }) => {
    cell.removeTools()
  })
  // graph.centerContent()
  // #endregion

  // #region 初始化图形
  const ports = {
    groups: {
      top: {
        position: 'top',
        attrs: {
          circle: {
            r: 4,
            magnet: true,
            stroke: '#5F95FF',
            strokeWidth: 1,
            fill: '#fff',
            style: {
              visibility: 'hidden',
            },
          },
          img: {
            'xlink:href':
              'https://gw.alipayobjects.com/zos/antfincdn/FLrTNDvlna/antv.png',
            width: 16,
            height: 16,
            left: 20,
            x: 12,
            y: 12,
          },
        },
      },
      right: {
        position: 'right',
        attrs: {
          circle: {
            r: 4,
            magnet: true,
            stroke: '#5F95FF',
            strokeWidth: 1,
            fill: '#fff',
            style: {
              visibility: 'hidden',
            },
          },
        },
      },
      bottom: {
        position: 'bottom',
        attrs: {
          circle: {
            r: 4,
            magnet: true,
            stroke: '#5F95FF',
            strokeWidth: 1,
            fill: '#fff',
            style: {
              visibility: 'hidden',
            },
          },
        },
      },
      left: {
        position: 'left',
        attrs: {
          circle: {
            r: 4,
            magnet: true,
            stroke: '#5F95FF',
            strokeWidth: 1,
            fill: '#fff',
            style: {
              visibility: 'hidden',
            },
          },
        },
      },
    },
    items: [
      {
        group: 'top',
      },
      {
        group: 'right',
      },
      {
        group: 'bottom',
      },
      {
        group: 'left',
      },
    ],
  }


  //节点组一
  register({
    shape: 'custom-rect',
    width: 150,
    height: 45,
    component: AlgoNode,
    ports: { ...ports },
  })

  Graph.registerNode(
    'custom-polygon',
    {
      inherit: 'polygon',
      width: 100,
      height: 45,
      attrs: {
        body: {
          strokeWidth: 1,
          stroke: '#5F95FF',
          fill: '#fff',
        },
        text: {
          fontSize: 12,
          fill: '#262626',
        },
      },
      ports: {
        ...ports,
        items: [
          {
            group: 'top',
          },
          {
            group: 'bottom',
          },
        ],
      },
    },
    true,
  )


  const r1 = graph.createNode({
    shape: 'custom-rect',
    label: '开始',
    attrs: {
      body: {
        rx: 20,
        ry: 26,
      },
    },
    data: {
        status: "start",
        label: '开始',
    },
  })
  const r2 = graph.createNode({
    shape: 'custom-rect',
    label: '分案规则',
    attrs: {
      body: {
        rx: 20,
        ry: 26,
        event:'node:rules'
      }
    },
    data: {
        status: "rules",
        label: '分案规则',
    },
  })
  const r3 = graph.createNode({
    shape: 'custom-rect',
    attrs: {
      body: {
        rx: 20,
        ry: 26,
        event:'node:keep'
      },
    },
    data: {
        status: "keep",
        label: '接收机构',
    },
  })
  const r4 = graph.createNode({
    shape: 'custom-rect',
    label: '结束',
    attrs: {
      body: {
        rx: 20,
        ry: 26,
      }
    },
    data: {
        status: "end",
        label: '结束',
    },
  })
  const r5 = graph.createNode({
    shape: 'custom-polygon',
    attrs: {
      body: {
        refPoints: '10,0 40,0 30,20 0,20',
      },
    },
    data:{
        status:"data"
    },
    label: '资产案件',
  })
  const r6 = graph.createNode({
    shape: 'custom-rect',
    label: '冲减规则',
    attrs: {
      body: {
        rx: 20,
        ry: 26,
        event:'node:rules'
      }
    },
    data: {
        status: "rules",
        label: '冲减规则',
    },
  })
  const r7 = graph.createNode({
    shape: 'custom-rect',
    label: '减免规则',
    attrs: {
      body: {
        rx: 20,
        ry: 26,
        event:'node:rules'
      }
    },
    data: {
        status: "rules",
        label: '减免规则',
    },
  })

  //资产评估
  const a1 = graph.createNode({
    shape: 'custom-rect',
    label: '评估报告建模',
    attrs: {
      body: {
        rx: 20,
        ry: 26,
      }
    },
    data: {
      status: "rules",
      label: '评估报告建模',
    },
  })
  const a2 = graph.createNode({
    shape: 'custom-rect',
    label: '静态因子设置',
    attrs: {
      body: {
        rx: 20,
        ry: 26,
        event:'node:rules'
      }
    },
    data: {
        status: "rules",
        label: '静态因子设置',
    },
  })
  const a3 = graph.createNode({
    shape: 'custom-rect',
    label: '区域因子设置',
    attrs: {
      body: {
        rx: 20,
        ry: 26,
        event:'node:rules'
      }
    },
    data: {
        status: "rules",
        label: '区域因子设置',
    },
  })
  const a4 = graph.createNode({
    shape: 'custom-rect',
    label: '市场因子设置',
    attrs: {
      body: {
        rx: 20,
        ry: 26,
      }
    },
    data: {
        status: "rules",
        label: '市场因子设置',
    },
  })
  const a5 = graph.createNode({
    shape: 'custom-rect',
    label: '参数设置',
    attrs: {
      body: {
        rx: 20,
        ry: 26,
        event:'node:rules'
      }
    },
    data: {
        status: "rules",
        label: '参数设置',
    },
  })
  const a6 = graph.createNode({
    shape: 'custom-rect',
    label: '导入数据表格',
    attrs: {
      body: {
        rx: 20,
        ry: 26,
        event:'node:rules',
        label: '导入数据表格',
      }
    },
    data: {
      status: "rules",
      label: '导入数据表格',
    },
  })
  const a7 = graph.createNode({
    shape: 'custom-rect',
    label: '生成资产评估报告',
    attrs: {
      body: {
        rx: 20,
        ry: 26,
      }
    },
    data: {
        status: "rules",
        label: '生成资产评估报告',
    },
  })


  let policyId = route.params.id;

  if(["1","2","3"].includes(policyId)){
    stencil.load([r1, r2, r3, r4, r5], 'group1')
  }else if(["4","5"].includes(policyId)){
    stencil.load([r1, r7, r3, r4, r5], 'group1')
  }else if(["6"].includes(policyId)){
    stencil.load([r1, r6, r3, r4, r5], 'group1')
  }else{
    stencil.load([r1, a1,a2,a3,a4,a5,a6,a7, r4], 'group1')
  }
  

  // #节点二
//   register({
//     shape: 'custom-vue-node',
//     width: 150,
//     height: 45,
//     component: AlgoNode,
//     ports: { ...ports },
//   })
//   const z1 = graph.createNode({
//     shape: 'custom-vue-node',
//     attrs: {
//       body: {
//         rx: 10,
//         ry: 26,
//       },
//     },
//     data: {
//       status: "success",
//       label: '成功状态',
//     },
//   })
//   const z2 = graph.createNode({
//     shape: 'custom-vue-node',
//     attrs: {
//       body: {
//         rx: 10,
//         ry: 26,
//       },
//     },
//     data: {
//       status: "failed",
//       label: '失败状态',
//     },
//   })
//   const z3 = graph.createNode({
//     shape: 'custom-vue-node',
//     attrs: {
//       body: {
//         rx: 10,
//         ry: 26,
//       },
//     },
//     data: {
//       status: "running",
//       label: '运行状态',
//     },
//   })
//   stencil.load([z1,z2,z3], 'group2');


 //初始化面板
 let cells = [
  {
    id:"1",
    shape: 'custom-rect',
    label: '开始',
    x: 40,
    y: 240,
    data: {
        status: "start",
        label: '开始',
    },
    ports: [
      {
        "id": "1-1",
        "group": "right"
      }
    ]
  },
  {
    id:"2",
    shape: 'custom-polygon',
    attrs: {
      body: {
        refPoints: '10,0 40,0 30,20 0,20',
      },
    },
    x: 240,
    y: 240,
    data:{
        status:"data"
    },
    label: '资产案件',
    ports: [
      {
        "id": "2-1",
        "group": "top"
      },
      {
        "id": "2-2",
        "group": "bottom"
      }
    ]
  },
  {
    id:"3",
    shape: 'custom-rect',
    label: '分案规则',
    x: 400,
    y: 150,
    attrs: {
      body: {
        event:'node:rules'
      }
    },
    data: {
        status: "rules",
        label: '分案规则',
    },
    ports: [
      {
        "id": "3-1",
        "group": "left"
      },
      {
        "id": "3-2",
        "group": "right"
      }
    ]
  },
  {
    id:"4",
    shape: 'custom-rect',
    label: '分案规则',
    x: 400,
    y: 240,
    attrs: {
      body: {
        event:'node:rules'
      }
    },
    data: {
        status: "rules",
        label: '分案规则',
    },
    ports: [
      {
        "id": "4-1",
        "group": "left"
      },
      {
        "id": "4-2",
        "group": "right"
      }
    ]
  },
  {
    id:"5",
    shape: 'custom-rect',
    label: '分案规则',
    x: 400,
    y: 360,
    attrs: {
      body: {
        event:'node:rules'
      }
    },
    data: {
        status: "rules",
        label: '分案规则',
    },
    ports: [
      {
        "id": "5-1",
        "group": "left"
      },
      {
        "id": "5-2",
        "group": "right"
      }
    ]
  },
  {
    id:"6",
    shape: 'custom-rect',
    x: 700,
    y: 240,
    attrs: {
      body: {
        event:'node:keep'
      },
    },
    data: {
        status: "keep",
        label: '接收机构',
    },
    ports: [
      {
        "id": "6-1",
        "group": "left"
      },
      {
        "id": "6-2",
        "group": "right"
      }
    ]
  },
  {
    id:"7",
    shape: 'custom-rect',
    label: '结束',
    x: 940,
    y: 240,
    attrs: {
      body: {
        rx: 20,
        ry: 26,
      }
    },
    data: {
        status: "end",
        label: '结束',
    },
    ports: [
      {
        "id": "7-1",
        "group": "left"
      },
    ]
  },
  {
    id: 'edge1',
    source: {
      "cell": "1",
      "port": "1-1"
    },
    target: {
      "cell": "2",
      "port": "2-1"
    },
    shape: 'edge',
  },
  {
    id: 'edge2',
    source: {
      "cell": "2",
      "port": "2-2"
    },
    target: {
      "cell": "3",
      "port": "3-1"
    },
    shape: 'edge',
  },
  {
    id: 'edge3',
    source: {
      "cell": "2",
      "port": "2-2"
    },
    target: {
      "cell": "4",
      "port": "4-1"
    },
    shape: 'edge',
  },
  {
    id: 'edge4',
    source: {
      "cell": "2",
      "port": "2-2"
    },
    target: {
      "cell": "5",
      "port": "5-1"
    },
    shape: 'edge',
  },
  {
    id: 'edge5',
    source: {
      "cell": "3",
      "port": "3-2"
    },
    target: {
      "cell": "6",
      "port": "6-1"
    },
    shape: 'edge',
  },
  {
    id: 'edge6',
    source: {
      "cell": "4",
      "port": "4-2"
    },
    target: {
      "cell": "6",
      "port": "6-1"
    },
    shape: 'edge',
  },
  {
    id: 'edge7',
    source: {
      "cell": "5",
      "port": "5-2"
    },
    target: {
      "cell": "6",
      "port": "6-1"
    },
    shape: 'edge',
  },
  {
    id: 'edge8',
    source: {
      "cell": "6",
      "port": "6-2"
    },
    target: {
      "cell": "7",
      "port": "7-1"
    },
    shape: 'edge',
  },
 ];
 let cells1 = [ {
    id:"1",
    shape: 'custom-rect',
    label: '开始',
    x: 40,
    y: 240,
    data: {
        status: "start",
        label: '开始',
    },
    ports: [
      {
        "id": "1-1",
        "group": "right"
      }
    ]
  },
  {
    id:"2",
    shape: 'custom-polygon',
    attrs: {
      body: {
        refPoints: '10,0 40,0 30,20 0,20',
      },
    },
    x: 240,
    y: 240,
    data:{
        status:"data"
    },
    label: '资产案件',
    ports: [
      {
        "id": "2-1",
        "group": "top"
      },
      {
        "id": "2-2",
        "group": "right"
      }
    ]
  },
  {
    id:"3",
    shape: 'custom-rect',
    label: '减免规则',
    x: 400,
    y: 150,
    attrs: {
      body: {
        event:'node:rules'
      }
    },
    data: {
        status: "rules",
        label: '减免规则',
    },
    ports: [
      {
        "id": "3-1",
        "group": "left"
      },
      {
        "id": "3-2",
        "group": "right"
      }
    ]
  },
  {
    id:"4",
    shape: 'custom-rect',
    label: '减免规则',
    x: 400,
    y: 240,
    attrs: {
      body: {
        event:'node:rules'
      }
    },
    data: {
        status: "rules",
        label: '减免规则',
    },
    ports: [
      {
        "id": "4-1",
        "group": "left"
      },
      {
        "id": "4-2",
        "group": "right"
      }
    ]
  },
  {
    id:"5",
    shape: 'custom-rect',
    label: '减免规则',
    x: 400,
    y: 360,
    attrs: {
      body: {
        event:'node:rules'
      }
    },
    data: {
        status: "rules",
        label: '减免规则',
    },
    ports: [
      {
        "id": "5-1",
        "group": "left"
      },
      {
        "id": "5-2",
        "group": "right"
      }
    ]
  },
  {
    id:"6",
    shape: 'custom-rect',
    x: 700,
    y: 240,
    attrs: {
      body: {
        event:'node:keep'
      },
    },
    data: {
        status: "keep",
        label: '接收机构',
    },
    ports: [
      {
        "id": "6-1",
        "group": "left"
      },
      {
        "id": "6-2",
        "group": "right"
      }
    ]
  },
  {
    id:"7",
    shape: 'custom-rect',
    x: 700,
    y: 360,
    attrs: {
      body: {
        event:'node:keep'
      },
    },
    data: {
        status: "keep",
        label: '接收机构',
    },
    ports: [
      {
        "id": "7-1",
        "group": "left"
      },
      {
        "id": "7-2",
        "group": "right"
      }
    ]
  },
  {
    id:"8",
    shape: 'custom-rect',
    label: '结束',
    x: 940,
    y: 240,
    attrs: {
      body: {
        rx: 20,
        ry: 26,
      }
    },
    data: {
        status: "end",
        label: '结束',
    },
    ports: [
      {
        "id": "8-1",
        "group": "left"
      },
    ]
  },
  {
    id: 'edge1',
    source: {
      "cell": "1",
      "port": "1-1"
    },
    target: {
      "cell": "2",
      "port": "2-1"
    },
    shape: 'edge',
  },
  {
    id: 'edge2',
    source: {
      "cell": "2",
      "port": "2-2"
    },
    target: {
      "cell": "3",
      "port": "3-1"
    },
    shape: 'edge',
  },
  {
    id: 'edge3',
    source: {
      "cell": "2",
      "port": "2-2"
    },
    target: {
      "cell": "4",
      "port": "4-1"
    },
    shape: 'edge',
  },
  {
    id: 'edge4',
    source: {
      "cell": "2",
      "port": "2-2"
    },
    target: {
      "cell": "5",
      "port": "5-1"
    },
    shape: 'edge',
  },
  {
    id: 'edge5',
    source: {
      "cell": "3",
      "port": "3-2"
    },
    target: {
      "cell": "6",
      "port": "6-1"
    },
    shape: 'edge',
  },
  {
    id: 'edge6',
    source: {
      "cell": "4",
      "port": "4-2"
    },
    target: {
      "cell": "6",
      "port": "6-1"
    },
    shape: 'edge',
  },
  {
    id: 'edge7',
    source: {
      "cell": "5",
      "port": "5-2"
    },
    target: {
      "cell": "7",
      "port": "7-1"
    },
    shape: 'edge',
  },
  {
    id: 'edge8',
    source: {
      "cell": "6",
      "port": "6-2"
    },
    target: {
      "cell": "8",
      "port": "8-1"
    },
    shape: 'edge',
  },{
    id: 'edge9',
    source: {
      "cell": "7",
      "port": "7-2"
    },
    target: {
      "cell": "8",
      "port": "8-1"
    },
    shape: 'edge',
  }]
 let cells2 = [ {
    id:"1",
    shape: 'custom-rect',
    label: '开始',
    x: 40,
    y: 240,
    data: {
        status: "start",
        label: '开始',
    },
    ports: [
      {
        "id": "1-1",
        "group": "right"
      }
    ]
  },
  {
    id:"2",
    shape: 'custom-polygon',
    attrs: {
      body: {
        refPoints: '10,0 40,0 30,20 0,20',
      },
    },
    x: 240,
    y: 240,
    data:{
        status:"data"
    },
    label: '资产案件',
    ports: [
      {
        "id": "2-1",
        "group": "left"
      },
      {
        "id": "2-2",
        "group": "right"
      }
    ]
  },
  {
    id:"3",
    shape: 'custom-rect',
    label: '冲减规则',
    x: 400,
    y: 150,
    attrs: {
      body: {
        event:'node:rules'
      }
    },
    data: {
        status: "rules",
        label: '冲减规则',
    },
    ports: [
      {
        "id": "3-1",
        "group": "left"
      },
      {
        "id": "3-2",
        "group": "right"
      }
    ]
  },
  {
    id:"4",
    shape: 'custom-rect',
    label: '冲减规则',
    x: 400,
    y: 240,
    attrs: {
      body: {
        event:'node:rules'
      }
    },
    data: {
        status: "rules",
        label: '冲减规则',
    },
    ports: [
      {
        "id": "4-1",
        "group": "left"
      },
      {
        "id": "4-2",
        "group": "right"
      }
    ]
  },
  {
    id:"5",
    shape: 'custom-rect',
    label: '冲减规则',
    x: 400,
    y: 360,
    attrs: {
      body: {
        event:'node:rules'
      }
    },
    data: {
        status: "rules",
        label: '冲减规则',
    },
    ports: [
      {
        "id": "5-1",
        "group": "left"
      },
      {
        "id": "5-2",
        "group": "right"
      }
    ]
  },
  {
    id:"6",
    shape: 'custom-rect',
    x: 700,
    y: 240,
    attrs: {
      body: {
        event:'node:keep'
      },
    },
    data: {
        status: "keep",
        label: '接收机构',
    },
    ports: [
      {
        "id": "6-1",
        "group": "left"
      },
      {
        "id": "6-2",
        "group": "right"
      }
    ]
  },
  {
    id:"7",
    shape: 'custom-rect',
    x: 700,
    y: 360,
    attrs: {
      body: {
        event:'node:keep'
      },
    },
    data: {
        status: "keep",
        label: '接收机构',
    },
    ports: [
      {
        "id": "7-1",
        "group": "left"
      },
      {
        "id": "7-2",
        "group": "right"
      }
    ]
  },
  {
    id:"8",
    shape: 'custom-rect',
    label: '结束',
    x: 940,
    y: 240,
    attrs: {
      body: {
        rx: 20,
        ry: 26,
      }
    },
    data: {
        status: "end",
        label: '结束',
    },
    ports: [
      {
        "id": "8-1",
        "group": "left"
      },
    ]
  },
  {
    id: 'edge1',
    source: {
      "cell": "1",
      "port": "1-1"
    },
    target: {
      "cell": "2",
      "port": "2-1"
    },
    shape: 'edge',
  },
  {
    id: 'edge2',
    source: {
      "cell": "2",
      "port": "2-2"
    },
    target: {
      "cell": "3",
      "port": "3-1"
    },
    shape: 'edge',
  },
  {
    id: 'edge3',
    source: {
      "cell": "2",
      "port": "2-2"
    },
    target: {
      "cell": "4",
      "port": "4-1"
    },
    shape: 'edge',
  },
  {
    id: 'edge4',
    source: {
      "cell": "2",
      "port": "2-2"
    },
    target: {
      "cell": "5",
      "port": "5-1"
    },
    shape: 'edge',
  },
  {
    id: 'edge5',
    source: {
      "cell": "3",
      "port": "3-2"
    },
    target: {
      "cell": "6",
      "port": "6-1"
    },
    shape: 'edge',
  },
  {
    id: 'edge6',
    source: {
      "cell": "4",
      "port": "4-2"
    },
    target: {
      "cell": "6",
      "port": "6-1"
    },
    shape: 'edge',
  },
  {
    id: 'edge7',
    source: {
      "cell": "5",
      "port": "5-2"
    },
    target: {
      "cell": "7",
      "port": "7-1"
    },
    shape: 'edge',
  },
  {
    id: 'edge8',
    source: {
      "cell": "6",
      "port": "6-2"
    },
    target: {
      "cell": "8",
      "port": "8-1"
    },
    shape: 'edge',
  },{
    id: 'edge9',
    source: {
      "cell": "7",
      "port": "7-2"
    },
    target: {
      "cell": "8",
      "port": "8-1"
    },
    shape: 'edge',
  }]
 let cells3 = [
  {
    id:"1",
    shape: 'custom-rect',
    label: '开始',
    x: 40,
    y: 240,
    data: {
        status: "start",
        label: '开始',
    },
    ports: [
      {
        "id": "1-1",
        "group": "right"
      }
    ]
  },
  {
    id:"2",
    shape: 'custom-rect',
    attrs: {
      body: {
        refPoints: '10,0 40,0 30,20 0,20',
      },
    },
    x: 240,
    y: 240,
    data:{
      status:"rules",
      label: '评估报告建模',
    },
    label: '评估报告建模',
    ports: [
      {
        "id": "2-1",
        "group": "left"
      },
      {
        "id": "2-2",
        "group": "right"
      }
    ]
  },
  {
    id:"20",
    shape: 'custom-rect',
    attrs: {
      body: {
        refPoints: '10,0 40,0 30,20 0,20',
      },
    },
    x: 440,
    y: 240,
    data:{
        status:"rules",
        label: '静态因子设置',
    },
    label: '静态因子设置',
    ports: [
      {
        "id": "20-1",
        "group": "left"
      },
      {
        "id": "20-2",
        "group": "right"
      }
    ]
  },
  {
    id:"3",
    shape: 'custom-rect',
    attrs: {
      body: {
        refPoints: '10,0 40,0 30,20 0,20',
      },
    },
    x: 640,
    y: 240,
    data:{
        status:"rules",
        label: '区域因子设置',
    },
    label: '区域因子设置',
    ports: [
      {
        "id": "3-1",
        "group": "left"
      },
      {
        "id": "3-2",
        "group": "right"
      }
    ]
  },
  {
    id:"4",
    shape: 'custom-rect',
    attrs: {
      body: {
        refPoints: '10,0 40,0 30,20 0,20',
      },
    },
    x: 840,
    y: 240,
    data:{
        status:"rules",
        label: '市场因子设置',
    },
    label: '市场因子设置',
    ports: [
      {
        "id": "4-1",
        "group": "left"
      },
      {
        "id": "4-2",
        "group": "right"
      }
    ]
  },
  {
    id:"5",
    shape: 'custom-rect',
    attrs: {
      body: {
        refPoints: '10,0 40,0 30,20 0,20',
      },
    },
    x: 1040,
    y: 240,
    data:{
        status:"rules",
        label: '参数设置',
    },
    label: '参数设置',
    ports: [
      {
        "id": "5-1",
        "group": "left"
      },
      {
        "id": "5-2",
        "group": "right"
      }
    ]
  },
  {
    id:"6",
    shape: 'custom-rect',
    attrs: {
      body: {
        refPoints: '10,0 40,0 30,20 0,20',
      },
    },
    x: 1240,
    y: 40,
    data:{
        status:"rules",
        label: '贷款发放日期分布设置',
    },
    label: '贷款发放日期分布设置',
    ports: [
      {
        "id": "6-1",
        "group": "left"
      },
      {
        "id": "6-2",
        "group": "right"
      }
    ]
  },
  {
    id:"7",
    shape: 'custom-rect',
    attrs: {
      body: {
        refPoints: '10,0 40,0 30,20 0,20',
      },
    },
    x: 1240,
    y: 160,
    data:{
        status:"rules",
        label: '性别分布设置',
    },
    label: '性别分布设置',
    ports: [
      {
        "id": "7-1",
        "group": "left"
      },
      {
        "id": "7-2",
        "group": "right"
      }
    ]
  },
  {
    id:"8",
    shape: 'custom-rect',
    attrs: {
      body: {
        refPoints: '10,0 40,0 30,20 0,20',
      },
    },
    x: 1240,
    y: 360,
    data:{
        status:"rules",
        label: '年龄区间分布设置',
    },
    label: '年龄区间分布设置',
    ports: [
      {
        "id": "8-1",
        "group": "left"
      },
      {
        "id": "8-2",
        "group": "right"
      }
    ]
  },
  {
    id:"9",
    shape: 'custom-rect',
    attrs: {
      body: {
        refPoints: '10,0 40,0 30,20 0,20',
      },
    },
    x: 1240,
    y: 480,
    data:{
        status:"rules",
         label: '婚姻状态分布设置',
    },
    label: '婚姻状态分布设置',
    ports: [
      {
        "id": "9-1",
        "group": "left"
      },
      {
        "id": "9-2",
        "group": "right"
      }
    ]
  },
  {
    id:"10",
    shape: 'custom-rect',
    attrs: {
      body: {
        refPoints: '10,0 40,0 30,20 0,20',
      },
    },
    x: 1240,
    y: 600,
    data:{
        status:"rules",
         label: '学历分布设置',
    },
    label: '学历分布设置',
    ports: [
      {
        "id": "10-1",
        "group": "left"
      },
      {
        "id": "10-2",
        "group": "right"
      }
    ]
  },
  {
    id:"11",
    shape: 'custom-rect',
    attrs: {
      body: {
        refPoints: '10,0 40,0 30,20 0,20',
      },
    },
    x: 1240,
    y: 720,
    data:{
        status:"rules",
        label: '放款金额区间分布设置',
    },
    label: '放款金额区间分布设置',
    ports: [
      {
        "id": "11-1",
        "group": "left"
      },
      {
        "id": "11-2",
        "group": "right"
      }
    ]
  },
  {
    id:"12",
    shape: 'custom-rect',
    attrs: {
      body: {
        refPoints: '10,0 40,0 30,20 0,20',
      },
    },
    x: 1240,
    y: 840,
    data:{
        status:"rules",
        label: '本金余额区间分布设置',
    },
    label: '本金余额区间分布设置',
    ports: [
      {
        "id": "12-1",
        "group": "left"
      },
      {
        "id": "12-2",
        "group": "right"
      }
    ]
  },
  {
    id:"13",
    shape: 'custom-rect',
    attrs: {
      body: {
        refPoints: '10,0 40,0 30,20 0,20',
      },
    },
    x: 1240,
    y: 960,
    data:{
        status:"rules",
         label: '未偿本息区间分布设置',
    },
    label: '未偿本息区间分布设置',
    ports: [
      {
        "id": "13-1",
        "group": "left"
      },
      {
        "id": "13-2",
        "group": "right"
      }
    ]
  },
  {
    id:"14",
    shape: 'custom-rect',
    attrs: {
      body: {
        refPoints: '10,0 40,0 30,20 0,20',
      },
    },
    x: 1240,
    y: 1080,
    data:{
        status:"rules",
        label: '逾期天数分布设置',
    },
    label: '逾期天数分布设置',
    ports: [
      {
        "id": "14-1",
        "group": "left"
      },
      {
        "id": "14-2",
        "group": "right"
      }
    ]
  },
  {
    id:"15",
    shape: 'custom-rect',
    attrs: {
      body: {
        refPoints: '10,0 40,0 30,20 0,20',
      },
    },
    x: 1240,
    y: 1200,
    data:{
        status:"rules",
        label: '借款人可联状态设置',
    },
    label: '借款人可联状态设置',
    ports: [
      {
        "id": "15-1",
        "group": "left"
      },
      {
        "id": "15-2",
        "group": "right"
      }
    ]
  },
  {
    id:"16",
    shape: 'custom-rect',
    attrs: {
      body: {
        refPoints: '10,0 40,0 30,20 0,20',
      },
    },
    x: 1240,
    y: 1320,
    data:{
        status:"rules",
        label: '诉讼状态分布设置',
    },
    label: '诉讼状态分布设置',
    ports: [
      {
        "id": "16-1",
        "group": "left"
      },
      {
        "id": "16-2",
        "group": "right"
      }
    ]
  },
  {
    id:"17",
    shape: 'custom-rect',
    attrs: {
      body: {
        refPoints: '10,0 40,0 30,20 0,20',
      },
    },
    x: 1440,
    y: 240,
    data:{
        status:"rules",
        label: '导入数据表格',
    },
    label: '导入数据表格',
    ports: [
      {
        "id": "17-1",
        "group": "left"
      },
      {
        "id": "17-2",
        "group": "right"
      }
    ]
  },
  {
    id:"18",
    shape: 'custom-rect',
    attrs: {
      body: {
        refPoints: '10,0 40,0 30,20 0,20',
      },
    },
    x: 1640,
    y: 240,
    data:{
        status:"rules",
        label: '生成资产评估报告',
    },
    label: '生成资产评估报告',
    ports: [
      {
        "id": "18-1",
        "group": "left"
      },
      {
        "id": "18-2",
        "group": "right"
      }
    ]
  },
  {
    id:"19",
    shape: 'custom-rect',
    attrs: {
      body: {
        refPoints: '10,0 40,0 30,20 0,20',
      },
    },
    x: 1860,
    y: 240,
    data:{
        status:"end",
        label: '结束',
    },
    label: '结束',
    ports: [
      {
        "id": "19-1",
        "group": "left"
      },
    ]
  },
  {
    id: 'edge1',
    source: {
      "cell": "1",
      "port": "1-1"
    },
    target: {
      "cell": "2",
      "port": "2-1"
    },
    shape: 'edge',
  },
  {
    id: 'edge2',
    source: {
      "cell": "2",
      "port": "2-2"
    },
    target: {
      "cell": "20",
      "port": "20-1"
    },
    shape: 'edge',
  },
  {
    id: 'edge100',
    source: {
      "cell": "20",
      "port": "20-2"
    },
    target: {
      "cell": "3",
      "port": "3-1"
    },
    shape: 'edge',
  },
  {
    id: 'edge3',
    source: {
      "cell": "3",
      "port": "3-2"
    },
    target: {
      "cell": "4",
      "port": "4-1"
    },
    shape: 'edge',
  },
  {
    id: 'edge4',
    source: {
      "cell": "4",
      "port": "4-2"
    },
    target: {
      "cell": "5",
      "port": "5-1"
    },
    shape: 'edge',
  },
  {
    id: 'edge5',
    source: {
      "cell": "5",
      "port": "5-2"
    },
    target: {
      "cell": "6",
      "port": "6-1"
    },
    shape: 'edge',
  },
  {
    id: 'edge6',
    source: {
      "cell": "5",
      "port": "5-2"
    },
    target: {
      "cell": "7",
      "port": "7-1"
    },
    shape: 'edge',
  },
  {
    id: 'edge7',
    source: {
      "cell": "5",
      "port": "5-2"
    },
    target: {
      "cell": "8",
      "port": "8-1"
    },
    shape: 'edge',
  },
  {
    id: 'edge8',
    source: {
      "cell": "5",
      "port": "5-2"
    },
    target: {
      "cell": "9",
      "port": "9-1"
    },
    shape: 'edge',
  },
  {
    id: 'edge9',
    source: {
      "cell": "5",
      "port": "5-2"
    },
    target: {
      "cell": "10",
      "port": "10-1"
    },
    shape: 'edge',
  },
  {
    id: 'edge10',
    source: {
      "cell": "5",
      "port": "5-2"
    },
    target: {
      "cell": "11",
      "port": "11-1"
    },
    shape: 'edge',
  },
  {
    id: 'edge11',
    source: {
      "cell": "5",
      "port": "5-2"
    },
    target: {
      "cell": "12",
      "port": "12-1"
    },
    shape: 'edge',
  },
  {
    id: 'edge12',
    source: {
      "cell": "5",
      "port": "5-2"
    },
    target: {
      "cell": "13",
      "port": "13-1"
    },
    shape: 'edge',
  },
  {
    id: 'edge13',
    source: {
      "cell": "5",
      "port": "5-2"
    },
    target: {
      "cell": "14",
      "port": "14-1"
    },
    shape: 'edge',
  },
  {
    id: 'edge14',
    source: {
      "cell": "5",
      "port": "5-2"
    },
    target: {
      "cell": "15",
      "port": "15-1"
    },
    shape: 'edge',
  },
  {
    id: 'edge15',
    source: {
      "cell": "5",
      "port": "5-2"
    },
    target: {
      "cell": "16",
      "port": "16-1"
    },
    shape: 'edge',
  },
  {
    id: 'edge16',
    source: {
      "cell": "6",
      "port": "6-2"
    },
    target: {
      "cell": "17",
      "port": "17-1"
    },
    shape: 'edge',
  },
  {
    id: 'edge17',
    source: {
      "cell": "7",
      "port": "7-2"
    },
    target: {
      "cell": "17",
      "port": "17-1"
    },
    shape: 'edge',
  },
  {
    id: 'edge18',
    source: {
      "cell": "8",
      "port": "8-2"
    },
    target: {
      "cell": "17",
      "port": "17-1"
    },
    shape: 'edge',
  },
  {
    id: 'edge19',
    source: {
      "cell": "9",
      "port": "9-2"
    },
    target: {
      "cell": "17",
      "port": "17-1"
    },
    shape: 'edge',
  },
  {
    id: 'edge20',
    source: {
      "cell": "10",
      "port": "10-2"
    },
    target: {
      "cell": "17",
      "port": "17-1"
    },
    shape: 'edge',
  },
  {
    id: 'edge21',
    source: {
      "cell": "11",
      "port": "11-2"
    },
    target: {
      "cell": "17",
      "port": "17-1"
    },
    shape: 'edge',
  },
  {
    id: 'edge22',
    source: {
      "cell": "12",
      "port": "12-2"
    },
    target: {
      "cell": "17",
      "port": "17-1"
    },
    shape: 'edge',
  },
  {
    id: 'edge23',
    source: {
      "cell": "13",
      "port": "13-2"
    },
    target: {
      "cell": "17",
      "port": "17-1"
    },
    shape: 'edge',
  },
  {
    id: 'edge24',
    source: {
      "cell": "14",
      "port": "14-2"
    },
    target: {
      "cell": "17",
      "port": "17-1"
    },
    shape: 'edge',
  },
  {
    id: 'edge25',
    source: {
      "cell": "15",
      "port": "15-2"
    },
    target: {
      "cell": "17",
      "port": "17-1"
    },
    shape: 'edge',
  },
  {
    id: 'edge26',
    source: {
      "cell": "16",
      "port": "16-2"
    },
    target: {
      "cell": "17",
      "port": "17-1"
    },
    shape: 'edge',
  },
  {
    id: 'edge27',
    source: {
      "cell": "17",
      "port": "17-2"
    },
    target: {
      "cell": "18",
      "port": "18-1"
    },
    shape: 'edge',
  },
  {
    id: 'edge28',
    source: {
      "cell": "18",
      "port": "18-2"
    },
    target: {
      "cell": "19",
      "port": "19-1"
    },
    shape: 'edge',
  },
 ];
 if(["1","2","3"].includes(policyId)){
    graph.fromJSON(cells);
  }else if(["4","5"].includes(policyId)){
    graph.fromJSON(cells1);
  }else if(["6"].includes(policyId)){
    graph.fromJSON(cells2);
  }else{
    graph.fromJSON(cells3);
  }
//  graph.centerContent()
}
function preWork() {
  // 这里协助演示的代码，在实际项目中根据实际情况进行调整
  const container = document.getElementById('container')
  const stencilContainer = document.createElement('div')
  stencilContainer.id = 'stencil'
  const graphContainer = document.createElement('div')
  graphContainer.id = 'graph-container'
  container.appendChild(stencilContainer)
  container.appendChild(graphContainer)

  insertCss(`
    #container {
      display: flex;
      border: 1px solid #dfe3e8;
    }
    #stencil {
      width: 320px;
      height: 100%;
      position: relative;
      border-right: 1px solid #dfe3e8;
    }
    #graph-container {
      width: calc(100% - 180px);
      height: 100%;
    }
    .x6-widget-stencil  {
      background-color: #fff;
    }
    .x6-widget-stencil-title {
      background-color: #fff;
    }
    .x6-widget-stencil-group-title {
      background-color: #fff !important;
    }
    .x6-widget-transform {
      margin: -1px 0 0 -1px;
      padding: 0px;
      border: 1px solid #239edd;
    }
    .x6-widget-transform > div {
      border: 1px solid #239edd;
    }
    .x6-widget-transform > div:hover {
      background-color: #3dafe4;
    }
    .x6-widget-transform-active-handle {
      background-color: #3dafe4;
    }
    .x6-widget-transform-resize {
      border-radius: 0;
    }
    .x6-widget-selection-inner {
      border: 1px solid #239edd;
    }
    .x6-widget-selection-box {
      opacity: 0;
    }
    .x6-node rect {
      fill: #fff;
      stroke: #409EFF;
      border: 1px solid rgba(0, 0, 0, 10%);
      box-shadow: 0 -1px 4px 0 rgba(209, 209, 209, 50%), 1px 1px 4px 0 rgba(217, 217, 217, 50%);
    }
    .x6-node foreignObject{
      width:150px;
      height:45px;
    }
  `)
}

//设置规则
function setRules(){
    proxy.$refs['rulesProcessVueRef'].opendialog()
}

//设置接收方
function setKeeps(){
    proxy.$refs['keepProcessVueRef'].opendialog()
}

//设置批次号
function setBatch(){
    proxy.$refs['dataProcessVueRef'].opendialog()
}


onMounted(() => {
  try{
    preWork()
    aaa()
  }
  catch(error){
    console.log(error)
  }
  // 为了协助代码演示
  
})

</script>

<style scoped></style>

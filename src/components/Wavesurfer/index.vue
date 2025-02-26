<template>
  <div>
    <div v-if="showTimeline" id="timeline"></div>
    <div id="waveform"></div>
    <div v-if="showMinimap" id="minimap"></div>
    <audio v-show="showAudio" ref="audioRef" controls></audio>
    <!-- <br />
    <el-button type="primary" @click="playPause">Play/Pause</el-button> -->
    <div class="audio-wrap">
      <div class="play-speed">
        <el-select v-model="playSpeed" @change="playSpeedChange" placeholder="请选择播放速度" style="width: 95px">
          <el-option label="1倍速" :value="1" />
          <el-option label="1.5倍速" :value="1.5" />
          <el-option label="2倍速" :value="2" />
        </el-select>
      </div>
      <div class="play-wrap">
        <div class="play-btn" @click="playPause">
          <svg-icon className="icon-play" color="#409eff" v-if="!isPlaying" icon-class="play" />
          <svg-icon className="icon-play" color="#409eff" v-else icon-class="pause" />
        </div>
        <div class="play-progress">
          <el-slider v-model="currentTime" :disabled="!audioLoaded && audioError" :min="0" :max="duration" :step="0.1"
            :show-tooltip="false" @change="inputCurrentTime" @mousedown.native="isChange = true"
            @mouseup.native="isChange = false" />
        </div>
        <div class="play-time">
          {{ formatTime(currentTime || 0) }} / {{ formatTime(duration || 0) }}
        </div>
      </div>
      <div class="play-volume">
        <svg-icon icon-class="volume" />
        <div class="volume-wrap">
          <el-slider v-model="volumeValue" @input="handleVolumeValue" vertical :min="0" :max="1" :step="0.01"
            :format-tooltip="volumeValueChange" height="90px" />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup name="myWaveSurfer">
import WaveSurfer from "wavesurfer.js";
import Hover from "wavesurfer.js/dist/plugins/hover.js";
import Regions from "wavesurfer.js/dist/plugins/regions.js";
import Minimap from "wavesurfer.js/dist/plugins/minimap.js";
import Spectrogram from "wavesurfer.js/dist/plugins/spectrogram.js";
import Timeline from "wavesurfer.js/dist/plugins/timeline.js";

const { proxy } = getCurrentInstance();

const random = (min, max) => Math.random() * (max - min) + min;
const randomColor = () =>
  `rgba(${random(0, 255)}, ${random(0, 255)}, ${random(0, 255)}, 0.5)`;
const emits = defineEmits(["update:currentAudioTime"]);
const props = defineProps({
  showHover: {
    type: Boolean,
    default: () => true,
  },
  showTimeline: {
    type: Boolean,
    default: () => false,
  },
  showMinimap: {
    type: Boolean,
    default: () => false,
  },
  showRegions: {
    type: Boolean,
    default: () => false,
  },
  showSpectrogram: {
    type: Boolean,
    default: () => false,
  },
  showAudio: {
    type: Boolean,
    default: () => false,
  },
  wavesurferOptions: {
    type: Object,
    default: () => {
      return {
        container: "#waveform",
        url: "/music.mp3",
        waveColor: "rgb(200, 0, 200)",
        progressColor: "rgb(100, 0, 100)",
        barWidth: 1,
        barRadius: 1,
        barGap: 1,
      };
    },
  },
  miniMapOptions: {
    type: Object,
    default: () => {
      return {
        container: "#minimap",
        height: 20,
        waveColor: "#ddd",
        progressColor: "#999",
      };
    },
  },
  hoverOptions: {
    type: Object,
    default: () => {
      return {
        lineColor: "#ff0000",
        lineWidth: 2,
        labelBackground: "#555",
        labelColor: "#fff",
        labelSize: "11px",
      };
    },
  },
  timeLineOptions: {
    type: Object,
    default: () => {
      return {
        container: "#timeline",
      };
    },
  },
});

const wavesurfer = ref(null);
const wsRegions = ref(null);
const activeRegion = ref(null);

const playSpeed = ref(1);
const isShowVolume = ref(false);
const volumeValue = ref(0.5);
const currentTime = ref(0);
const duration = ref(0);
const isPlaying = ref(false);
const audioLoaded = ref(false);
const audioError = ref(false);
const isChange = ref(false);
const audioUrl = ref("");
// 初始化音频和注册插件
async function initWaveSurfer(url) {
  if (wavesurfer.value) {
    wavesurfer.value.destroy();
  }
  let wsOpt = {
    url: url,
    ...props.wavesurferOptions,
    container: "#waveform", //不支持自定义
  };
  // if (props.showAudio) {
  const audio = proxy.$refs["audioRef"]; //document.querySelector("audio");
  audio.src = wsOpt.url;
  wsOpt = { ...wsOpt, media: audio };
  // }
  wavesurfer.value = WaveSurfer.create(wsOpt);
  await nextTick();
  updateSurfer();

  // {
  // container: '#waveform',
  // // container: document.querySelector('#waveform'),
  // waveColor: '#4F4A85',
  // progressColor: '#383351',
  // // url: 'http://ia902606.us.archive.org/35/items/shortpoetry_047_librivox/song_cjrg_teasdale_64kb.mp3',
  // url: '/music.mp3',
  // autoCenter: false,
  // plugins: [
  //   Hover.create({
  //     lineColor: '#ff0000',
  //     lineWidth: 2,
  //     labelBackground: '#555',
  //     labelColor: '#fff',
  //     labelSize: '11px',
  //   }),
  //   Timeline.create({
  //     container: '#timeline',
  //   }),
  //   wsRegions,
  //   Minimap.create({
  //     container: '#minimap',
  //     height: 20,
  //     waveColor: '#ddd',
  //     progressColor: '#999',
  //   }),
  // ],
  // }
  // console.log('getActivePlugins', wavesurfer.getActivePlugins())
}

function updateSurfer() {
  if (props.showHover) {
    wavesurfer.value.registerPlugin(Hover.create(props.hoverOptions));
  }
  if (props.showRegions) {
    wsRegions.value = wavesurfer.value.registerPlugin(Regions.create());
    const regionsData = [
      {
        start: 0,
        end: 8,
        content: "Resize me",
        color: randomColor(),
        drag: false,
        resize: true,
      },
      {
        start: 49,
        end: 60,
        content: "Cramped region",
        color: randomColor(),
        minLength: 1,
        drag: true,
        resize: true,
        // maxLength: 10,
      },
    ];
    showWsRegion(regionsData);
    playActiveRegion();
    addWsRegion();

    if (props.showTimeline) {
      const timelineOpt = { ...props.timeLineOptions, container: "#timeline" };
      wavesurfer.value.registerPlugin(Timeline.create(timelineOpt));
    }
    if (props.showMinimap) {
      const minimapOpt = { ...props.miniMapOptions, container: "#minimap" };
      wavesurfer.value.registerPlugin(Minimap.create(minimapOpt));
    }
    if (props.showSpectrogram) {
      wavesurfer.value.registerPlugin(
        Spectrogram.create({
          labels: true,
          labelsBackground: "lightgray",
          labelsColor: "red",
          labelsHzColor: "red",
          height: 260,
        })
      );
    }
  }
}

// 播放暂停
function playPause() {
  if (!audioLoaded.value) {
    proxy.$modal.msgWarning("音频文件正在加载中...");
    return;
  }
  if (audioError.value) {
    proxy.$modal.msgWarning("音频文件加载失败，请联系管理员！");
    return;
  }
  wavesurfer.value.playPause();
  isPlaying.value = wavesurfer.value.isPlaying();
}
// 显示区域
function showWsRegion(regions) {
  // wsRegions = wavesurfer.value.registerPlugin(Regions.create())
  wavesurfer.value.on("ready", () => {
    regions.forEach((region) => {
      wsRegions.value.addRegion(region);
    });
  });
}
// 新增区域
function addWsRegion() {
  wsRegions.value.enableDragSelection({ color: randomColor() });
  wsRegions.value.on("region-created", (region) => {
    console.log("region-created", region);
    activeRegion.value = region;
    region.play();
  });
  autoPause();
}
// 播放当前区域
function playActiveRegion() {
  wsRegions.value.on("region-clicked", (region, e) => {
    e.stopPropagation();
    region.play();
    activeRegion.value = region;
    console.log("region-clicked", region);
  });
  autoPause();
}

function autoPause() {
  wavesurfer.value.on("timeupdate", (currentTime) => {
    if (activeRegion.value && currentTime >= activeRegion.value.end) {
      wavesurfer.value.pause();
      activeRegion.value = null;
    }
  });
}

// 时间格式化
function formatTime(time) {
  const minutes = Math.floor(time / 60);
  const seconds = Math.floor(time % 60);
  return `${minutes}:${seconds.toString().padStart(2, "0")}`;
}

function inputCurrentTime(val) {
  proxy.$refs["audioRef"].currentTime = val;
  isChange.value = false;
}
function handleTimeUpdate() {
  if (isChange.value === true) return;
  currentTime.value = proxy.$refs["audioRef"].currentTime;
  emits("update:currentAudioTime", parseInt(currentTime.value * 1000));
}
function handleLoadedMetadata() {
  duration.value = proxy.$refs["audioRef"].duration;
  audioLoaded.value = true;
  audioError.value = false;
}
function handleAudioError(e) {
  proxy.$modal.msgWarning("音频文件加载失败");
  audioError.value = true;
  audioLoaded.value = false;
}
function handleReset() {
  proxy.$refs["audioRef"].currentTime = 0;
  isPlaying.value = wavesurfer.value.isPlaying();
}

// 改变播放倍速
function playSpeedChange() {
  proxy.$refs["audioRef"].playbackRate = playSpeed.value;
}
//控制音量
function handleVolumeValue(val) {
  proxy.$refs["audioRef"].volume = val;
}
// 音量
function volumeValueChange(value) {
  return parseInt(value * 100);
}
// 跳转到指定时间播放
function seekTo(time) {
  proxy.$refs["audioRef"].currentTime = time;
}
onMounted(() => {
  // initWaveSurfer();
  const audio = proxy.$refs["audioRef"];
  audio.volume = volumeValue.value;
  audio.addEventListener("timeupdate", handleTimeUpdate, false);
  audio.addEventListener("loadedmetadata", handleLoadedMetadata, false);
  audio.addEventListener("error", handleAudioError, false);
  audio.addEventListener("ended", handleReset, false);
});

defineExpose({ initWaveSurfer, seekTo });
</script>

<style lang="scss" scoped>
#waveform {
  border-top: 1px solid #dee1e3;
  border-bottom: 1px solid #dee1e3;
}

#waveform ::part(cursor):before {
  // content: '🏄';
  // content: "🏄";
  // font-size: 1.5em;
  // position: absolute;
  // left: 0;
  // top: -28px;
  // transform: translateX(-50%);
}

#waveform ::part(region) {
  font-family: fantasy;
}

.icon-play {
  font-size: 20px;
}

.audio-wrap {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: flex-start;
  padding: 6px 24px;
  border-bottom: 1px solid #dee1e3;

  .play-wrap {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: flex-start;

    .play-btn {
      color: #00aca6;
      font-size: 16px;
      cursor: pointer;
      margin-left: 20px;
    }

    .play-progress {
      flex: 1;
      padding: 0 8px;

      :deep(.el-slider__button),
      :deep(.el-slider__button-wrapper) {
        width: 10px;
        height: 10px;
      }

      :deep(.el-slider__button-wrapper) {
        top: -8px;
      }
    }

    .play-time {
      color: #666666;
      font-size: 14px;
      margin-right: 20px;
    }
  }

  .play-volume {
    color: #666666;
    font-size: 16px;
    cursor: pointer;
    position: relative;

    &:hover {
      .volume-wrap {
        display: block;
      }
    }

    .volume-wrap {
      position: absolute;
      top: -98px;
      left: -10px;
      z-index: 1000;
      padding-bottom: 10px;
      display: none;

      :deep(.el-slider__button) {
        width: 10px;
        height: 10px;
      }

      :deep(.el-slider__button-wrapper) {
        width: 15px;
        height: 15px;
        left: -4px;
      }
    }
  }
}
</style>

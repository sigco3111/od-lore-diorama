// 7가지 지형 테마: 색, 조명, 대기, 파티클
export const THEMES = {
  grass: {
    label: '초원', top: ['#6cc04b', '#74c752', '#63b444', '#7ccf5a'], forest: ['#4e9a3a', '#468f35'], dirt: ['#8c5b37', '#7e5031', '#946142'], stone: ['#7c8087', '#6f737a', '#868a91'],
    canopy: ['#2f8f3a', '#3aa04a', '#278232', '#47b055'], trunk: '#6b4423', tree: 'round', deco: 'flower',
    water: { kind: 'water', color: '#3fa7d6', bed: '#cdb98a', opacity: 0.74 },
    sky: ['#8fd0f4', '#eaf6e6'], fog: '#cfe9ee', fogD: 0.012, sun: '#fff1cf', sunI: 2.6, hemi: ['#cfe8ff', '#6a5a43', 0.9], pos: [-9, 14, 8], bloom: 0.18, particle: 'pollen', frame: '#4b3426', exposure: 1.0,
  },
  autumn: {
    label: '가을', top: ['#bb8e3d', '#c7983f', '#aa7f34', '#cfa24b'], forest: ['#9a6a2c', '#8e6128'], dirt: ['#7d4f2f', '#704529', '#865a38'], stone: ['#78706c', '#6c6460', '#837b76'],
    canopy: ['#d9632b', '#e8892d', '#c1432a', '#e3b232'], trunk: '#5e3a20', tree: 'round', deco: 'leaf',
    water: { kind: 'water', color: '#4f93a8', bed: '#b79a68', opacity: 0.74 },
    sky: ['#f2b98b', '#fbe5be'], fog: '#f1cfa4', fogD: 0.014, sun: '#ffd59a', sunI: 2.7, hemi: ['#ffe3c4', '#5d4631', 0.85], pos: [-10, 11, 9], bloom: 0.2, particle: 'leaf', frame: '#47301f', exposure: 1.0,
  },
  swamp: {
    label: '늪', top: ['#587f47', '#4f7640', '#608b50', '#476b3c'], forest: ['#3f6636', '#38602f'], dirt: ['#5c4630', '#503c29', '#684f36'], stone: ['#6a6f6a', '#5e635e', '#757a74'],
    canopy: ['#3d6b4a', '#2f5b45', '#4a7a4f', '#355f3b'], trunk: '#4a3a2a', tree: 'dead', deco: 'mushroom',
    water: { kind: 'water', color: '#4e7f5d', bed: '#5d5238', opacity: 0.82 },
    sky: ['#6c9380', '#b9cbb0'], fog: '#9fb8a0', fogD: 0.03, sun: '#e6f0c4', sunI: 2.0, hemi: ['#b5d1bd', '#41372a', 0.85], pos: [-8, 12, 7], bloom: 0.22, particle: 'firefly', frame: '#3a2e22', exposure: 0.98,
  },
  dungeon: {
    label: '던전', top: ['#7d7985', '#716d7a', '#878390', '#6a6674'], forest: ['#5a5666', '#524e5e'], dirt: ['#5d5a66', '#55525e', '#66636f'], stone: ['#4b4954', '#42404b', '#55535f'],
    canopy: ['#8a5bd6', '#6fb0e8', '#a77ae6'], trunk: '#4a4853', tree: 'crystal', deco: 'torch',
    water: { kind: 'water', color: '#2c4d78', bed: '#35343e', opacity: 0.85 },
    sky: ['#0d0c14', '#262232'], fog: '#1b1824', fogD: 0.012, sun: '#9db4ff', sunI: 2.2, hemi: ['#8f9ac8', '#2a2634', 1.05], pos: [-8, 14, 6], bloom: 0.55, particle: 'dust', frame: '#26232d', exposure: 1.05, lights: 'torch',
  },
  snow: {
    label: '설원', top: ['#f0f5fa', '#e4ecf5', '#f7fafd', '#dbe6f2'], forest: ['#d4e0ec', '#c9d8e8'], dirt: ['#a3b1c2', '#97a6b8', '#adbacb'], stone: ['#7d8896', '#717c8a', '#8a95a3'],
    canopy: ['#2e5d4b', '#3a6e57', '#27503f'], trunk: '#5a4636', tree: 'pine', deco: 'snowrock',
    water: { kind: 'ice', color: '#8cc9ea', bed: '#bcd6e8', opacity: 0.8 },
    sky: ['#aecde8', '#f0f6fc'], fog: '#dfeaf4', fogD: 0.007, sun: '#fff6e4', sunI: 1.7, hemi: ['#dcecff', '#6f7f92', 0.65], pos: [-9, 13, 9], bloom: 0.1, particle: 'snow', frame: '#3b3f4a', exposure: 0.85,
  },
  desert: {
    label: '사막', top: ['#e4c577', '#dbba6b', '#edd085', '#d6b261'], forest: ['#c9a458', '#bf9a4e'], dirt: ['#c79d58', '#bc934f', '#d1a862'], stone: ['#a98649', '#9d7b42', '#b5914f'],
    canopy: ['#4f9a4e', '#5aa95a', '#448a45'], trunk: '#4f9a4e', tree: 'cactus', deco: 'drystone',
    water: { kind: 'water', color: '#3fb7c8', bed: '#e7d08e', opacity: 0.72 },
    sky: ['#f3c68a', '#fde9c4'], fog: '#f2d6a6', fogD: 0.014, sun: '#fff0c8', sunI: 3.0, hemi: ['#ffe9c2', '#8d6b3a', 0.95], pos: [-10, 15, 7], bloom: 0.15, particle: 'dust', frame: '#59422a', exposure: 1.0,
  },
  lava: {
    label: '용암', top: ['#4d3d3d', '#433538', '#5a4642', '#3d3033'], forest: ['#33282c', '#2d2327'], dirt: ['#2f2427', '#281f22', '#36292d'], stone: ['#241c20', '#1e171b', '#2a2125'],
    canopy: ['#ff7a2a', '#ffb347', '#ff5a1f'], trunk: '#2a2124', tree: 'spike', deco: 'ember',
    water: { kind: 'lava', color: '#ff6a1f', bed: '#3a1d14', opacity: 1 },
    sky: ['#240d0f', '#6a2315'], fog: '#3a1510', fogD: 0.014, sun: '#ffa268', sunI: 2.0, hemi: ['#ff9a6b', '#3a1a1c', 0.8], pos: [-8, 12, 8], bloom: 0.7, particle: 'ember', frame: '#1f1618', exposure: 1.05, lights: 'lava',
  },
};

import type { GymPhoto } from '../types';

const base = import.meta.env.BASE_URL;

export const GYM_PHOTOS: GymPhoto[] = [
  {
    id: 'gym-1',
    title: '区域一：45°倒蹬机 & 助力引体向上区',
    zone: '大器械与引体区',
    image: `${base}images/gym/gym-1-legpress-assisted.jpg`,
    machines: [
      '45°挂片式倒蹬机（左前）',
      '挂片式推胸/推肩机（中区）',
      '配重式助力引体向上 / 双杠臂屈伸机（最右侧）',
    ],
    usedOnDays: ['tue', 'fri', 'sun'],
    notes: '引体向上突破核心器械（助力引体机）和周日腿部维持器械（45°倒蹬机）都在这个区域。',
  },
  {
    id: 'gym-2',
    title: '区域二：有氧走廊 & 坐姿下肢/二头器械区',
    zone: '有氧与固定插销器械区',
    image: `${base}images/gym/gym-2-cardio-legext.jpg`,
    machines: [
      '跑步机（左侧）',
      '楼梯机 / 登山机（左中两台）',
      '椭圆机（后方靠窗）',
      '坐姿固定器械 / 坐姿腿屈伸机（右前）',
    ],
    usedOnDays: ['tue', 'thu', 'fri', 'sun'],
    notes: '周二/周四首选靠窗椭圆机或单车低冲击燃脂；周日减脂有氧可选楼梯机或跑步机爬坡。',
  },
  {
    id: 'gym-3',
    title: '区域三：龙门架综合训练器 & 跑步机主区',
    zone: '钢丝绳索与跑步区',
    image: `${base}images/gym/gym-3-cables-treadmills.jpg`,
    machines: [
      '双侧大飞鸟龙门架（含高位下拉位、坐姿划船位、绳索下压位）',
      '一排商业跑步机（后方靠窗）',
      '散放哑铃与杠铃片（地面区）',
    ],
    usedOnDays: ['tue', 'thu', 'fri', 'sun'],
    notes: '你11月26日实测的 66 lb 高位下拉和 55 lb 坐姿划船就在这类综合绳索架完成，也是绳索跪姿卷腹和三头下压的训练区。',
  },
  {
    id: 'gym-4',
    title: '区域四：俯卧腿弯举 / 蝴蝶机 & 瑜伽垫拉伸区',
    zone: '腿后侧/胸肩孤立 & 核心拉伸区',
    image: `${base}images/gym/gym-4-legcurl-pecdeck-mats.jpg`,
    machines: [
      '俯卧腿弯举机（前景中间）',
      '坐姿腿屈伸机（左侧）',
      '蝴蝶机夹胸 / 反向飞鸟一体机（中间靠柱）',
      '瑜伽垫、泡沫轴、卷腹核心与拉伸镜面区（右侧）',
    ],
    usedOnDays: ['thu', 'fri', 'sun'],
    notes: '所有下肢孤立护膝动作（腿屈伸、俯卧腿弯举）、蝴蝶机夹胸/后束飞鸟以及训后泡沫轴拉伸都在这里完成。',
  },
  {
    id: 'gym-5',
    title: '区域五：挂片式推胸/推肩/下拉 & 自由单杠区',
    zone: '上肢挂片增肌与单杠区',
    image: `${base}images/gym/gym-5-plateloaded-freeweights.jpg`,
    machines: [
      'INSIGHT 挂片式高位下拉机（最左）',
      'INSIGHT 挂片式推胸机（右侧）',
      '挂片式坐姿推肩机（左中）',
      '自由力量区、哑铃凳与高位单杠（深色地胶尽头）',
    ],
    usedOnDays: ['tue', 'thu'],
    notes: '周二与周四重点打造胸、背、肩饱满度的挂片式分动器械区，自由区尽头可用于标准引体试冲或离心引体。',
  },
];

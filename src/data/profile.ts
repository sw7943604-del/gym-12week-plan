export const USER_PROFILE = {
  updatedDate: '2026-11-26',
  basic: {
    sex: '男',
    age: '约20岁（大学生）',
    heightCm: 175,
    measuredHeightNote: '自报175 cm；学校体测曾测171.4 cm',
    weightKg: 93.6,
    weightDate: '2026-11-24',
    bmi: 30.6,
    bodyFatPct: 28.3,
    fatMassKg: 26.5,
    skeletalMuscleKg: 35.8,
    fatFreeMassKg: 67.1,
    bmrKcal: 1820,
    targetWeightRange: '88 ~ 90 kg',
  },
  fitnessTests: [
    { label: '50米跑', value: '7.1 秒', note: '短跑爆发力不错' },
    { label: '1000米跑', value: '4分16秒', note: '需重点维持并小幅提升' },
    { label: '立定跳远', value: '225 cm', note: '下肢弹性基础尚可' },
    { label: '坐位体前屈', value: '18 cm', note: '柔韧性良好' },
    { label: '肺活量', value: '4270 mL', note: '心肺底子较好' },
    { label: '标准引体向上', value: '0 个', note: '12周核心突破项（目标 ≥ 1个）' },
  ],
  firstSessionBaseline: {
    date: '2026-11-26（周四）',
    items: [
      { name: '高位下拉', weight: '66 lb（约 29.9 kg）', sets: '3 组', reps: '未记录具体次数' },
      { name: '坐姿划船', weight: '55 lb（约 24.9 kg）', sets: '3 组', reps: '未记录具体次数' },
      { name: '椭圆机', weight: '—', sets: '—', reps: '12 分钟' },
    ],
    reminder: '66 lb 和 55 lb 是器械配重片的磅数（不是 kg）。第1周训练请务必记录每组实际完成次数与余力（RIR），作为后续加重依据。',
  },
  goals: [
    { id: 1, title: '整体减脂', desc: '12周稳步降至 88–90 kg，降低体脂率与腰围', priority: 5 },
    { id: 2, title: '缩小臀围', desc: '通过减脂缩小臀围，不安排臀肌肥大专项（如臀推/臀桥）', priority: 5 },
    { id: 3, title: '上肢增肌', desc: '重点强化胸、背、肩、手臂力量与上肢立体度', priority: 4 },
    { id: 4, title: '腹部紧实', desc: '每周2–3次直接卷腹+核心抗阻训练，配合减脂收腰', priority: 4 },
    { id: 5, title: '引体向上突破', desc: '从 0 个突破到至少 1 个全程标准引体向上', priority: 4 },
    { id: 6, title: '维持1000米', desc: '保持 4分16秒 左右体测水平，周四不练腿保护周五状态', priority: 3 },
  ],
  scheduleConstraint: {
    frequency: '每周 4 练（周二、周四、周五、周日）',
    duration: '单次约 60 分钟（含热身、力量、腹肌、有氧与拉伸）',
    location: '全部在学校健身房完成',
    consecutiveNote: '周四与周五连续训练：周四只练上肢+腹肌+极低冲击有氧，严禁大重量练腿，确保周五1000米跑发挥。',
  },
};

export const PHASES = [
  {
    id: 1 as const,
    title: '第一阶段：动作定型与负荷校准期',
    weeks: '第 1 – 4 周',
    rirTarget: '保留 3–4 次余力（RIR 3–4）',
    focus: '新手轻量化适应期：每次仅做 4 个核心动作（6–11 组力量/腹肌），约 50 分钟收工；摸清起始重量与动作轨迹，让关节与肌腱稳步适应 93.6 kg 负荷。第 5 周起自动解锁手臂/后束/提踵等辅助动作。',
    cardioFocus: '每次有氧 12–15 分钟（椭圆机 12 分钟，周五 1000 米以 2×400 米节奏间歇适应）。',
    pullupGoal: '熟悉助力引体机配重，每周完成肩胛下沉激活与顶部悬垂。',
  },
  {
    id: 2 as const,
    title: '第二阶段：渐进超负荷与燃脂加速期',
    weeks: '第 5 – 8 周',
    rirTarget: '保留 2–3 次余力（RIR 2–3）',
    focus: '执行“双进阶法则”：动作达标次数上限后稳步加重，核心胸背动作增至4组，有氧时间延长至18分钟。',
    cardioFocus: '周五提升至1000米目标配速间歇（4分10秒–4分20秒/km 节奏跑）。',
    pullupGoal: '逐步减少助力配重，周四加入4秒慢速离心下放引体。',
  },
  {
    id: 3 as const,
    title: '第三阶段：引体突破与体测巩固期',
    weeks: '第 9 – 12 周',
    rirTarget: '保留 1–2 次余力（RIR 1–2）',
    focus: '保持减脂节奏（冲刺88–90 kg目标），每次周二热身后先尝试无助力标准引体，巩固胸背力量与腰臀围成果。',
    cardioFocus: '周五双周进行1次1000米实战配速测验，稳保4分16秒并力争突破。',
    pullupGoal: '冲刺并锁定 ≥ 1 个全程标准无助力引体向上！',
  },
];

export const PULLUP_MILESTONES = [
  {
    step: 1,
    title: '阶段一：肩胛激活 + 助力引体稳控（第1–3周）',
    detail: '能够控制肩胛骨先下沉后屈肘拉起，助力配重下标准完成 3组×8–10次，单杠悬垂可坚持 25 秒以上。',
  },
  {
    step: 2,
    title: '阶段二：5秒慢速离心控制（第4–6周）',
    detail: '踩凳上杠下巴过杠后，能用 4–5 秒匀速缓慢下放到手臂伸直（每次做 3–4 个，做 3 组），不突然掉下来。',
  },
  {
    step: 3,
    title: '阶段三：低助力半程→全程（第7–9周）',
    detail: '助力引体机配重减至体重的 20%–25% 以内（约 18–22 kg 助力），且高位下拉达到自身体重的 65%–70% 以上。',
  },
  {
    step: 4,
    title: '阶段四：解锁第 1 个标准引体向上（第10–12周）',
    detail: '周二充分热身后第一组直接上单杠，双脚离地直臂悬垂起步，全程无借力摆动将下巴拉过横杠！',
  },
];

export const RUN_1000M_PACING = [
  {
    phase: '第1–4周（节奏适应）',
    session: '5分钟慢跑(9.0 km/h) + 2×400米快跑(12.5–13.2 km/h，配速4\'32"–4\'48"/km，间歇走休2分钟) + 3分钟放松（约15分钟）',
    goal: '建立1000米跑感，控制膝踝冲击',
  },
  {
    phase: '第5–8周（配速强化）',
    session: '4分钟慢跑 + 3×400米目标配速跑(13.8–14.3 km/h，对应4\'12"–4\'20"/km，走休2分钟) + 3分钟放松',
    goal: '适应 4分16秒 的呼吸与步频节奏',
  },
  {
    phase: '第9–12周（专项巩固）',
    session: '单周：2×600米配速跑(14.0–14.5 km/h)；双周：4分钟热身后直接测1次 1000米配速跑',
    goal: '稳保 4分16秒，体重下降后冲击 4分10秒 内',
  },
];

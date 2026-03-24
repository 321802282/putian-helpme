const titles = ['医生', '护士', '主任', '医师', '院长', '专家', '老师'];

const relatives = [
  '我的外公',
  '我的外婆',
  '我的父亲',
  '我的母亲',
  '我的哥哥',
  '我的姐姐',
  '我的弟弟',
  '我的妹妹',
  '我的表哥',
  '我的表姐',
  '我的堂哥',
  '我的堂姐',
  '我爱人',
  '我丈夫',
  '我妻子',
  '我本人',
  '我家里人',
  '我的大女儿',
  '我的小女儿',
  '我的大儿子',
  '我的小儿子'
];

const situations = [
  '最近身体不太舒服',
  '现在很需要帮助',
  '想尽快咨询治疗方案',
  '想进一步检查一下',
  '情况有点着急',
  '需要安排治疗',
  '需要紧急处理',
  '有些症状一直没有缓解',
  '想尽快和您沟通',
  '想了解下一步怎么处理'
];

const contactMethods = [
  '麻烦尽快联系我：{number}',
  '看到后请回电：{number}',
  '方便的话请直接联系我：{number}',
  '有时间请尽快拨打：{number}',
  '如果可以安排咨询，请联系：{number}',
  '辛苦您尽快回电：{number}'
];

const greetings = ['您好', '你好', '医生您好', '老师您好', '打扰了'];

function randomChoice(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function generateMessage(telNumber, telName = '') {
  const greeting = randomChoice(greetings);
  const title = randomChoice(titles);
  const relative = randomChoice(relatives);
  const situation = randomChoice(situations);
  const contactMethod = randomChoice(contactMethods).replace('{number}', telNumber);
  const namePart = telName ? `，姓名${telName}` : '';

  return `${greeting}${title}，${relative}${namePart}，${situation}，${contactMethod}。`;
}

module.exports = {
  generateMessage
};

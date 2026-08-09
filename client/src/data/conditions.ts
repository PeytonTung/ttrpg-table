import type { DnDCondition } from '../types/combat';

export interface ConditionDef {
  id: DnDCondition;
  name: string;
  description: string;
}

export const CONDITIONS: ConditionDef[] = [
  {
    id: 'blinded',
    name: '目盲',
    description:
      '不能视物。攻击检定具有劣势，对你发动的攻击检定具有优势。',
  },
  {
    id: 'charmed',
    name: '魅惑',
    description:
      '不能攻击魅惑者，魅惑者对你进行魅力检定时具有优势。',
  },
  {
    id: 'deafened',
    name: '耳聋',
    description:
      '不能听见声音。',
  },
  {
    id: 'frightened',
    name: '恐慌',
    description:
      '只要恐惧源在视线内，攻击检定和属性检定有劣势，且不能自愿靠近。',
  },
  {
    id: 'grappled',
    name: '擒抱',
    description:
      '速度变为0。擒抱者失能时该状态结束。',
  },
  {
    id: 'incapacitated',
    name: '失能',
    description:
      '不能采取动作或反应。',
  },
  {
    id: 'invisible',
    name: '隐形',
    description:
      '不能被看见。攻击检定具有优势，对你发动的攻击检定具有劣势。',
  },
  {
    id: 'paralyzed',
    name: '麻痹',
    description:
      '等同于失能，且不能移动或说话。力量和敏捷豁免自动失败。',
  },
  {
    id: 'petrified',
    name: '石化',
    description:
      '变为石头。等同于失能，且不能移动、说话或感知周围环境。',
  },
  {
    id: 'poisoned',
    name: '中毒',
    description:
      '攻击检定和属性检定具有劣势。',
  },
  {
    id: 'prone',
    name: '倒地',
    description:
      '只能爬行移动。攻击检定具有劣势。近战攻击对你具有优势，远程攻击具有劣势。',
  },
  {
    id: 'restrained',
    name: '束缚',
    description:
      '速度变为0。攻击检定具有劣势，对你发动的攻击检定具有优势。敏捷豁免具有劣势。',
  },
  {
    id: 'stunned',
    name: '震慑',
    description:
      '等同于失能，且不能移动，说话困难。力量和敏捷豁免自动失败。',
  },
  {
    id: 'unconscious',
    name: '昏迷',
    description:
      '等同于失能，且不能移动或说话，倒地。力量和敏捷豁免自动失败。',
  },
  {
    id: 'exhaustion',
    name: '力竭',
    description:
      '力竭有6个等级，每级效果叠加。1级：属性检定劣势。2级：速度减半。3级：攻击检定和豁免劣势。',
  },
];

/**
 * Завдання «Знайди пару»: картка зліва ↔ її пара справа.
 * Пари записані в правильній відповідності; праву колонку застосунок
 * перемішує завжди однаково (порядок у rightOrder), щоб усе було передбачувано.
 * @type {{id:string, icon:string, short:string, title:string,
 *   pairs:{id:string, left:{emoji:string,label:string}, right:{emoji:string,label:string}}[],
 *   rightOrder:string[]}[]}
 */
export const MATCH_SETS = [
  {
    id: 'devices', icon: '🖥️', short: 'Пристрої', title: 'Пристрій і що він робить',
    pairs: [
      { id: 'mouse',    left: { emoji: '🖱️', label: 'Мишка' },     right: { emoji: '👆', label: 'Натискати й вказувати' } },
      { id: 'keyboard', left: { emoji: '⌨️', label: 'Клавіатура' }, right: { emoji: '🔤', label: 'Друкувати літери' } },
      { id: 'printer',  left: { emoji: '🖨️', label: 'Принтер' },    right: { emoji: '📄', label: 'Друкувати на папері' } },
      { id: 'phones',   left: { emoji: '🎧', label: 'Навушники' },  right: { emoji: '🎵', label: 'Слухати звук' } },
      { id: 'camera',   left: { emoji: '📷', label: 'Камера' },     right: { emoji: '🖼️', label: 'Робити фото' } }
    ],
    rightOrder: ['printer', 'phones', 'mouse', 'camera', 'keyboard']
  },
  {
    id: 'homes', icon: '🏡', short: 'Хто де живе', title: 'Тварина і її дім',
    pairs: [
      { id: 'bee',      left: { emoji: '🐝', label: 'Бджола' }, right: { emoji: '🍯', label: 'Вулик' } },
      { id: 'bird',     left: { emoji: '🐦', label: 'Пташка' }, right: { emoji: '🪺', label: 'Гніздо' } },
      { id: 'fish',     left: { emoji: '🐟', label: 'Рибка' },  right: { emoji: '🌊', label: 'Річка' } },
      { id: 'dog',      left: { emoji: '🐕', label: 'Собака' }, right: { emoji: '🛖', label: 'Будка' } },
      { id: 'squirrel', left: { emoji: '🐿️', label: 'Білка' },  right: { emoji: '🌳', label: 'Дупло на дереві' } }
    ],
    rightOrder: ['dog', 'squirrel', 'bee', 'fish', 'bird']
  },
  {
    id: 'opposites', icon: '↔️', short: 'Протилежності', title: 'Знайди протилежне',
    pairs: [
      { id: 'day',  left: { emoji: '☀️', label: 'День' },     right: { emoji: '🌙', label: 'Ніч' } },
      { id: 'hot',  left: { emoji: '🔥', label: 'Гаряче' },   right: { emoji: '🧊', label: 'Холодне' } },
      { id: 'big',  left: { emoji: '🐘', label: 'Великий' },  right: { emoji: '🐭', label: 'Маленький' } },
      { id: 'up',   left: { emoji: '⬆️', label: 'Вгору' },    right: { emoji: '⬇️', label: 'Вниз' } },
      { id: 'on',   left: { emoji: '💡', label: 'Увімкнено' }, right: { emoji: '🌑', label: 'Вимкнено' } }
    ],
    rightOrder: ['big', 'on', 'up', 'day', 'hot']
  }
];

// A shared scale for floating damage, prices and stat previews.
const exact = new Intl.NumberFormat('ru-RU',{maximumFractionDigits:1});
const compact = new Intl.NumberFormat('ru-RU',{notation:'compact',maximumFractionDigits:1});
export function shortAmount(value) {
  if(value<10000)return exact.format(value);
  return compact.format(value).replace(/\s*тыс\./,'К').replace(/\s*млн/,'М').replace(/\s*млрд/,'Б');
}

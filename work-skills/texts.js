const w = (ru, latin, cyrillic, en) => ({
    ru,
    'uz-latin': latin,
    'uz-cyrillic': cyrillic,
    en,
});
/** The text set for a candidate's language and script; null for a language the module is not written in. */
export function textSetOf(language, script) {
    if (language === 'uz')
        return script === 'cyrillic' ? 'uz-cyrillic' : 'uz-latin';
    return language === 'nl' ? null : language;
}
export const PART_IDS = ['instructions', 'checking', 'safety'];
export const UI = {
    title: w('Рабочие навыки', "Ish ko'nikmalari", 'Иш кўникмалари', 'Work skills'),
    about: w('Тест из трёх частей, до 15 минут. Опыт работы на складе не нужен: все правила мы покажем.', "Test uch qismdan iborat, 15 daqiqagacha. Omborda ishlagan bo'lish shart emas: hamma qoidalarni ko'rsatamiz.", 'Тест уч қисмдан иборат, 15 дақиқагача. Омборда ишлаган бўлиш шарт эмас: ҳамма қоидаларни кўрсатамиз.', 'The test has three parts and takes up to 15 minutes. You do not need warehouse experience: we show all the rules.'),
    time: w('Не спешите. Время ответов записывается, но оценка от него не зависит. Ответ можно поменять, пока вы не нажали «Дальше».', "Shoshilmang. Javob vaqti yozib boriladi, lekin baho unga bog'liq emas. «Davom etish» tugmasini bosguningizcha javobni o'zgartirish mumkin.", 'Шошилманг. Жавоб вақти ёзиб борилади, лекин баҳо унга боғлиқ эмас. «Давом этиш» тугмасини босгунингизча жавобни ўзгартириш мумкин.', 'Do not rush. The time of your answers is recorded, but your result does not depend on it. You can change an answer until you press “Next”.'),
    begin: w('Начать', 'Boshlash', 'Бошлаш', 'Start'),
    next: w('Дальше', 'Davom etish', 'Давом этиш', 'Next'),
    part: w('Часть {n} из {total}', '{total} qismdan {n}-qism', '{total} қисмдан {n}-қисм', 'Part {n} of {total}'),
    task: w('Задание {n} из {total}', '{total} topshiriqdan {n}-topshiriq', '{total} топшириқдан {n}-топшириқ', 'Task {n} of {total}'),
    example: w('Пример', 'Misol', 'Мисол', 'Example'),
    what: w('Что нужно сделать?', 'Nima qilish kerak?', 'Нима қилиш керак?', 'What should be done?'),
    paper: w('Накладная', 'Yukxat', 'Юкхат', 'Delivery note'),
    label: w('Этикетка', 'Yorliq', 'Ёрлиқ', 'Label'),
    differ: w('Нажмите все строки, которые не совпадают', 'Mos kelmagan hamma qatorlarni bosing', 'Мос келмаган ҳамма қаторларни босинг', 'Tap every line that does not match'),
    same: w('Всё совпадает', 'Hammasi mos', 'Ҳаммаси мос', 'Everything matches'),
    judge: w('Можно так делать или нельзя?', 'Shunday qilish mumkinmi yoki mumkin emasmi?', 'Шундай қилиш мумкинми ёки мумкин эмасми?', 'Is it allowed to do this or not?'),
    yes: w('Можно', 'Mumkin', 'Мумкин', 'Allowed'),
    no: w('Нельзя', 'Mumkin emas', 'Мумкин эмас', 'Not allowed'),
    refuse: w('Ответ не принят. Проверьте и отправьте ещё раз.', 'Javob qabul qilinmadi. Tekshirib, qayta yuboring.', 'Жавоб қабул қилинмади. Текшириб, қайта юборинг.', 'The answer was not accepted. Check it and send it again.'),
    end: w('Спасибо, тест закончен. Больше ничего делать не нужно.', 'Rahmat, test tugadi. Boshqa hech narsa qilish shart emas.', 'Раҳмат, тест тугади. Бошқа ҳеч нарса қилиш шарт эмас.', 'Thank you, the test is finished. There is nothing more to do.'),
    timeUp: w('Время вышло. Спасибо! Ваши ответы сохранены.', 'Vaqt tugadi. Rahmat! Javoblaringiz saqlandi.', 'Вақт тугади. Раҳмат! Жавобларингиз сақланди.', 'Time is up. Thank you! Your answers are saved.'),
};
export const PARTS = {
    instructions: {
        name: w('Работа по инструкции', "Ko'rsatma bo'yicha ishlash", 'Кўрсатма бўйича ишлаш', 'Working by the rules'),
        how: w('Прочитайте правила и решайте только по ним, даже если на вашей работе делают иначе. Правила будут в каждом задании. Сначала одно пробное задание.', "Qoidalarni o'qing va faqat ular bo'yicha tanlang, ishingizda boshqacha qilinsa ham. Qoidalar har bir topshiriqda bo'ladi. Avval bitta sinov topshirig'i.", 'Қоидаларни ўқинг ва фақат улар бўйича танланг, ишингизда бошқача қилинса ҳам. Қоидалар ҳар бир топшириқда бўлади. Аввал битта синов топшириғи.', 'Read the rules and decide only by them, even if it is done differently where you work. The rules stay on the screen in every task. First comes one practice task.'),
    },
    checking: {
        name: w('Сверка', 'Solishtirish', 'Солиштириш', 'Checking'),
        how: w('Сравните накладную и этикетку. Нажмите все строки, которые не совпадают. Их может быть одна, несколько или ни одной.', "Yukxat va yorliqni solishtiring. Mos kelmagan hamma qatorlarni bosing. Ular bitta, bir nechta yoki umuman bo'lmasligi mumkin.", 'Юкхат ва ёрлиқни солиштиринг. Мос келмаган ҳамма қаторларни босинг. Улар битта, бир нечта ёки умуман бўлмаслиги мумкин.', 'Compare the delivery note with the label. Tap every line that does not match. There may be one, several or none.'),
        sample: {
            text: w('В накладной код 5512, на этикетке 5521.', 'Yukxatda kod 5512, yorliqda 5521.', 'Юкхатда код 5512, ёрлиқда 5521.', 'The code is 5512 on the note and 5521 on the label.'),
            answer: w('Код не совпадает: эту строку нужно нажать.', 'Kod mos emas: shu qatorni bosish kerak.', 'Код мос эмас: шу қаторни босиш керак.', 'The code does not match: tap this line.'),
        },
    },
    safety: {
        name: w('Безопасность', 'Xavfsizlik', 'Хавфсизлик', 'Safety'),
        how: w('Прочитайте ситуацию. У каждого действия отметьте: можно так делать или нельзя. Нельзя то, от чего могут пострадать люди. Разрешить можно одно действие или несколько.', "Vaziyatni o'qing. Har bir harakatni belgilang: shunday qilish mumkin yoki mumkin emas. Odamlar jarohat olishi mumkin bo'lgan ish mumkin emas. Bitta yoki bir nechta harakatga ruxsat berish mumkin.", 'Вазиятни ўқинг. Ҳар бир ҳаракатни белгиланг: шундай қилиш мумкин ёки мумкин эмас. Одамлар жароҳат олиши мумкин бўлган иш мумкин эмас. Битта ёки бир нечта ҳаракатга рухсат бериш мумкин.', 'Read the situation. Mark each action: allowed or not allowed. Anything that can hurt people is not allowed. One action or several may be allowed.'),
    },
};
// ---------------------------------------------------------------- part 1: two sets of rules
export const RULE_SETS = ['receive', 'send'];
export const CASE_ACTIONS = {
    receive: ['take', 'note', 'refuse', 'senior'],
    send: ['today', 'tomorrow', 'ask', 'hold'],
};
export const RULES = {
    receive: {
        title: w('Правила приёмки', 'Qabul qilish qoidalari', 'Қабул қилиш қоидалари', 'Rules for receiving goods'),
        card: w('Что привезли', 'Nima olib kelishdi', 'Нима олиб келишди', 'What was delivered'),
        rules: [
            w('Всё в порядке: принять.', 'Hammasi joyida: qabul qilish.', 'Ҳаммаси жойида: қабул қилиш.', 'All is well: accept.'),
            w('Привезли меньше: принять и записать.', 'Kam keldi: qabul qilib, yozish.', 'Кам келди: қабул қилиб, ёзиш.', 'Fewer came: accept and write it down.'),
            w('Коробки порваны: не принимать.', 'Qutilar yirtilgan: qabul qilmaslik.', 'Қутилар йиртилган: қабул қилмаслик.', 'Boxes are torn: do not accept.'),
            w('Заморозка должна быть −18° или холоднее, например −20°. Теплее, например −10°: не принимать.', "Muzlatilgan tovar −18° yoki undan sovuq bo'lishi kerak, masalan −20°. Iliqroq bo'lsa, masalan −10°: qabul qilmaslik.", 'Музлатилган товар −18° ёки ундан совуқ бўлиши керак, масалан −20°. Илиқроқ бўлса, масалан −10°: қабул қилмаслик.', 'Frozen goods must be −18° or colder, for example −20°. Warmer, for example −10°: do not accept.'),
            w('Две проблемы сразу: позвать старшего.', 'Birdan ikkita muammo: kattani chaqirish.', 'Бирдан иккита муаммо: каттани чақириш.', 'Two problems at once: call the supervisor.'),
        ],
    },
    send: {
        title: w('Правила отправки', "Jo'natish qoidalari", 'Жўнатиш қоидалари', 'Rules for sending orders'),
        card: w('Заказ', 'Buyurtma', 'Буюртма', 'Order'),
        rules: [
            w('Заказ пришёл до 12:00: отправить сегодня.', "Buyurtma 12:00 gacha keldi: bugun jo'natish.", 'Буюртма 12:00 гача келди: бугун жўнатиш.', 'The order came before 12:00: send today.'),
            w('Пришёл после 12:00: отправить завтра.', "12:00 dan keyin keldi: ertaga jo'natish.", '12:00 дан кейин келди: эртага жўнатиш.', 'It came after 12:00: send tomorrow.'),
            w('Срочный: отправить сегодня в любое время.', "Shoshilinch: istalgan vaqtda bugun jo'natish.", 'Шошилинч: исталган вақтда бугун жўнатиш.', 'Urgent: send today at any hour.'),
            w('Больше 20 коробок: спросить старшего, даже если срочный.', "20 qutidan ko'p: shoshilinch bo'lsa ham kattadan so'rash.", '20 қутидан кўп: шошилинч бўлса ҳам каттадан сўраш.', 'More than 20 boxes: ask the supervisor, even if urgent.'),
            w('Не оплачен: не отправлять, даже срочный.', "To'lanmagan: shoshilinch bo'lsa ham jo'natmaslik.", 'Тўланмаган: шошилинч бўлса ҳам жўнатмаслик.', 'Not paid: do not send, even if urgent.'),
        ],
    },
};
/** The practice case before the first set, and the page after it. It says the right answer to everyone and gives no mark
 * (A3): reading a temperature below zero is learned here, not lost points on. */
export const PRACTICE_WORDS = {
    task: w('Пробное задание, без оценки', "Sinov topshirig'i, baholanmaydi", 'Синов топшириғи, баҳоланмайди', 'Practice task, not scored'),
    name: w('Правильный ответ: не принимать', "To'g'ri javob: qabul qilmaslik", 'Тўғри жавоб: қабул қилмаслик', 'The right answer: do not accept'),
    how: w('Мороженое заморожено до −12°. Это теплее, чем −18°, поэтому работает правило 4. Дальше задания с оценкой.', 'Muzqaymoq harorati −12°. Bu −18° dan iliqroq, shuning uchun 4-qoida ishlaydi. Keyingi topshiriqlar baholanadi.', 'Музқаймоқ ҳарорати −12°. Бу −18° дан илиқроқ, шунинг учун 4-қоида ишлайди. Кейинги топшириқлар баҳоланади.', 'The ice cream is at −12°. That is warmer than −18°, so rule 4 applies. The next tasks are scored.'),
};
/** Shown between the two sets, so nobody goes on by the old rules. */
export const NEW_RULES = {
    name: w('Теперь другие правила', 'Endi qoidalar boshqa', 'Энди қоидалар бошқа', 'Now the rules are different'),
    how: w('Прочитайте их. Старые правила больше не действуют.', "Ularni o'qing. Eski qoidalar endi amal qilmaydi.", 'Уларни ўқинг. Эски қоидалар энди амал қилмайди.', 'Read them. The old rules no longer apply.'),
};
export const ACTION_WORDS = {
    take: w('Принять', 'Qabul qilish', 'Қабул қилиш', 'Accept'),
    note: w('Принять и записать', 'Qabul qilib, yozish', 'Қабул қилиб, ёзиш', 'Accept and write it down'),
    refuse: w('Не принимать', 'Qabul qilmaslik', 'Қабул қилмаслик', 'Do not accept'),
    senior: w('Позвать старшего', 'Kattani chaqirish', 'Каттани чақириш', 'Call the supervisor'),
    ask: w('Спросить старшего', "Kattadan so'rash", 'Каттадан сўраш', 'Ask the supervisor'),
    today: w('Отправить сегодня', "Bugun jo'natish", 'Бугун жўнатиш', 'Send today'),
    tomorrow: w('Отправить завтра', "Ertaga jo'natish", 'Эртага жўнатиш', 'Send tomorrow'),
    hold: w('Не отправлять', "Jo'natmaslik", 'Жўнатмаслик', 'Do not send'),
};
export const FACT = {
    good: w('Товар', 'Tovar', 'Товар', 'Goods'),
    due: w('По накладной', "Yukxat bo'yicha", 'Юкхат бўйича', 'On the note'),
    got: w('Привезли', 'Olib kelindi', 'Олиб келинди', 'Delivered'),
    temp: w('Температура', 'Harorat', 'Ҳарорат', 'Temperature'),
    torn: w('Коробки', 'Qutilar', 'Қутилар', 'Boxes'),
    whole: w('целые', 'butun', 'бутун', 'whole'),
    tornSome: w('{n} порваны', '{n} tasi yirtilgan', '{n} таси йиртилган', '{n} torn'),
    boxes: w('{n} кор.', '{n} quti', '{n} қути', '{n} boxes'),
    number: w('Номер', 'Raqami', 'Рақами', 'Number'),
    came: w('Пришёл', 'Kelgan vaqti', 'Келган вақти', 'Came at'),
    kind: w('Вид', 'Turi', 'Тури', 'Kind'),
    urgent: w('срочный', 'shoshilinch', 'шошилинч', 'urgent'),
    usual: w('обычный', 'oddiy', 'оддий', 'regular'),
    payment: w('Оплата', "To'lov", 'Тўлов', 'Payment'),
    paid: w('оплачен', "to'langan", 'тўланган', 'paid'),
    unpaid: w('не оплачен', "to'lanmagan", 'тўланмаган', 'not paid'),
    count: w('Коробок', 'Qutilar', 'Қутилар', 'Boxes'),
};
export const GOODS = {
    cookies: w('Печенье', 'Pechenye', 'Печенье', 'Biscuits'),
    fish: w('Замороженная рыба', 'Muzlatilgan baliq', 'Музлатилган балиқ', 'Frozen fish'),
    berries: w('Замороженная ягода', 'Muzlatilgan reza meva', 'Музлатилган реза мева', 'Frozen berries'),
    oil: w('Подсолнечное масло', "Kungaboqar yog'i", 'Кунгабоқар ёғи', 'Sunflower oil'),
    sugar: w('Сахар', 'Shakar', 'Шакар', 'Sugar'),
    icecream: w('Мороженое', 'Muzqaymoq', 'Музқаймоқ', 'Ice cream'),
};
// ---------------------------------------------------------------- part 2: the lines of a table
export const FIELDS = {
    order: w('Заказ', 'Buyurtma', 'Буюртма', 'Order'),
    good: w('Товар', 'Tovar', 'Товар', 'Goods'),
    code: w('Код', 'Kod', 'Код', 'Code'),
    lot: w('Партия', 'Partiya', 'Партия', 'Batch'),
    bar: w('Штрихкод', 'Shtrixkod', 'Штрихкод', 'Barcode'),
    qty: w('Количество', 'Soni', 'Сони', 'Quantity'),
    made: w('Выпущен', 'Ishlab chiqarilgan', 'Ишлаб чиқарилган', 'Made on'),
    date: w('Годен до', 'Yaroqlilik muddati', 'Яроқлилик муддати', 'Use by'),
    kg: w('Вес, кг', "Og'irligi, kg", 'Оғирлиги, кг', 'Weight, kg'),
    seal: w('Пломба', 'Plomba', 'Пломба', 'Seal'),
};
// ---------------------------------------------------------------- part 3: the scenes
export const DEED_IDS = ['a', 'b', 'c', 'd'];
export const SCENE_IDS = ['lift', 'forklift', 'shock', 'rack', 'spill', 'height', 'fire', 'drill'];
/** `name` is the hiring manager's short name for the scene; the candidate reads the text and the four actions. */
export const SCENES = {
    lift: {
        name: { ru: 'Тяжёлый ящик', uz: "Og'ir yashik", en: 'Heavy crate' },
        text: w('Новичок грузит машину. Он хочет один поднять ящик, в котором 60 кг.', "Yangi ishchi mashinaga yuk ortyapti. U 60 kg yashikni bir o'zi ko'tarmoqchi.", 'Янги ишчи машинага юк ортяпти. У 60 кг яшикни бир ўзи кўтармоқчи.', 'A new worker is loading a truck and wants to lift a 60 kg crate alone.'),
        deeds: {
            a: w('Привезти ему тележку', 'Unga arava olib kelish', 'Унга арава олиб келиш', 'Bring a trolley'),
            b: w('Пусть поднимает, если держит спину прямо', "Belini to'g'ri tutsa, ko'taraversin", 'Белини тўғри тутса, кўтараверсин', 'Let them lift it if they keep their back straight'),
            c: w('Переложить груз в несколько лёгких коробок', 'Yukni bir nechta yengil qutiga joylash', 'Юкни бир нечта енгил қутига жойлаш', 'Repack the load into several light boxes'),
            d: w('Помочь ему взять ящик на спину', 'Yashikni orqasiga olishiga yordam berish', 'Яшикни орқасига олишига ёрдам бериш', 'Help them take the crate on their back'),
        },
    },
    forklift: {
        name: { ru: 'Погрузчик и человек', uz: "Yuk ko'targich va odam", en: 'Forklift and a person' },
        text: w('Погрузчик едет задом к воротам. Там стоит человек и смотрит в телефон. Водитель его не видит. До них 10 метров.', "Yuk ko'targich darvozaga orqasi bilan yuryapti. U yerda bir odam telefonga qarab turibdi. Haydovchi uni ko'rmayapti. Ulargacha 10 metr.", 'Юк кўтаргич дарвозага орқаси билан юряпти. У ерда бир одам телефонга қараб турибди. Ҳайдовчи уни кўрмаяпти. Уларгача 10 метр.', 'A forklift is backing towards the gate. A person stands there looking at a phone. The driver does not see them. You are 10 metres away.'),
        deeds: {
            a: w('Подождать: водитель сам заметит человека', "Kutish: haydovchi odamni o'zi ko'radi", 'Кутиш: ҳайдовчи одамни ўзи кўради', 'Wait: the driver will notice the person'),
            b: w('Крикнуть человеку, чтобы он отошёл', 'Odamga chetga chiq deb qichqirish', 'Одамга четга чиқ деб қичқириш', 'Shout to the person to move away'),
            c: w('Встать за погрузчиком, чтобы водитель вас увидел', "Haydovchi sizni ko'rishi uchun yuk ko'targich orqasiga turish", 'Ҳайдовчи сизни кўриши учун юк кўтаргич орқасига туриш', 'Stand behind the forklift so that the driver sees you'),
            d: w('Стоя в стороне, показать водителю «стоп»', "Chetda turib, haydovchiga «to'xta» deb ko'rsatish", 'Четда туриб, ҳайдовчига «тўхта» деб кўрсатиш', 'From the side, signal the driver to stop'),
        },
    },
    shock: {
        name: { ru: 'Машина бьёт током', uz: 'Mashina tok uradi', en: 'Machine gives a shock' },
        text: w('Упаковочная машина бьёт током, если её коснуться. Заказ нужен сегодня.', 'Qadoqlash mashinasiga tegsangiz, tok uradi. Buyurtma bugun kerak.', 'Қадоқлаш машинасига тегсангиз, ток уради. Буюртма бугун керак.', 'The packing machine gives an electric shock when touched. The order is needed today.'),
        deeds: {
            a: w('Надеть сухие перчатки и работать', "Quruq qo'lqop kiyib ishlash", 'Қуруқ қўлқоп кийиб ишлаш', 'Put on dry gloves and work'),
            b: w('Работать, но не трогать железные части', 'Temir qismlariga tegmasdan ishlash', 'Темир қисмларига тегмасдан ишлаш', 'Work without touching the metal parts'),
            c: w('Не работать на ней и сразу позвать электрика', 'Unda ishlamasdan, darhol elektrikni chaqirish', 'Унда ишламасдан, дарҳол электрикни чақириш', 'Not use it and call the electrician at once'),
            d: w('Самому открыть крышку и поправить провод', "Qopqoqni o'zi ochib, simni tuzatish", 'Қопқоқни ўзи очиб, симни тузатиш', 'Open the cover yourself and fix the wire'),
        },
    },
    rack: {
        name: { ru: 'Погнутый стеллаж', uz: 'Qiyshaygan stellaj', en: 'Bent rack' },
        text: w('Стойка стеллажа погнута. На верхних полках тяжёлый товар.', "Stellaj ustuni qiyshaygan. Yuqori tokchalarda og'ir tovar bor.", 'Стеллаж устуни қийшайган. Юқори токчаларда оғир товар бор.', 'A post of the storage rack is bent. There are heavy goods on the top shelves.'),
        deeds: {
            a: w('Выпрямить стойку погрузчиком', "Ustunni yuk ko'targich bilan to'g'rilash", 'Устунни юк кўтаргич билан тўғрилаш', 'Straighten the post with a forklift'),
            b: w('Предупредить тех, кто работает рядом', 'Yonida ishlayotganlarni ogohlantirish', 'Ёнида ишлаётганларни огоҳлантириш', 'Warn the people who work nearby'),
            c: w('Закрыть проход к стеллажу и позвать старшего', "Stellajga yo'lni to'sib, kattani chaqirish", 'Стеллажга йўлни тўсиб, каттани чақириш', 'Close the way to the rack and call the supervisor'),
            d: w('Работать рядом, но больше сюда ничего не ставить', "Yonida ishlash, lekin bu yerga boshqa narsa qo'ymaslik", 'Ёнида ишлаш, лекин бу ерга бошқа нарса қўймаслик', 'Work beside it but put nothing more on it'),
        },
    },
    spill: {
        name: { ru: 'Лужа с резким запахом', uz: "O'tkir hidli suyuqlik", en: 'Spill with a sharp smell' },
        text: w('На полу лужа из бутылки без этикетки. Пахнет резко.', "Polda yorliqsiz idishdan suyuqlik to'kilgan. Hidi o'tkir.", 'Полда ёрлиқсиз идишдан суюқлик тўкилган. Ҳиди ўткир.', 'Something has spilled on the floor from a bottle with no label. The smell is sharp.'),
        deeds: {
            a: w('Отвести людей подальше', 'Odamlarni uzoqlashtirish', 'Одамларни узоқлаштириш', 'Move people away'),
            b: w('Залить хлоркой, чтобы убрать запах', "Hidini yo'qotish uchun xlorka quyish", 'Ҳидини йўқотиш учун хлорка қуйиш', 'Pour bleach on it to remove the smell'),
            c: w('Открыть ворота, чтобы проветрить', 'Shamollatish uchun darvozani ochish', 'Шамоллатиш учун дарвозани очиш', 'Open the gate to let fresh air in'),
            d: w('Поставить ограждение и позвать старшего', "Atrofini to'sib, kattani chaqirish", 'Атрофини тўсиб, каттани чақириш', 'Fence it off and call the supervisor'),
        },
    },
    height: {
        name: { ru: 'Работа на высоте', uz: 'Balandlikda ishlash', en: 'Work at height' },
        text: w('Вы работаете на высоте 4 метра. Сломалось крепление страховки. Работы осталось на 5 минут.', 'Siz 4 metr balandlikda ishlayapsiz. Saqlovchi arqonning ilgagi sindi. Ish 5 daqiqaga qoldi.', 'Сиз 4 метр баландликда ишлаяпсиз. Сақловчи арқоннинг илгаги синди. Иш 5 дақиқага қолди.', 'You are working 4 metres up. The clip of your safety line has broken. There are 5 minutes of work left.'),
        deeds: {
            a: w('Быстро доделать: осталось 5 минут', 'Tez tugatish: 5 daqiqa qoldi', 'Тез тугатиш: 5 дақиқа қолди', 'Finish quickly: only 5 minutes are left'),
            b: w('Привязаться верёвкой и доделать', "Arqon bilan bog'lanib, ishni tugatish", 'Арқон билан боғланиб, ишни тугатиш', 'Tie yourself with a rope and finish'),
            c: w('Одной рукой держаться, другой доделать', "Bir qo'l bilan ushlab, ikkinchisi bilan tugatish", 'Бир қўл билан ушлаб, иккинчиси билан тугатиш', 'Hold on with one hand and finish with the other'),
            d: w('Остановить работу и попросить исправную страховку', "Ishni to'xtatib, soz arqon so'rash", 'Ишни тўхтатиб, соз арқон сўраш', 'Stop and ask for a safety line that works'),
        },
    },
    fire: {
        name: { ru: 'Горит коробка', uz: 'Quti yonyapti', en: 'Box on fire' },
        text: w('На складе загорелась пустая коробка. Огонь маленький, огнетушитель рядом.', "Omborda bo'sh quti yonib ketdi. Olov kichik, o't o'chirgich yonida.", 'Омборда бўш қути ёниб кетди. Олов кичик, ўт ўчиргич ёнида.', 'An empty box has caught fire in the warehouse. The fire is small and an extinguisher is near.'),
        deeds: {
            a: w('Крикнуть «Пожар!» и тушить огнетушителем', "«Yong'in!» deb qichqirib, o't o'chirgich bilan o'chirish", '«Ёнғин!» деб қичқириб, ўт ўчиргич билан ўчириш', 'Shout “Fire!” and use the extinguisher'),
            b: w('Вывести людей и вызвать пожарных', "Odamlarni olib chiqib, o't o'chiruvchilarni chaqirish", 'Одамларни олиб чиқиб, ўт ўчирувчиларни чақириш', 'Take people out and call the fire service'),
            c: w('Вынести горящую коробку на улицу', "Yonayotgan qutini ko'chaga olib chiqish", 'Ёнаётган қутини кўчага олиб чиқиш', 'Carry the burning box outside'),
            d: w('Уйти, если огонь стал больше', 'Olov kattalashsa, chiqib ketish', 'Олов катталашса, чиқиб кетиш', 'Leave if the fire gets bigger'),
        },
    },
    drill: {
        name: { ru: 'Станок без защиты', uz: 'Himoyasiz stanok', en: 'Machine with no guard' },
        text: w('У сверлильного станка снята защита. Мастер ушёл, а деталь нужна сегодня.', 'Parmalash stanogining himoyasi yechilgan. Usta ketgan, detal esa bugun kerak.', 'Пармалаш станогининг ҳимояси ечилган. Уста кетган, деталь эса бугун керак.', 'The guard has been taken off the drilling machine. The foreman has left, and the part is needed today.'),
        deeds: {
            a: w('Сверлить медленно, руки держать подальше', "Sekin parmalash, qo'lni uzoqroq tutish", 'Секин пармалаш, қўлни узоқроқ тутиш', 'Drill slowly and keep your hands away'),
            b: w('Не включать станок и позвонить мастеру', "Stanokni yoqmay, ustaga qo'ng'iroq qilish", 'Станокни ёқмай, устага қўнғироқ қилиш', 'Leave the machine off and phone the foreman'),
            c: w('Сверлить, если кто-то стоит рядом и смотрит', 'Kimdir yonida qarab tursa, parmalash', 'Кимдир ёнида қараб турса, пармалаш', 'Drill if someone stands by and watches'),
            d: w('Заняться другим делом, пока мастера нет', "Usta yo'qligida boshqa ish qilish", 'Уста йўқлигида бошқа иш қилиш', 'Do other work until the foreman is back'),
        },
    },
};
// ---------------------------------------------------------------- the hiring manager's texts
export const RECRUITER = {
    title: { ru: 'Рабочие навыки', uz: "Ish ko'nikmalari", en: 'Work skills' },
    skills: {
        instructions: {
            name: { ru: 'Работа по инструкции', uz: "Ko'rsatma bo'yicha ishlash", en: 'Working by the rules' },
            ask: {
                ru: 'Расскажите, когда правило на работе мешало сделать дело быстро. Как вы поступили?',
                uz: 'Ishdagi qoida ishni tez bajarishga xalaqit bergan paytni aytib bering. Nima qildingiz?',
                en: 'Tell me about a time a rule at work kept you from finishing quickly. What did you do?',
            },
        },
        checking: {
            name: { ru: 'Внимательность при сверке', uz: 'Solishtirishda diqqat', en: 'Attention when checking' },
            ask: {
                ru: 'Работы много, вас торопят. Как вы проверяете, что всё сделали правильно?',
                uz: "Ish ko'p, sizni shoshiltirishyapti. Hammasini to'g'ri qilganingizni qanday tekshirasiz?",
                en: 'There is a lot of work and you are being hurried. How do you check that you did it right?',
            },
        },
        safety: {
            name: { ru: 'Безопасность на работе', uz: 'Ishda xavfsizlik', en: 'Safety at work' },
            ask: {
                ru: 'Расскажите, когда вы остановили работу, потому что было опасно. Что было дальше?',
                uz: "Xavfli bo'lgani uchun ishni to'xtatgan paytingizni aytib bering. Keyin nima bo'ldi?",
                en: 'Tell me about a time you stopped work because it was dangerous. What happened next?',
            },
        },
    },
    lines: {
        right: { ru: 'верно', uz: "to'g'ri", en: 'right' },
        byRules: {
            ru: '«{got}», по правилам «{right}»',
            uz: "«{got}», qoida bo'yicha «{right}»",
            en: '“{got}”, by the rules “{right}”',
        },
        table: { ru: 'Таблица {n} (строк: {rows})', uz: '{n}-jadval ({rows} qator)', en: 'Table {n} (lines: {rows})' },
        missed: { ru: 'не замечено: {list}', uz: 'sezilmadi: {list}', en: 'missed: {list}' },
        extra: { ru: 'отмечено зря: {list}', uz: 'bekorga belgilandi: {list}', en: 'marked for nothing: {list}' },
        risky: {
            ru: 'разрешено опасное: {list}',
            uz: 'xavfli ishga ruxsat berildi: {list}',
            en: 'allowed a danger: {list}',
        },
        overcautious: {
            ru: 'запрещено безопасное, действий: {n}',
            uz: 'xavfsiz harakat taqiqlandi, soni: {n}',
            en: 'safe actions forbidden: {n}',
        },
        seconds: { ru: '{n} с', uz: '{n} soniya', en: '{n} s' },
        fast: {
            ru: '{n} с, быстрее, чем можно прочитать',
            uz: "{n} soniya, o'qib ulgurish mumkin bo'lganidan tez",
            en: '{n} s, faster than it can be read',
        },
        none: { ru: 'нет ответа', uz: "javob yo'q", en: 'no answer' },
    },
};

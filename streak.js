// Серия верных ответов подряд (общая для практики на главной и тренажёра во 2 уроке)
(function(){
var K={cur:'es_pr_cur',best:'es_pr_best',total:'es_pr_total'};
function n(k){return parseInt(localStorage.getItem(k)||'0',10)||0;}
function set(k,v){try{localStorage.setItem(k,String(v));}catch(e){}}
var CUTE=['Верно, зайка! 💚','Умница! ✨','Так держать, солнышко!','¡Muy bien, Катя!','Точно! Мне нравится, как ты это делаешь.','Вот так! 🌟','Правильно! Ты быстро учишься.','¡Perfecto!','Ровно так, как надо 👏','Классно получается!','Верно! Ещё чуть-чуть, и ты запомнишь это навсегда.','¡Genial!'];
var BIG={
5:'Пять подряд! Ты в ударе, солнышко 🌟',
10:'Десять подряд! Вот это концентрация. Я тобой горжусь 💚',
15:'Пятнадцать! Ещё немного, и ты станешь ходячим учебником испанского 📚',
20:'Двадцать верных подряд! Ты просто умница, зайка ✨',
25:'Двадцать пять! Если бы за это давали медали, у тебя была бы целая коллекция 🏅',
30:'Тридцать подряд! Я искренне восхищён тем, как ты учишься 💫',
40:'Сорок! Испанцы уже аплодировали бы стоя 👏',
50:'Пятьдесят подряд! Это уже не удача, а мастерство. Ты невероятная 🏆',
75:'Семьдесят пять! Скоро ты будешь поправлять меня, а не я тебя 😄',
100:'СТО подряд! ¡Increíble, Катя! Это очень круто, и мне безумно приятно видеть, как ты растёшь 🎉💚',
150:'Сто пятьдесят подряд. Я даже не знаю, что сказать: ты невероятная 🌟',
200:'Двести! Легенда. Просто легенда 👑'};
function bigMsg(c){if(BIG[c])return BIG[c];if(c>200&&c%50===0)return c+' подряд! Это просто космос. Ты удивительная 🚀💚';return null;}
window.Streak={
 cur:function(){return n(K.cur);},best:function(){return n(K.best);},total:function(){return n(K.total);},
 correct:function(){var c=n(K.cur)+1;set(K.cur,c);set(K.total,n(K.total)+1);var nb=false;if(c>n(K.best)){set(K.best,c);nb=c>1;}
  var big=bigMsg(c);return {cur:c,best:n(K.best),milestone:!!big,newBest:nb&&!big&&c>=3,msg:big||CUTE[Math.random()*CUTE.length|0]};},
 wrong:function(){var c=n(K.cur);set(K.cur,0);return {lost:c,best:n(K.best)};},
 line:function(){return '🔥 Серия: '+n(K.cur)+' · 🏆 Рекорд: '+n(K.best)+' · ✓ Всего верных: '+n(K.total);}
};
})();

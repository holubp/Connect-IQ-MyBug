// Execute the JavaScript-compatible subset of MyBug's Monkey C on a host.
// This is a behavioural smoke test, not a compiler or a Garmin VM. In particular,
// JS numbers, array bounds, memory limits and background scheduling differ.
const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');

function functions(file) {
  return fs.readFileSync(__dirname + '/../source/MyBug' + file + '.mc', 'utf8')
    .replace(/^using .*;|^\(:background\)/gm, '')
    .replace(/^class [^\n]+\{([\s\S]*?)^}/gm, '$1')
    .replace(/catch\((\w+) instanceof ([\w.]+)\)\s*\{/g, 'catch($1){ if(!($1 instanceof $2)) throw $1;')
    .replace(/\bstatic function /g, 'function ')
    .replace(/ as (?:[\w.]+)(?: or [\w.]+)*/g, '')
    .replace(/\bnew\s*\[([^\]]+)\]/g, 'new Array($1).fill(null)')
    .replace(/([\w.()]+) has :(\w+)/g, '$1.$2 !== undefined')
    .replace(/([\[, (]):(\w+)/g, '$1"$2"').replace(/"\s*=>/g, '":')
    .replace(/\.length\(\)|\.size\(\)/g, '.length')
    // Model integer division only for the chart scale, whose divisor is a Number.
    .replace(/\b(\d+(?:\.\d+)?)\/precMaxLine\b/g, (expr,n) =>
      n.includes('.') ? expr : 'Math.trunc('+expr+')');
}

const scripts = ['App','View','BG','TopLeft','TopRight','Bottom','BottomLeft','BottomRight','Center','WebAlert']
  .map(file => {
    const code = functions(file);
    return new vm.Script(code, {filename: 'MyBug'+file+'.mc'});
  });

module.exports = function watch(properties = {}) {
  const storage = {langi:'en'};
  const device = {partNumber:'other', is24Hour:true, phoneConnected:true, temperatureUnits:0};
  const activity = {altitude:123, currentHeartRate:70};
  const daily = {steps:123, stepGoal:10000, distance:400000, calories:400, moveBarLevel:0};
  const profile = {height:180, weight:75000, gender:1, birthYear:1980};
  const settings = {mainCol:1, indiCol:'', MyTimeFg:0, MyTimeBg:13, appid1:'', appid2:'',
    ClockTyp:0, Speed:0, future:2, ani:4, anzData:180, indiText:'', moveBar:true, mile:false, ...properties};
  const text = [], requests = [], exits = [];
  const dc = new Proxy({
    drawText(x,y,font,value) { assert.ok(value != null, 'missing display text'); text.push(String(value)); },
    getTextWidthInPixels: () => 60
  }, {get: (o,k) => o[k] ?? ((...args) => {
    assert.ok(args.every(a => typeof a !== 'number' || Number.isFinite(a)), 'non-finite '+k);
  })});
  const type = predicate => ({[Symbol.hasInstance]:predicate});
  const Lang = {Number:type(Number.isInteger), Float:type(Number.isFinite), Long:type(Number.isInteger),
    Double:type(Number.isFinite), Array:type(Array.isArray), String:type(x=>typeof x==='string'),
    Dictionary:type(x=>x!=null && typeof x==='object' && !Array.isArray(x)),
    format:(f,args)=>String(args[0])};
  const Bg = {
    ExitDataSizeLimitException: class extends Error {}, exit: data => exits.push(data),
    getLastTemporalEventTime:()=>null, getTemporalEventRegisteredTime:()=>Bg.timer ?? null,
    registerForTemporalEvent:event=>Bg.timer=event, deleteTemporalEvent:()=>delete Bg.timer
  };
  const Ui = {loadResource:()=> '12', requestUpdate(){}};
  class Duration {constructor(n){this.value=()=>n}}
  class Moment {
    constructor(n){this.value=()=>n}
    greaterThan(other){return this.value()>other.value()}
    lessThan(other){return this.value()<other.value()}
  }
  const Time = {Duration,Moment,now:()=>new Moment(1700000000)};
  const ctx = vm.createContext({storage, device, activity, profile, daily, text, dc, requests, exits, settings,
    Ast:{getValue:k=>storage[k] ?? null, setValue:(k,v)=>storage[k]=v, deleteValue:k=>delete storage[k]},
    Sys:{getDeviceSettings:()=>device, getSystemStats:()=>({battery:86})},
    A:{getActivityInfo:()=>activity}, W:{getCurrentConditions:()=>null}, AM:{getInfo:()=>daily},
    UP:{getProfile:()=>profile}, Toybox:{SensorHistory:{}}, getProperty:k=>settings[k],
    Bg, Background:Bg, Ui, WatchUi:Ui, Comm:{makeWebRequest:(...args)=>requests.push(args)}, method:x=>x,
    Rez:{Strings:{}}, Gc:{}, Graphics:new Proxy({}, {get:(_,key)=>key}), M:Math, L:Lang, Lang,
    Time, T:Time,
    Gregorian:{info:()=>({hour:12,min:34,sec:56,day_of_week:2,month:7,day:1,year:2024})}
  });
  vm.runInContext(`
    Array.prototype.add = Array.prototype.push;
    Number.prototype.toLong = Number.prototype.toNumber = function(){return Math.trunc(this)};
    Number.prototype.toFloat = function(){return +this};
    Number.prototype.format = function(fmt){return fmt.includes('.') ? this.toFixed(+fmt[2]) : String(Math.trunc(this))};
    String.prototype.toNumber = String.prototype.toFloat = String.prototype.toDouble = function(){return +this};
    String.prototype.equals = function(s){return String(this)===s};
    String.prototype.find = function(s){const i=this.indexOf(s);return i<0?null:i};
    Number.prototype.abs = function(){return Math.abs(this)};
  `,ctx);
  for (const script of scripts) script.runInContext(ctx);
  const noop = () => {};
  Object.assign(ctx, {r:130, MyBugView:ctx, draw_batt:noop, draw_bt:noop,
    draw_mess:noop, draw_ala:noop, draw_Design:noop, draw_moon:noop, drawKW:noop,
    M:{...Object.fromEntries(['round','sqrt','sin','cos'].map(k=>[k,Math[k]])),toRadians:x=>x*Math.PI/180}});
  ctx.onSettingsChanged();
  return ctx;
};

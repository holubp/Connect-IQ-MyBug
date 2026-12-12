const test = require('node:test');
const assert = require('node:assert/strict');
const watch = require('./watch.cjs');

test('sleep transitions keep the last altitude and position when sensors drop out', () => {
  const w = watch();
  w.W.getCurrentConditions = () => ({observationLocationPosition:{toDegrees:()=>[0,-2]}});
  w.onExitSleep();
  w.activity.altitude = null;
  w.W.getCurrentConditions = () => ({observationLocationPosition:null});
  w.onEnterSleep();
  assert.equal(w.storage.alti,123);
  assert.equal(w.storage.lastLat,0);
  assert.equal(w.storage.lastLong,-2);
  assert.match(w.storage.lastLong1,/W/);
});

for (const ani of [3,4]) {
  test('cold start without coordinates still draws the clock in mode '+ani, () => {
    const w = watch({ani});
    w.onUpdate(w.dc);
    assert.ok(w.text.includes('12:34'));
    assert.ok(!w.text.some(s => s.includes('°')));
  });
}

test('absent profile and activity values do not break any of the three panels', () => {
  const w = watch({ani:0, mile:true});
  Object.assign(w.profile,{weight:null,height:null,birthYear:null});
  Object.assign(w.daily,{calories:null,steps:null,distance:null,floorsClimbed:null,
    floorsDescended:null,floorsClimbedGoal:null,moveBarLevel:null});
  for (let i=0;i<3;i++) {
    w.text.length=0;
    w.onUpdate(w.dc);
    assert.ok(w.text.includes('12:34') && w.text.includes('-'));
  }
});

test('missing and zero goals skip progress without dropping valid totals', () => {
  const w = watch({ani:0});
  Object.assign(w.daily,{floorsClimbed:5,floorsDescended:3,floorsClimbedGoal:0,stepGoal:null});
  w.ViewStat=2;
  w.onUpdate(w.dc);
  w.onUpdate(w.dc);
  for (const value of ['123','5','3','23.1']) assert.ok(w.text.includes(value),value);
});

test('empty history does not call numeric methods on absent extrema', () => {
  const w = watch({ani:8});
  w.Toybox.SensorHistory.getHeartRateHistory=()=>({getMax:()=>null,getMin:()=>null,next:()=>null});
  w.onUpdate(w.dc);
  assert.ok(w.text.includes('12:34'));
});

test('invalid saved indices and zero history count use defaults', () => {
  const w = watch({mainCol:99,MyTimeFg:-1,MyTimeBg:null,indiCol:null,future:-1,anzData:0});
  assert.equal(w.mainCol,'COLOR_BLUE');
  assert.equal(w.MyTimeFg,'COLOR_WHITE');
  assert.equal(w.MyTimeBg,'COLOR_BLACK');
  assert.equal(w.storage.future,2);
  assert.equal(w.anzData,180);
});

test('valid zero-based choices and custom colours still work', () => {
  const w = watch({mainCol:0,indiCol:'0x12ab34',future:0,anzData:30});
  assert.equal(w.mainCol,0x12ab34);
  assert.equal(w.storage.future,0);
  assert.equal(w.anzData,30);
});

test('7X Pro uses the 280px layout and supports the same panels as the 7X', () => {
  const w = watch({ani:0});
  w.device.partNumber='006-B4376-00';
  w.device.screenWidth=280;
  w.Ui.loadResource=key=>key==='layout'?'2':'12';
  w.Rez.Strings.MT='layout';
  w.onSettingsChanged();
  w.getScreen();
  assert.equal(w.r,140);
  assert.equal(w.MT,2);
  assert.equal(w.storage.ModelCheck,true);
  w.onUpdate(w.dc);
  assert.ok(w.text.includes('12:34'));
  assert.ok(!w.text.includes('CHANGE TO V2!!'));
  assert.equal(w.Bg.timer,undefined);
});

test('missing or truncated device coordinates preserve the last valid pair', () => {
  const w = watch();
  Object.assign(w.storage,{lastLat:10,lastLong:-5});
  for (const degrees of [null,[],[5],[2,null],[null,-5]]) {
    w.W.getCurrentConditions=()=>({observationLocationPosition:{toDegrees:()=>degrees}});
    w.onExitSleep();
    assert.deepEqual([w.storage.lastLat,w.storage.lastLong],[10,-5]);
  }
});

test('time-only do not disturb draws without loading unused profile and activity data', () => {
  const w = watch({dnd:true,dndList:1});
  w.device.doNotDisturb=true;
  w.UP.getProfile=w.AM.getInfo=w.Sys.getSystemStats=()=>assert.fail('unnecessary sensor or profile read');
  w.onUpdate(w.dc);
  assert.deepEqual(w.text,['12:34']);
});

test('unchanged sleep transitions do not persist the same measurements repeatedly', () => {
  const w=watch();
  w.W.getCurrentConditions=()=>({observationLocationPosition:{toDegrees:()=>[0,-5]}});
  w.onExitSleep();
  let writes=0;
  const save=w.Ast.setValue;
  w.Ast.setValue=(key,value)=>{writes++;save(key,value);};
  w.onEnterSleep();
  w.onExitSleep();
  assert.equal(writes,0);
  w.activity.altitude=124;
  w.onEnterSleep();
  assert.equal(w.storage.alti,124);
});

test('the first five minutes of the hour avoid repeated forecast writes', () => {
  for (const appid1 of ['', 'example']) {
    const w=watch({appid1,ani:0});
    w.device.partNumber='006-B4376-00';
    w.onSettingsChanged();
    const info=w.Gregorian.info();
    w.Gregorian.info=()=>({...info,min:3});
    let writes=0;
    const save=w.Ast.setValue;
    w.Ast.setValue=(key,value)=>{if(key==='ForeDay') writes++;save(key,value);};
    for (let i=0;i<4;i++) w.onUpdate(w.dc);
    assert.equal(writes,appid1?1:0);
  }
});

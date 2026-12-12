const test = require('node:test');
const assert = require('node:assert/strict');
const watch = require('./watch.cjs');

const current = {dt:1700000000, name:'Town', weather:[{icon:'01d',description:'clear'}],
  main:{temp:0,feels_like:-2,pressure:1010,humidity:82},wind:{deg:0,speed:0},
  sys:{sunrise:1699948800,sunset:1699992000,country:'CZ'}};
const day = {pop:0,temp:{min:0,max:8},weather:[{icon:'02d'}]};
const alert = {event:'Wind',start:1699999000,end:1700000500};

function weather(properties) {
  const w = watch({appid1:'test',owmMin:true,owmAlert:true,future:0,ani:6,...properties});
  w.device.partNumber='006-B3907-00';
  w.onSettingsChanged();
  w.lat=0;
  w.lon=-1;
  w.owmCount=0;
  w.draw_icon_01=w.draw_icon_02=()=>{};
  return w;
}

function request(w, mode) {
  w.storage.ForeDay=mode==='daily';
  w.storage.owmCount=w.owmCount=mode==='current'?0:1;
  w.onTemporalEvent();
  assert.equal(w.requests.length,1);
  return w.requests.pop()[3];
}

function respond(w, callback, status, data) {
  w[callback](status,data);
  assert.equal(w.exits.length,1);
  w.onBackgroundData(w.exits.pop());
}

test('disconnected, DND and unconfigured services finish without a request', () => {
  for (const change of [w=>w.device.phoneConnected=false,w=>w.lat=null,
    w=>w.dndOffline=w.dndSys=true,w=>w.appid1='']) {
    const w=weather();
    change(w);
    w.onTemporalEvent();
    assert.equal(w.requests.length,0);
    assert.equal(w.exits.length,1);
    w.onBackgroundData(w.exits[0]);
  }
});

test('disabled optional forecasts cannot strand the request loop', () => {
  const w=weather({owmMin:false,owmAlert:false});
  const callback=request(w,'optional');
  respond(w,callback,200,current);
  assert.equal(w.storage.owmCount,0);
  assert.equal(w.storage.WebWindSpeed,50);
  assert.equal(w.storage.WebTemp,0);
  w.onUpdate(w.dc);
  assert.ok(w.text.includes('Town'));
});

test('a late current reply is not parsed as a daily forecast', () => {
  const w=weather();
  const callback=request(w,'current');
  w.storage.ForeDay=true;
  respond(w,callback,200,current);
  assert.equal(w.storage.WebTempFeel,-2);
  assert.equal(w.storage.ForeDay,true);
});

test('bad current or elevation data never publishes a partial success', () => {
  const w=weather();
  w.storage.WebTemp=7;
  for (const data of [null,[],[null,null,null,null],[{},200,[],200],
    [{...current,weather:[]},200,[{}],200],[{...current,main:{temp:2}},200,null,0]]) {
    w.onBackgroundData(data);
    assert.equal(w.storage.WebTemp,7);
    assert.notEqual(w.storage.WebWeatherCode,200);
    assert.notEqual(w.storage.WebHCode,200);
  }
  w.onBackgroundData([current,200,[{elevation:0}],200]);
  assert.equal(w.storage.WebH,0);
  assert.equal(w.storage.WebWeatherCode,200);
});

test('invalid optional replies preserve the cache and allow the next current request', () => {
  for (const [status,data] of [[401,null],[200,null],[200,'bad'],[200,{alerts:'bad'}]]) {
    const w=weather();
    w.storage.alertCount=2;
    respond(w,request(w,'optional'),status,data);
    assert.equal(w.storage.owmCount,0);
    assert.equal(w.storage.alertCount,2);
  }
});

test('short daily replies preserve the cache and complete ones include zero degrees', () => {
  const w=weather();
  w.storage.WebForeD0T=9;
  for (const daily of [[],[day],[day,null],[day,{...day,weather:[]}]]) {
    respond(w,request(w,'daily'),200,{daily});
    assert.equal(w.storage.WebForeD0T,9);
    assert.equal(w.storage.ForeDay,false);
  }
  respond(w,request(w,'daily'),200,{daily:[day,day]});
  assert.equal(w.storage.WebForeD0T,0);
  assert.equal(w.storage.WebForeD1I,'02d');
  w.onUpdate(w.dc);
  assert.ok(w.text.includes('0° - 8° | 0.0'));
});

test('daily cache and rotation survive a shorter forecast setting and incomplete storage', () => {
  const w=weather({future:4});
  w.futureStat=5;
  w.settings.future=0;
  w.onSettingsChanged();
  w.storage.WebForeD0T=4;
  w.onUpdate(w.dc);
  assert.ok(w.text.includes('12:34'));
  assert.equal(w.futureStat,1);
});

test('precipitation fits one hour and malformed samples do not move later samples', () => {
  const w=weather();
  const minutely=Array.from({length:65},(_,i)=>({dt:1700000000+60*i,precipitation:i}));
  minutely[1]={};
  respond(w,request(w,'optional'),200,{minutely});
  assert.equal(w.storage.minutely.length,61);
  assert.equal(w.storage.minutely[1],null);
  assert.equal(w.storage.minutely[2][0],1700000120);
  assert.equal(w.storage.precMax,60);
});

test('only usable alerts are counted and an empty reply removes old records', () => {
  const w=weather({owmMin:false});
  w.storage.ModelCheck=false;
  respond(w,request(w,'optional'),200,{alerts:[null,{event:'broken'},alert,{...alert,event:'Rain'}]});
  assert.equal(w.storage.alertCount,2);
  assert.equal(w.storage.WebAlertEvent0,'Wind');
  assert.equal(w.storage.WebAlertEvent1,'Rain');
  assert.equal(w.storage.WebAlert,true);
  respond(w,request(w,'optional'),200,{alerts:[]});
  assert.equal(w.storage.alertCount,0);
  assert.equal(w.storage.WebAlert,false);
  assert.ok(!Object.keys(w.storage).some(k=>/^WebAlert(Event|Start|End)/.test(k)));
});

test('incomplete previous current weather does not prevent rendering the clock', () => {
  const w=weather();
  Object.assign(w.storage,{WebWeatherCode:200,WebTemp:6});
  w.onUpdate(w.dc);
  assert.ok(w.text.includes('12:34'));
});

test('oversize background results finish without marking old weather as new', () => {
  const w=weather();
  const exit=w.Bg.exit;
  let attempts=0;
  w.Bg.exit=data=>{
    if (++attempts===1) throw new w.Bg.ExitDataSizeLimitException();
    exit(data);
  };
  respond(w,request(w,'optional'),200,{alerts:[alert]});
  assert.equal(attempts,2);
  assert.notEqual(w.storage.WebAlert,true);
  assert.equal(w.storage.owmCount,0);
});

test('a clock adjustment cannot start analog rain drawing outside the hour', () => {
  const w=weather({ClockTyp:1});
  w.weathTime=true;
  w.storage.precMax=1;
  for (const dt of [1700000600,1699100000]) {
    w.storage.minutely=[[dt,'1.00']];
    let lines=0;
    w.draw_weath_minut({...w.dc,setPenWidth(){},setColor(){},setAntiAlias(){},drawPoint(){},
      drawLine(){assert.ok(++lines<=60,'unbounded rain loop');}},1);
    assert.ok(lines<=60);
  }
});

test('zero GPS altitude is usable when the elevation reply failed', () => {
  const w=weather({appid2:'test'});
  w.storage.alti=0;
  const callback=request(w,'current');
  w[callback](200,current);
  assert.equal(w.requests.length,1);
  respond(w,w.requests.pop()[3],503,null);
  w.draw_Hoe(w.dc);
  assert.ok(w.text.includes('GPS') && w.text.includes('0'));
  assert.equal(w.storage.WebOrt,'Town');
});

test('older alert data with a missing start time is harmless', () => {
  const w=weather();
  Object.assign(w.storage,{WebAlert:true,alertCount:1,WebAlertEvent0:'Wind',WebAlertEnd0:1700000500});
  w.onUpdate(w.dc);
  assert.ok(w.text.includes('12:34'));
});

test('an extreme wind reading cannot overrun the Beaufort table', () => {
  const w=weather({beau:true});
  w.storage.WebWindSpeed=1050;
  const drawn=[];
  w.dc.drawText=(x,y,font,value)=>drawn.push(value);
  w.draw_wind(w.dc);
  assert.ok(drawn.includes(12));
});

test('offline and interrupted runs leave another chance to update without a callback', () => {
  const w=weather();
  w.device.phoneConnected=false;
  w.onTemporalEvent();
  assert.equal(w.requests.length,0);
  assert.ok(w.Bg.timer instanceof w.T.Duration);
  assert.equal(w.Bg.timer.value(),300);
  w.device.phoneConnected=true;
  w.onTemporalEvent();
  assert.equal(w.requests.length,1);
  // No response. Garmin may terminate the service mid-request.
  assert.ok(w.Bg.timer instanceof w.T.Duration);
  assert.equal(w.storage.owmCount,0);
});

test('removing both keys cancels the periodic wakeup until a service is configured', () => {
  const w=weather();
  w.settings.appid1='';
  w.onSettingsChanged();
  assert.equal(w.Bg.getTemporalEventRegisteredTime(),null);
  w.settings.appid2='test';
  w.onSettingsChanged();
  assert.equal(w.Bg.timer.value(),300);
});

test('an oversized daily transfer releases the daily request without losing elevation', () => {
  const w=weather();
  w.storage.WebHCode=200;
  const exit=w.Bg.exit;
  w.Bg.exit=data=>{
    w.Bg.exit=exit;
    throw new w.Bg.ExitDataSizeLimitException();
  };
  respond(w,request(w,'daily'),200,{daily:[day,day]});
  assert.equal(w.storage.ForeDay,false);
  assert.equal(w.storage.WebHCode,200);
});

test('expired rain does not displace the coordinates after a current weather update', () => {
  const w=weather({ani:4});
  w.weathTime=true;
  Object.assign(w.storage,{lastLat1:'north',lastLong1:'east',minutely:[[1699900000,'1.00']],precMax:1});
  w.onUpdate(w.dc);
  assert.ok(w.text.includes('north'));
});

test('a malformed first sample does not overwrite usable precipitation data', () => {
  const w=weather();
  w.storage.precMax=3;
  respond(w,request(w,'optional'),200,{minutely:[{}, {dt:1700000060,precipitation:1}]});
  assert.equal(w.storage.precMax,3);
});

test('current observations do not keep wind or sun values from a different location', () => {
  const w=weather();
  w.onBackgroundData([current,200,null,0]);
  w.onBackgroundData([{...current,name:'Other',wind:null,sys:null},200,null,0]);
  assert.equal(w.storage.WebOrt,'Other');
  assert.equal(w.Ast.getValue('WebWindSpeed'),null);
  assert.equal(w.Ast.getValue('WebSunrise'),null);
});

test('missing sun times restore the normal colours after a night observation', () => {
  const w=weather({sw:true});
  w.onBackgroundData([current,200,null,0]);
  w.onUpdate(w.dc);
  assert.equal(w.MyTimeFg,'COLOR_BLACK');
  w.onBackgroundData([{...current,sys:{}},200,null,0]);
  w.onUpdate(w.dc);
  assert.equal(w.MyTimeFg,'COLOR_WHITE');
  assert.equal(w.storage.DayNight,true);
});

test('heavy rain draws a scaled bar instead of a zero-height line', () => {
  const w=weather();
  w.storage.minutely=[[1700000000,'40.00']];
  w.storage.precMax=40;
  w.weathTime=true;
  const lines=[];
  w.dc.drawLine=(...args)=>lines.push(args);
  w.draw_weath_minut(w.dc,0);
  const [x,y,x2,y2]=lines[0];
  assert.equal(x,x2);
  assert.ok(y-y2>=19 && y-y2<=20);
});

test('retired or denied One Call requests yield to current conditions for a day', () => {
  for (const [mode,code] of [['daily',404],['optional',401],['optional',403],['daily',410]]) {
    const w=weather();
    respond(w,request(w,mode),code,null);
    assert.equal(request(w,'daily'),'responseCallback1');
    assert.equal(request(w,'optional'),'responseCallback1');
    w.Time.now=()=>new w.Time.Moment(1700000000+86401);
    assert.equal(request(w,'optional'),'responseCallback3');
  }
});

test('a different key retries One Call and temporary failures stay retryable', () => {
  const w=weather();
  respond(w,request(w,'optional'),401,null);
  w.settings.appid1='different';
  w.onSettingsChanged();
  respond(w,request(w,'optional'),503,null);
  assert.equal(request(w,'daily'),'responseCallback3');
});

test('an immediate redraw after a daily reply does not queue a second daily request', () => {
  const w=weather();
  const info=w.Gregorian.info();
  w.Gregorian.info=()=>({...info,min:3});
  w.onUpdate(w.dc);
  assert.equal(w.storage.ForeDay,true);
  respond(w,request(w,'daily'),200,{daily:[day,day]});
  w.onUpdate(w.dc);
  assert.equal(w.storage.ForeDay,false);
  w.Time.now=()=>new w.Time.Moment(1700003600);
  w.onUpdate(w.dc);
  assert.equal(w.storage.ForeDay,true);
});

test('disabling the weather key immediately restores the selected panel', () => {
  const w=weather({ani:4});
  Object.assign(w.storage,{lastLat1:'north',lastLong1:'east',minutely:[[1700000000,'1.00']],precMax:1});
  w.weathTime=true;
  w.settings.appid1='';
  w.onSettingsChanged();
  w.onUpdate(w.dc);
  assert.ok(w.text.includes('north'));
});

test('an optional request cannot clear a pending daily refresh after a denial', () => {
  const w=weather();
  const callback=request(w,'optional');
  w.storage.ForeDay=true;
  respond(w,callback,401,null);
  assert.equal(w.storage.ForeDay,true);
  assert.equal(request(w,'daily'),'responseCallback1');
});

test('a late rejection for a replaced key cannot block the new key', () => {
  for (const kind of ['optional','daily']) {
    const w=weather();
    const callback=request(w,kind);
    w.settings.appid1='replacement';
    w.onSettingsChanged();
    respond(w,callback,401,null);
    assert.equal(w.storage.oneCallRetry,undefined);
    assert.equal(request(w,kind),'responseCallback3');
  }
});

test('a paused daily forecast never promises a refresh in minutes', () => {
  const w=weather();
  respond(w,request(w,'daily'),401,null);
  w.onUpdate(w.dc);
  assert.ok(w.text.includes('Forecast paused'));
  assert.ok(!w.text.some(s=>s.includes('in about')));
});

test('a replaced key cannot be paired with the newer generation before dispatch', () => {
  const w=weather();
  w.storage.owmCount=w.owmCount=1;
  const get=w.Ast.getValue;
  let changed=false;
  w.Ast.getValue=k=>{
    if (k==='weatherKeyGeneration'&&!changed) {
      changed=true;
      w.settings.appid1='replacement';
      w.onSettingsChanged();
    }
    return get(k);
  };
  w.onTemporalEvent();
  assert.equal(changed,true);
  assert.equal(w.requests.length,0);
  assert.deepEqual(w.exits,[null]);
  assert.equal(request(w,'optional'),'responseCallback3');
});

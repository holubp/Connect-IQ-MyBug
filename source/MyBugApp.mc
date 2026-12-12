using Toybox.Application as App;
using Toybox.Application.Storage as Ast;
using Toybox.Background as Bg;
using Toybox.Time as T;
using Toybox.Time.Gregorian;
using Toybox.Communications as Comm;
using Toybox.Lang as L;
using Toybox.Weather as W;
using Toybox.System as Sys;

var mainCol,indiCol;
var appid1,appid2,indiText;
var longi,lati,alti;
var MyTimeBg,MyTimeFg;
var dnd,sw,dndOffline,owmMin,owmAlert,dateView,ani,ModelCheck,RIP;
var ClockTyp,DesignTyp,Speed,moveBar,beau,mile,future,dndList,anzData;
var KW_alt=99;
var AlertNr=0;
var StateOld=1;
var weathTime=false;//Ist die Webabfrage < 1 Std 
 
(:background) 
class MyBugApp extends App.AppBase {

 const X_MINUTES=new T.Duration(5*60);
 
 function initialize() {AppBase.initialize();}

 function choice(key,maximum,fallback){
  var value=getProperty(key);
  if(value instanceof L.Number&&value>=0&&value<=maximum){return value;}
  return fallback;
 }

 function textSetting(key){
  var value=getProperty(key);
  return value instanceof L.String ? value : "";
 }

 function onSettingsChanged(){

  var arrmainCol=[Graphics.COLOR_WHITE,Graphics.COLOR_BLUE,Graphics.COLOR_DK_BLUE,Graphics.COLOR_RED,Graphics.COLOR_DK_RED,Graphics.COLOR_GREEN,Graphics.COLOR_DK_GREEN,Graphics.COLOR_ORANGE,Graphics.COLOR_YELLOW,Graphics.COLOR_PINK,Graphics.COLOR_PURPLE,Graphics.COLOR_LT_GRAY,Graphics.COLOR_DK_GRAY,Graphics.COLOR_BLACK];
  mainCol=arrmainCol[choice("mainCol",13,1)];
  
  indiCol=textSetting("indiCol");
  if(indiCol.length()==8){
   var arrindiCol=["0","1","2","3","4","5","6","7","8","9","a","b","c","d","e","f"];
   var indiCount=0;
   var arrCount=["x","x","x","x","x","x"];
   for(var ii=0;ii<6;++ii){
    for(var i=0;i<arrindiCol.size();++i){
     if(indiCol.substring(ii+2,ii+3).equals(arrindiCol[i])){
      arrCount[indiCount]=i;
      indiCount=indiCount+1;
      break;
     }
    }
   }
   if(indiCol.substring(0,2).equals("0x")&&indiCount==6){
    mainCol=(arrCount[0]*16+arrCount[1])*256*256+(arrCount[2]*16+arrCount[3])*256+(arrCount[4]*16+arrCount[5]);
   }
  }

  var arrModelCheck=["006-B3907-00","006-B4376-00","006-B3905-00","006-B3906-00","006-B3499-00","006-B3501-00","006-B3225-00"];
  var part=Sys.getDeviceSettings().partNumber;
  ModelCheck=false;
  for(var m=0;m<arrModelCheck.size();++m){
   if(arrModelCheck[m].equals(part)){
    ModelCheck=true;
    break;
   }
  }
  Ast.setValue("ModelCheck",ModelCheck);

  appid1=textSetting("appid1");
  if(!appid1.equals(Ast.getValue("appid1"))){
   // Publish the replacement key before advancing its generation.
   Ast.setValue("appid1",appid1);
   var generation=Ast.getValue("weatherKeyGeneration");
   Ast.setValue("weatherKeyGeneration",generation instanceof L.Number ? generation+1 : 1);
   Ast.deleteValue("oneCallRetry");
  }

  appid2=textSetting("appid2");
  Ast.setValue("appid2",appid2);

  ClockTyp=choice("ClockTyp",1,0);

  DesignTyp=choice("DesignTyp",2,1);

  Speed=choice("Speed",8,2);

  future=choice("future",4,2);//Wenn dieser Eintrag verändert wird, dann muss Daily neu geladen werden
  if(future!=Ast.getValue("future")){
   Ast.deleteValue("WebForeD0T");
  }
  Ast.setValue("future",future);
  
  anzData=getProperty("anzData");
  if(!(anzData instanceof L.Number)||anzData<1){anzData=180;}

  dndList=choice("dndList",4,0);

  dnd=getProperty("dnd");
  
  dateView=getProperty("dateView");

  moveBar=getProperty("moveBar");
  
  ani=choice("ani",13,4);
  
  beau=getProperty("beau");
  
  mile=getProperty("mile");
  
  RIP=getProperty("RIP");
  
  indiText=textSetting("indiText");
  
  if(Ast.getValue("ForeDay")){
  }else{Ast.setValue("ForeDay",false);}
  
  owmMin=getProperty("owmMin");
  Ast.setValue("owmMin",owmMin);
  if(owmMin==false||appid1.length()==0){weathTime=false;}

  if(Ast.getValue("owmCount")){
  }else{
   Ast.setValue("owmCount",0);//Startwert für OWM Download
  }

  owmAlert=getProperty("owmAlert");
  Ast.setValue("owmAlert",owmAlert);
  
  dndOffline=getProperty("dndOffline");
  Ast.setValue("dndOffline",dndOffline);

  sw=getProperty("sw");
  
  MyTimeFg=arrmainCol[choice("MyTimeFg",13,0)];
  Ast.setValue("FgCol",MyTimeFg);
  MyTimeBg=arrmainCol[choice("MyTimeBg",13,13)];
  Ast.setValue("BgCol",MyTimeBg);
  
  var tempUnits=Sys.getDeviceSettings().temperatureUnits;
  if(tempUnits==0){tempUnits="metric";}else{tempUnits="imperial";}
  Ast.setValue("tempUnits",tempUnits);
  
  registerEvents();     
  WatchUi.requestUpdate();
 }
 
 function onStop(state) {}

 function getInitialView() {
  onSettingsChanged();
  return [new MyBugView()];
 }
        
 function saveCurrent(data){
  if(!(data instanceof L.Dictionary)){return;}
  var main=data["main"];
  var weather=data["weather"];
  var wind=data["wind"];
  var sun=data["sys"];
  if(!(main instanceof L.Dictionary)||!(weather instanceof L.Array)||weather.size()==0||
     !(weather[0] instanceof L.Dictionary)||!(data["name"] instanceof L.String)||
     !(weather[0]["description"] instanceof L.String)||!(weather[0]["icon"] instanceof L.String)||
     weather[0]["icon"].length()<2||!weatherNumber(data["dt"])||
     !weatherNumber(main["temp"])||!weatherNumber(main["feels_like"])){return;}

  Ast.setValue("WebWeatherTR",data["dt"]);
  Ast.setValue("WebTemp",main["temp"]);
  Ast.setValue("WebOrt",data["name"]);
  Ast.setValue("WebIcon",weather[0]["icon"]);
  Ast.setValue("WebTempFeel",main["feels_like"]);
  Ast.setValue("WebWeatText",weather[0]["description"]);
  // Do not mix optional observations from different times or locations.
  var deg=null,speed=null;
  if(wind instanceof L.Dictionary){
   if(weatherNumber(wind["deg"])){deg=wind["deg"]+50;}
   if(weatherNumber(wind["speed"])){speed=wind["speed"]+50;}
  }
  saveMeasurement("WebWindDeg",deg);
  saveMeasurement("WebWindSpeed",speed);
  if(sun instanceof L.Dictionary&&sun["sunrise"] instanceof L.Number&&sun["sunset"] instanceof L.Number){
   Ast.setValue("WebSunrise",sun["sunrise"]);
   Ast.setValue("WebSunset",sun["sunset"]);
  }else{
   Ast.deleteValue("WebSunrise");
   Ast.deleteValue("WebSunset");
  }
  if(sun instanceof L.Dictionary&&sun["country"] instanceof L.String){
   Ast.setValue("WebCountry",sun["country"]);
  }else{
   Ast.deleteValue("WebCountry");
  }
  saveMeasurement("WebPressure",main["pressure"]);
  saveMeasurement("WebHumidity",main["humidity"]);
  Ast.setValue("WebWeatherCode",200);
 }

 function saveMeasurement(key,value){
  if(weatherNumber(value)){Ast.setValue(key,value);}
  else{Ast.deleteValue(key);}
 }

 function saveDaily(days){
  var count=Ast.getValue("future");
  if(!(count instanceof L.Number)||count<0||count>4||days.size()!=count+2){return;}
  // Validate the entire rotation before replacing any cached day.
  for(var i=0;i<days.size();++i){
   var day=days[i];
   if(!(day instanceof L.Array)||day.size()!=4||!weatherNumber(day[0])||
      !weatherNumber(day[1])||!weatherNumber(day[2])||
      !(day[3] instanceof L.String)||day[3].length()<2){return;}
  }
  for(var i=0;i<days.size();++i){
   var key="WebForeD"+i;
   Ast.setValue(key+"pop",days[i][0]);
   Ast.setValue(key+"T",days[i][1]);
   Ast.setValue(key+"T1",days[i][2]);
   Ast.setValue(key+"I",days[i][3]);
  }
 }

 function saveAlerts(alerts){
  var count=0;
  var old=Ast.getValue("alertCount");
  for(var i=0;i<alerts.size();++i){
   var alert=alerts[i];
   if(alert instanceof L.Array&&alert.size()==3&&alert[0] instanceof L.String&&
      alert[0].length()>0&&weatherNumber(alert[1])&&weatherNumber(alert[2])){
    Ast.setValue("WebAlertEvent"+count,alert[0]);
    Ast.setValue("WebAlertStart"+count,alert[1]);
    Ast.setValue("WebAlertEnd"+count,alert[2]);
    count++;
   }
  }
  if(old instanceof L.Number){
   for(var i=count;i<old;++i){
    Ast.deleteValue("WebAlertEvent"+i);
    Ast.deleteValue("WebAlertStart"+i);
    Ast.deleteValue("WebAlertEnd"+i);
   }
  }
  Ast.setValue("alertCount",count);
  Ast.setValue("WebAlert",count>0);
 }

 function onBackgroundData(payload) {
  if(!(payload instanceof L.Array)){return;}
  var data=payload as L.Array;
  if(data.size()!=4||data[1]==null){return;}
  var weather=data[0];
  if(weather instanceof L.Array&&(weather.size()==4||weather.size()==5)){
   // Avoid spending every other background wakeup on a denied legacy endpoint.
   if(data[1]==401||data[1]==403||data[1]==404||data[1]==410){
    if(weather.size()!=5||weather[4]!=Ast.getValue("weatherKeyGeneration")){return;}
    Ast.setValue("oneCallRetry",T.now().value()+86400);
    if(weather[3] instanceof L.Array){Ast.setValue("ForeDay",false);}
    Ast.setValue("owmCount",0);
    return;
   }
   if(weather[3] instanceof L.Array){
    if(data[1]==200){saveDaily(weather[3]);}
    Ast.setValue("ForeDay",false);
   }else{
    if(data[1]==200){
     if(weather[0] instanceof L.Array&&weather[0].size()==61&&weatherNumber(weather[1])){
      Ast.setValue("minutely",weather[0]);
      Ast.setValue("precMax",weather[1]);
     }
     if(weather[2] instanceof L.Array){saveAlerts(weather[2]);}
    }
    Ast.setValue("owmCount",0);
   }
  }else{
   if(data[1]==200){saveCurrent(weather);}
   var optional=Ast.getValue("owmAlert")==true||
                (Ast.getValue("ModelCheck")==true&&Ast.getValue("owmMin")==true);
   Ast.setValue("owmCount",optional&&data[1]!=0&&oneCallAvailable() ? 1 : 0);
  }

  var elevations=data[2];
  if(data[3]==200&&elevations instanceof L.Array&&elevations.size()>0&&
     elevations[0] instanceof L.Dictionary&&weatherNumber(elevations[0]["elevation"])){
   Ast.setValue("WebH",elevations[0]["elevation"]);
   Ast.setValue("WebHCode",200);
   Ast.setValue("WebHfrom","API");
  }else if(data[3]!=null){
   Ast.setValue("WebHCode",0);
   Ast.setValue("WebHfrom","GPS");
  }
  WatchUi.requestUpdate();
 }

 function registerEvents(){
  // A periodic event survives a service timeout without a foreground reply.
  var scheduled=Bg.getTemporalEventRegisteredTime();
  if(appid1.length()==0&&appid2.length()==0){
   if(scheduled!=null){Bg.deleteTemporalEvent();}
  }else if(!(scheduled instanceof T.Duration)||scheduled.value()!=X_MINUTES.value()){
   Bg.registerForTemporalEvent(X_MINUTES);
  }
 }

 function getServiceDelegate(){return [new MyServiceDelegate()];}
}
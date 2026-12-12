using Toybox.Background as Bg;
using Toybox.Communications as Comm;
using Toybox.System as Sys;
using Toybox.Application.Storage as Ast;
using Toybox.Lang;
using Toybox.Time;

(:background)
function weatherNumber(value){
 return value instanceof Lang.Number || value instanceof Lang.Float ||
        value instanceof Lang.Long || value instanceof Lang.Double;
}

(:background)
function oneCallAvailable(){
 var until=Ast.getValue("oneCallRetry");
 return !(until instanceof Lang.Number)||Time.now().value()>=until;
}

(:background)
class MyServiceDelegate extends Sys.ServiceDelegate {
 function initialize(){ServiceDelegate.initialize();}

 var res1=null,Code1=null;
 var lat=Ast.getValue("lastLat");
 var lon=Ast.getValue("lastLong");
 var appid1=Ast.getValue("appid1");
 var appid2=Ast.getValue("appid2");
 var dndOffline=Ast.getValue("dndOffline");
 var dndSys=Sys.getDeviceSettings().doNotDisturb;
 var owmCount=Ast.getValue("owmCount");
 var tempUnits=Ast.getValue("tempUnits");
 var langi=Ast.getValue("langi");
 var future=Ast.getValue("future");
 var keyGeneration=null;
 var dailyRequest=false;
 var wantAlerts=false;
 var wantMinutes=false;

 function onTemporalEvent() {
  if((dndOffline==true&&dndSys==true)||!Sys.getDeviceSettings().phoneConnected||
     !weatherNumber(lat)||!weatherNumber(lon)){
   Bg.exit(null);
   return;
  }
  if(!(appid1 instanceof Lang.String)||appid1.length()==0){
   if(appid2 instanceof Lang.String&&appid2.length()>0){
    responseCallback1(0,null);
   }else{
    Bg.exit(null);
   }
   return;
  }

  var model=Ast.getValue("ModelCheck")==true;
  var available=oneCallAvailable();
  dailyRequest=available&&model&&Ast.getValue("ForeDay")==true;
  wantMinutes=model&&Ast.getValue("owmMin")==true;
  wantAlerts=Ast.getValue("owmAlert")==true;
  var params={"lat"=>lat,"lon"=>lon,"appid"=>appid1,"units"=>tempUnits};
  if(!available||(!dailyRequest&&(owmCount!=1||(!wantMinutes&&!wantAlerts)))){
   params["lang"]=langi;
   Comm.makeWebRequest("https://api.openweathermap.org/data/2.5/weather",params,{},method(:responseCallback1));
  }else{
   keyGeneration=Ast.getValue("weatherKeyGeneration");
   // The app may have replaced the key since this delegate started.
   if(!(params["appid"] as Lang.String).equals(Ast.getValue("appid1"))){
    Bg.exit(null);
    return;
   }
   var exclude="current,daily,hourly";
   if(dailyRequest){
    exclude="current,minutely,hourly,alerts";
   }else if(!wantMinutes){
    exclude+=",minutely";
   }else if(!wantAlerts){
    exclude+=",alerts";
   }
   params["exclude"]=exclude;
   Comm.makeWebRequest("https://api.openweathermap.org/data/2.5/onecall",params,{},method(:responseCallback3));
  }
 }

 function responseCallback1(responseCode as Lang.Number, data as Lang.Dictionary or Lang.String or Toybox.PersistedContent.Iterator or Null) as Void {
  Code1=responseCode;
  res1=data instanceof Lang.Dictionary ? data : null;
  if(appid2 instanceof Lang.String&&appid2.length()>0){
   var url="https://api.jawg.io/elevations?locations="+lat+","+lon+"&access-token="+appid2;
   Comm.makeWebRequest(url,{},{},method(:responseCallback2));
  }else{
   responseCallback2(0,null);
  }
 }

 function responseCallback2(responseCode as Lang.Number, data as Lang.Dictionary or Lang.String or Toybox.PersistedContent.Iterator or Null) as Void {
  finishRequest(responseCode,data);
 }

 function finishRequest(responseCode,data){
  try{
   Bg.exit([res1,Code1,data,responseCode]);
  }catch(ex instanceof Bg.ExitDataSizeLimitException){
   // Retain the request kind so even a failed transfer advances the queue.
   if(dailyRequest){
    Bg.exit([[null,null,null,[]],0,null,null]);
   }else{
    Bg.exit([null,0,null,null]);
   }
  }
 }

 function responseCallback3(responseCode as Lang.Number, data as Lang.Dictionary or Lang.String or Toybox.PersistedContent.Iterator or Null) as Void {
  // A non-null fourth slot identifies a daily request, even on failure.
  // Never infer its type from flags that can change while the request runs.
  var days=dailyRequest ? [] : null;
  var minutes=null;
  var maximum=0.0;
  var alerts=null;
  if(responseCode==200&&data instanceof Lang.Dictionary){
   if(dailyRequest){
    var daily=data["daily"];
    if(daily instanceof Lang.Array&&future instanceof Lang.Number&&future>=0&&future<=4){
     for(var i=0;i<daily.size()&&i<future+2;++i){
      var day=daily[i];
      if(!(day instanceof Lang.Dictionary)||!(day["temp"] instanceof Lang.Dictionary)||
         !(day["weather"] instanceof Lang.Array)||day["weather"].size()==0||
         !(day["weather"][0] instanceof Lang.Dictionary)){break;}
      days.add([day["pop"],day["temp"]["min"],day["temp"]["max"],day["weather"][0]["icon"]]);
     }
    }
   }else{
    var samples=data["minutely"];
    if(wantMinutes&&samples instanceof Lang.Array){
     minutes=new[61];
     for(var i=0;i<samples.size()&&i<61;++i){
      var sample=samples[i];
      if(sample instanceof Lang.Dictionary&&weatherNumber(sample["dt"])&&weatherNumber(sample["precipitation"])){
       var rain=sample["precipitation"].toFloat();
       minutes[i]=[sample["dt"],rain.format("%.2f")];
       if(rain>maximum){maximum=rain;}
      }
      samples[i]=null;
     }
     if(minutes[0]==null){minutes=null;}
    }
    if(wantAlerts){
     alerts=data["alerts"];
     if(alerts==null){alerts=[];}
     if(alerts instanceof Lang.Array){
      // Drop long descriptions and tags before transferring data to the watch face.
      for(var i=0;i<alerts.size();++i){
       var alert=alerts[i];
       if(alert instanceof Lang.Dictionary){
        alerts[i]=[alert["event"],alert["start"],alert["end"]];
       }else{
        alerts[i]=null;
       }
      }
     }
    }
   }
  }
  Code1=responseCode;
  res1=[minutes,maximum,alerts,days];
  // Only denials carry the request generation. Never transfer the API key.
  if(responseCode==401||responseCode==403||responseCode==404||responseCode==410){
   res1.add(keyGeneration);
  }
  finishRequest(null,null);
 }
}

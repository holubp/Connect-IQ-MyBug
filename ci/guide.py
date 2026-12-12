"""Inject offline sample inputs into the disposable runner copy only."""
from pathlib import Path
src = Path("source/MyBugView.mc")
code = src.read_text()

def insert(marker, extra):
    global code
    assert code.count(marker) == 1, marker
    code = code.replace(marker, marker + "\n" + extra)

insert("var futureStat=1;", "var guideFrame=0;")
insert("var dndSys=DevStat.doNotDisturb;", """
 guideFrame++;
 Sys.println("Example update " + guideFrame);
 ampm=true;
 if (guideFrame==1) {
  Ast.setValue("alti",346);
  Ast.setValue("tempUnits","metric");
 }
 if (guideFrame==7) {
  // A nonempty flag in the view. Both real service settings stay empty.
  appid1="offline-example";
  var day=T.now().value()/86400*86400;
  Ast.setValue("WebWeatherCode",200);
  Ast.setValue("WebWeatherTR",T.now().value()-1200);
  Ast.setValue("WebTemp",17.0);
  Ast.setValue("WebTempFeel",16.0);
  Ast.setValue("WebWeatText","few clouds");
  Ast.setValue("WebOrt","Olathe");
  Ast.setValue("WebIcon","02d");
  Ast.setValue("WebWindDeg",50+135);
  Ast.setValue("WebWindSpeed",50+3.6);
  Ast.setValue("WebPressure",1015);
  Ast.setValue("WebHumidity",62);
  Ast.setValue("WebSunrise",day+6*3600+45*60);
  Ast.setValue("WebSunset",day+17*3600+20*60);
 }
 Speed=1;
 ViewStat=1+(guideFrame-1)%6;
 if (guideFrame>=13) {
  ClockTyp=1;
  mile=true;
  beau=true;
  Ast.setValue("WebHCode",200);
  Ast.setValue("WebH",328);
 }
 if (guideFrame>=19) {
  ClockTyp=0;
  mile=false;
  beau=false;
  ani=3;
  DesignTyp=2;
 }
 if (guideFrame>=21) {ani=1;}
 if (guideFrame>=23) {ani=0; DesignTyp=1; dndSys=true; dnd=false;}
 if (guideFrame>=25) {dndSys=false; ani=6;}
 if (guideFrame==25) {appid1="";}
 if (guideFrame==27) {
  appid1="offline-example";
  for(var f=0;f<=4;f++){
   var k="WebForeD"+f;
   Ast.setValue(k+"pop",0.2+f*0.1);
   Ast.setValue(k+"T",8+f);
   Ast.setValue(k+"T1",18+f);
   Ast.setValue(k+"I","02d");
  }
 }
 if (guideFrame==30) {
  var rain=[];
  for(var n=0;n<=60;n++){
   rain.add([T.now().value()+60*n, (n<18||n>45 ? 0.0 : 2.8-(n-31).abs()*0.2).format("%.1f")]);
  }
  Ast.setValue("minutely",rain);
  Ast.setValue("precMax",2.8);
  Ast.setValue("WebAlert",true);
  Ast.setValue("alertCount",1);
  Ast.setValue("WebAlertEvent0","Yellow Wind");
  Ast.setValue("WebAlertStart0",T.now().value()-600);
  Ast.setValue("WebAlertEnd0",T.now().value()+4*3600);
 }
 if (guideFrame>=32) {ClockTyp=1;}
 if (guideFrame>=34) {
  ClockTyp=0; owmMin=false; ani=4;
  Ast.setValue("WebAlert",false); Ast.setValue("alertCount",0);
  Ast.setValue("WebWeatherTR",T.now().value()-4700);
 }
 if (guideFrame>=36) {Ast.setValue("WebWeatherTR",T.now().value()-8300);}
 if (guideFrame>=38) {ani=5;}
 if (guideFrame>=40) {ani=8;}
 if (guideFrame>=42) {ani=4; schnarch=true;}
 if (guideFrame>=44) {schnarch=false; dndSys=true; dnd=true;}
 if (guideFrame>=46) {dndList=2;}
 if (guideFrame>=48) {dndSys=false; ani=0; DesignTyp=0; ViewStat=3;}
 if (guideFrame>=50) {ani=7+((guideFrame-50)/2)%7;}
""")
insert("var restBPM=ProfInfo.restingHeartRate;", """
 AnzAlarm=1; BattStat=76; TelConn=true; AnzNach=3;
 Schritte=7680; Dist=542000; Kalo=1824;
 Cm=178.0; Kg=72000.0; Gender=1; Birth=1987; restBPM=54;
 if (guideFrame>=34) {TelConn=false; AnzAlarm=0; AnzNach=0; BattStat=17;}
 if (guideFrame>=48) {Schritte=12345;}
""")
insert("var hr=getHeartRate(dc);", """
 schritteGoal=10000;
 etaPlus=8; etaMinus=5; etaPlusGoal=12; hr="78";
 if (guideFrame>=42 && guideFrame<44) {hr="";}
""")
insert("var moveBarL=AktiMonInfo.moveBarLevel;", "    moveBarL=3;")
src.write_text(code)

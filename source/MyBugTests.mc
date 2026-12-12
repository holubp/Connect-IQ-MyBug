// Excluded from store builds. Exercise production layout selection and hand geometry.
(:test)
function roundLayout(logger) {
 var face = new MyBugView();
 face.getScreen();
 var width = Toybox.System.getDeviceSettings().screenWidth;
 return r * 2 == width && face.MT == (width - 240) / 20;
}

(:test)
function clockHands(logger) {
 var face = new MyBugView();
 face.getScreen();
 dis = 20;
 Wi = 0;
 MyBugView.Koord();
 if ((X-r).abs() > 0.01 || (Y-r+20).abs() > 0.01) { return false; }
 Wi = 90;
 MyBugView.Koord();
 return (X-r-20).abs() < 0.01 && (Y-r).abs() < 0.01;
}

(:test)
function renderSleepCycle(logger) {
 var face = Toybox.Application.getApp().getInitialView()[0] as MyBugView;
 var width = Toybox.System.getDeviceSettings().screenWidth;
 var options = { :width => width, :height => width };
 var surface;
 if (Toybox.Graphics has :createBufferedBitmap) {
  var ref = Toybox.Graphics.createBufferedBitmap(options);
  surface = ref.get() as Toybox.Graphics.BufferedBitmap;
 } else {
  surface = new Toybox.Graphics.BufferedBitmap(options);
 }
 var dc = surface.getDc();
 face.onLayout(dc);
 face.onUpdate(dc);
 face.onEnterSleep();
 face.onUpdate(dc);
 if (!schnarch) { return false; }
 face.onExitSleep();
 face.onUpdate(dc);
 return !schnarch && r*2 == width;
}

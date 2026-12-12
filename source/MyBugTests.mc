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
 var surface = new Toybox.Graphics.BufferedBitmap({
  :width => width, :height => width,
  :palette => [Toybox.Graphics.COLOR_BLACK, Toybox.Graphics.COLOR_WHITE]
 });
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

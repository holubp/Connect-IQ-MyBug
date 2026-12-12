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

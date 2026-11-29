/* Early hint for the opening photo (pulse/1-_MG_6955).
   gallery.js builds the gallery after the manifest loads and then picks one
   file per image: JPEG XL where the browser decodes it, otherwise WebP, at a
   width taken from fitBox(). A fixed <link rel=preload> can only guess, so it
   fetched the wrong format or the wrong width. This asks the browser the same
   two questions first (JXL support, display width) and preloads that exact
   candidate. Keep W/H and the sizing maths in step with gallery.js fitBox(). */
(function () {
  var W = 1200, H = 839, B = 'assets/projects/pulse/web/1-_MG_6955-';
  var vw = innerWidth, vh = innerHeight, mobile = vw <= 640;
  var maxH = mobile ? vh * 0.40 : Math.min(vh * 0.52, 540);
  var maxW = mobile ? vw * 0.62 : Math.min(vw * 0.52, 780);
  var px = Math.round(W * Math.min(maxH / H, maxW / W));
  function hint(ext) {
    var l = document.createElement('link');
    l.rel = 'preload';
    l.as = 'image';
    l.type = 'image/' + ext;
    l.href = B + '1200.' + ext;
    l.setAttribute('imagesrcset', B + '600.' + ext + ' 600w, ' + B + '1200.' + ext + ' 1200w');
    l.setAttribute('imagesizes', px + 'px');
    document.head.appendChild(l);
  }
  var t = new Image();
  t.onload = function () { hint('jxl'); };
  t.onerror = function () { hint('webp'); };
  t.src = 'data:image/jxl;base64,/woIAAAMABKIAgC4AF3lEgA=';
})();

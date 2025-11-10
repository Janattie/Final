$(function () {
  console.log("Glow Skincare JS ready");

  const $win = $(window);
  const $doc = $(document);


  /*  0. HELPERS  */
  const debounce = (fn, wait = 160) => {
    let t;
    return (...args) => {
      clearTimeout(t);
      t = setTimeout(() => fn.apply(null, args), wait);
    };
  };

  // Toast container
  if (!$(".toast-zone").length) {
    $("body").append(
      '<div class="toast-zone" style="position:fixed;right:16px;bottom:16px;z-index:1060;"></div>'
    );
  }

  const toast = (msg, type = "info", ms = 1800) => {
    const bg =
      type === "success"
        ? "bg-success"
        : type === "error"
        ? "bg-danger"
        : "bg-dark";
    const $t = $(`
      <div class="text-white ${bg} rounded-3 px-3 py-2 mb-2 shadow-sm">
        ${msg}
      </div>
    `);
    $(".toast-zone").append($t);
    setTimeout(() => $t.fadeOut(180, () => $t.remove()), ms);
  };


  /*  1. LIVE CLOCK  */
  const tickTime = () => {
    const $el = $("#dateTime");
    if (!$el.length) return;
    const now = new Date().toLocaleString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      day: "numeric",
      month: "short",
      year: "numeric",
    });
    $el.text(now);
  };
  tickTime();
  setInterval(tickTime, 1000);


  /*  2. DARK / LIGHT MODE  */
  const $body = $("body");
  const $themeBtn = $("#themeToggle");

  const savedTheme = localStorage.getItem("theme");
  if (savedTheme === "dark") {
    $body.addClass("dark");
    $themeBtn.text("Light Mode").attr("aria-pressed", "true");
  } else {
    $themeBtn.text("Dark Mode").attr("aria-pressed", "false");
  }

  $themeBtn.on("click", function () {
    $body.toggleClass("dark");
    const isDark = $body.hasClass("dark");
    $(this)
      .text(isDark ? "Light Mode" : "Dark Mode")
      .attr("aria-pressed", isDark ? "true" : "false");
    localStorage.setItem("theme", isDark ? "dark" : "light");
  });


  /*  3. POPUP SUBSCRIBE  */
  const $popup = $("#popup");
  const $suEmail = $("#suEmail");
  const $suPass = $("#suPass");
  const $signupSuccess = $("#signupSuccess");

  $("#openPopup").on("click", () => {
    $popup.css("display", "flex");
    $signupSuccess.addClass("d-none");
    $suEmail.val("");
    $suPass.val("");
    setTimeout(() => $suEmail.trigger("focus"), 50);
  });

  $("#closePopup").on("click", () => $popup.hide());

  $win.on("click", (e) => {
    if ($(e.target).is($popup)) $popup.hide();
  });

  $("#signupForm").on("submit", function (e) {
    e.preventDefault();
    const email = ($suEmail.val() || "").trim();
    const pass = ($suPass.val() || "").trim();

    if (!email || !pass) {
      toast("Please fill all fields", "error");
      return;
    }
    if (pass.length < 8) {
      toast("Password must be at least 8 characters", "error");
      return;
    }

    $signupSuccess.removeClass("d-none");
    toast("Account created!", "success");
    setTimeout(() => {
      $popup.hide();
      this.reset();
      $signupSuccess.addClass("d-none");
    }, 1500);
  });


  /*  4. FAQ ACCORDION  */
  $(".faq-item").each(function () {
    $(this).find(".faq-a").css({ display: "block", maxHeight: 0 });
  });

  $(".faq-q").on("click", function () {
    const $btn = $(this);
    const $ans = $btn.next(".faq-a");
    const isOpen = $btn.attr("aria-expanded") === "true";

    $(".faq-q[aria-expanded='true']").not($btn).attr("aria-expanded", "false");
    $(".faq-a").not($ans).css("maxHeight", 0);

    if (isOpen) {
      $ans.css("maxHeight", 0);
      $btn.attr("aria-expanded", "false");
    } else {
      $ans.css("maxHeight", $ans[0].scrollHeight + "px");
      $btn.attr("aria-expanded", "true");
    }
  });


  /*  5. READ MORE  */
  $("#readMoreBtn").on("click", function () {
    const $box = $("#moreContent");
    if ($box.is(":visible")) {
      $box.removeClass("show").slideUp(160);
    } else {
      $box.slideDown(0);
      requestAnimationFrame(() => $box.addClass("show"));
    }
  });


  /*  6. CATEGORY FILTER  */
  const $productCols = $("#products .col");

  const filterByCategory = (filter) => {
    if (!filter || filter === "all") {
      $productCols.show();
      return;
    }
    $productCols.each(function () {
      const $card = $(this).find(".card");
      const cat = $card.data("cat");
      $(this).toggle(cat === filter);
    });
  };

  // Sidebar buttons 
  $(".filter-btn").on("click", function () {
    const f = $(this).data("filter");

    $(".filter-btn").removeClass("btn-dark active").addClass("btn-secondary");
    $(this).removeClass("btn-secondary").addClass("btn-dark active");

    filterByCategory(f);
  });

  $("#categoryBar").on("click", ".category-btn", function () {
    const f = $(this).data("filter");
    $(".category-btn").removeClass("active");
    $(this).addClass("active");
    filterByCategory(f);
  });

  const $catBar = $("#categoryButtons");
  if ($catBar.length) {
    $catBar.on("click", ".cat-btn", function () {
      const f = $(this).data("filter");
      $(".cat-btn").removeClass("active");
      $(this).addClass("active");
      filterByCategory(f);
    });
  }


  /*  7. SEARCH + CLEAR */
  const $searchInput = $("#searchInput");
  const $clearSearch = $("#clearSearch");

  const filterBySearch = (query) => {
    const q = query.toLowerCase();
    const $cards = $("#products .card");

    if (!q) {
      $cards.closest(".col").show();
      return;
    }

    $cards.each(function () {
      const title =
        $(this).data("title") ||
        $(this).find(".card-title").text().trim() ||
        "";
      $(this)
        .closest(".col")
        .toggle(title.toLowerCase().includes(q));
    });
  };

  $searchInput.on(
    "input",
    debounce(function () {
      const val = $searchInput.val().trim();
      filterBySearch(val);
      if (val.length > 0) {
        $clearSearch.fadeIn(100);
      } else {
        $clearSearch.fadeOut(100);
      }
    }, 120)
  );

  $clearSearch.on("click", function () {
    $searchInput.val("");
    filterBySearch("");
    $(this).fadeOut(100);
  });

  $searchInput.on("keydown", function (e) {
    if (e.key === "Escape") {
      $clearSearch.trigger("click");
      $(this).blur();
    }
  });


  /*  Colorful Scroll Progress Bar  */
  function updateProgressBar() {
    const docHeight = $(document).height() - $(window).height();
    const scrolled = $(window).scrollTop();
    const pct = docHeight > 0 ? Math.round((scrolled / docHeight) * 100) : 0;
    $("#scrollProgress").css("width", pct + "%");
  }
  $(window).on("scroll resize", updateProgressBar);
  updateProgressBar();


  /*  9. COUNTERS */
  const $counters = $(".counter");

  if ("IntersectionObserver" in window && $counters.length) {
    const counterObserver = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          const $el = $(el);
          if ($el.data("done")) return;

          const target = +$el.data("target");
          let value = 0;
          const step = Math.max(1, Math.ceil(target / 60));

          const int = setInterval(() => {
            value += step;
            if (value >= target) {
              value = target;
              clearInterval(int);
              $el.data("done", true);
            }
            $el.text(value);
          }, 20);

          obs.unobserve(el);
        });
      },
      { threshold: 0.2 }
    );

    $counters.each(function () {
      counterObserver.observe(this);
    });
  }


  /*  10. CONTACT FORM  */
  $("#footerForm").on("submit", function (e) {
    e.preventDefault();
    const $form = $(this);
    const $btn = $form.find("button[type='submit']").first();
    const original = $btn.text();

    $btn
      .prop("disabled", true)
      .html(
        '<span class="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span> Please wait…'
      );

    setTimeout(() => {
      $btn.prop("disabled", false).text(original);
      toast("Form submitted successfully", "success");
      this.reset();
    }, 1000);
  });


 


  /*  12. COPY CODES  */
  $("#codes").on("click", ".copy-btn", async function () {
    const text = $(this).data("copy");
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      toast(`Copied: ${text}`, "success");
    } catch {
      toast("Copy failed", "error");
    }
  });

  /*  13. LAZY LOAD IMAGES  */
  const $lazyImgs = $("img.lazy");

  const loadImg = ($img) => {
    const src = $img.attr("data-src");
    if (!src) return;
    const temp = new Image();
    temp.src = src;
    temp.onload = function () {
      $img.attr("src", src).removeAttr("data-src").addClass("loaded");
    };
  };

  if ("IntersectionObserver" in window && $lazyImgs.length) {
    const imgObserver = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const $img = $(entry.target);
          loadImg($img);
          obs.unobserve(entry.target);
        });
      },
      { rootMargin: "300px 0px" }
    );

    $lazyImgs.each(function () {
      imgObserver.observe(this);
    });
  }


  /*  14. CARD CLICK ANIMATION + SOUND  */
  const clickAudio = new Audio("sound.mp3");
  clickAudio.volume = 0.6;

  $("#products").on("click", ".card", function (e) {
    if ($(e.target).is("button, .copy-badge, code, .copy-btn")) return;

    const $c = $(this);
    $c.css("transform", "scale(1.03)");
    setTimeout(() => $c.css("transform", ""), 140);

    try {
      clickAudio.currentTime = 0;
      clickAudio.play();
    } catch (err) {
      console.warn("Audio playback failed:", err);
    }
  });


  /*  15. NAVBAR COLLAPSE (MOBILE)  */
  $(".navbar-nav .nav-link").on("click", () =>
    $(".navbar-collapse").collapse("hide")
  );


  /*  16. CAROUSEL AUTOPLAY  */
  $(".carousel").each(function () {
    $(this).carousel({
      interval: 4000,
      pause: "hover",
    });
  });


  /*  17. FADE-IN BLOCKS   */
  const $fadeBoxes = $(".fade-box");
  if ("IntersectionObserver" in window && $fadeBoxes.length) {
    const fadeObserver = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            $(entry.target).addClass("show");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15 }
    );

    $fadeBoxes.each(function () {
      fadeObserver.observe(this);
    });
  }


  /*  18. KEYBOARD FOCUS RING  */
  $doc.on("keyup", function (e) {
    if (e.key === "Tab") $body.addClass("show-focus");
  });
  $doc.on("mousedown", function () {
    $body.removeClass("show-focus");
  });

  $doc.on("focusin", (e) => $(e.target).addClass("focus-ring"));
  $doc.on("focusout", (e) => $(e.target).removeClass("focus-ring"));

  
  /*  19. COPY PROMO CODE  */
  $("#copyPromo").on("click", async function () {
    const text =
      $("#promoCode").val() || $("#promoCode").text() || "glow123";
    try {
      await navigator.clipboard.writeText(text);
      toast("Promo code copied!", "success");
    } catch (err) {
      console.error("Clipboard failed:", err);
      toast("Copy failed. Try manually.", "error");
    }
  });
});


/*  20. BRAND FILTER   */
$(".brand-list li").on("click", function () {
  const brand = $(this).text().trim().toLowerCase();
  $(".brand-list li").removeClass("active");
  $(this).addClass("active");

  if (brand === "all") {
    $("#products .col").fadeIn(200);
    return;
  }

  $("#products .col").each(function () {
    const title = $(this).find(".card-title").text().trim().toLowerCase();
    if (title.includes(brand)) {
      $(this).fadeIn(200);
    } else {
      $(this).fadeOut(150);
    }
  });
});

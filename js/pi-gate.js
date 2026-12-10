/**
 * PI / investor eligibility notice (modelled on the Greywing entry gate).
 * - Shown on first entry. "I Confirm and Enter" stores the confirmation in
 *   localStorage (and a cookie, for browsers that allow it) and closes the notice.
 * - "I Do Not Meet These Criteria" switches to the "Access Restricted" view
 *   (the notice stays open, so the site content remains blocked).
 * - "Return to the criteria" goes back to the criteria view.
 * The disclosures and privacy pages do not include the notice, so they can be
 * read from the links inside it before confirming.
 */
(function () {
	'use strict';

	var KEY = 'trends_pi_consent';
	var gate = document.getElementById('pi-gate');
	if (!gate) { return; }

	function lock(on) {
		var root = document.documentElement;
		root.className = root.className.replace(/\s*\bpi-locked\b/g, '');
		if (on) { root.className += ' pi-locked'; }
	}

	if (gate.hidden) { lock(false); return; }
	lock(true);

	var panel = gate.querySelector('.pi-gate__panel');

	function remember() {
		try { window.localStorage.setItem(KEY, '1'); } catch (e) {}
		try {
			var d = new Date();
			d.setTime(d.getTime() + 365 * 24 * 60 * 60 * 1000);
			document.cookie = KEY + '=1; expires=' + d.toUTCString() + '; path=/; SameSite=Lax';
		} catch (e) {}
	}

	function showView(name) {
		var views = gate.querySelectorAll('[data-view]');
		for (var i = 0; i < views.length; i++) {
			var on = views[i].getAttribute('data-view') === name;
			views[i].className = views[i].className.replace(/\s*\bon\b/g, '') + (on ? ' on' : '');
		}
		if (panel) { panel.scrollTop = 0; }
	}

	function closeGate() {
		gate.className += ' pi-closing';
		var done = false;
		function finish() {
			if (done) { return; }
			done = true;
			gate.hidden = true;
			lock(false);
		}
		gate.addEventListener('transitionend', finish);
		window.setTimeout(finish, 600);
	}

	var accept = gate.querySelector('[data-pi-accept]');
	var reject = gate.querySelector('[data-pi-reject]');
	var back = gate.querySelector('[data-pi-back]');

	if (accept) {
		accept.addEventListener('click', function () {
			remember();
			closeGate();
		});
	}
	if (reject) {
		reject.addEventListener('click', function () { showView('declined'); });
	}
	if (back) {
		back.addEventListener('click', function () { showView('info'); });
	}

	// Keep keyboard focus inside the notice while it is open.
	document.addEventListener('keydown', function (e) {
		if (gate.hidden || e.key !== 'Tab') { return; }
		var focusable = [];
		var all = gate.querySelectorAll('a[href], button');
		for (var i = 0; i < all.length; i++) {
			if (all[i].offsetParent !== null) { focusable.push(all[i]); }
		}
		if (!focusable.length) { return; }
		var first = focusable[0], last = focusable[focusable.length - 1];
		if (e.shiftKey && (document.activeElement === first || !gate.contains(document.activeElement))) {
			e.preventDefault(); last.focus();
		} else if (!e.shiftKey && (document.activeElement === last || !gate.contains(document.activeElement))) {
			e.preventDefault(); first.focus();
		}
	});

	if (panel) { window.setTimeout(function () { if (!gate.hidden) { try { panel.focus({ preventScroll: true }); } catch (e) { panel.focus(); } } }, 50); }
})();

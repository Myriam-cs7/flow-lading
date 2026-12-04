// Envoi des formulaires du site (diagnostic offert et contact) vers Formspree.
(function () {
  var ADDRESS = 'hello@myriamflow.fr';
  var forms = document.querySelectorAll('form[data-formspree]');

  // Lien « Contactez-moi » du bloc marque blanche : diagnostic.html?objet=agence
  var objet = '';
  try { objet = new URLSearchParams(window.location.search).get('objet') || ''; } catch (err) {}

  function each(list, fn) { Array.prototype.forEach.call(list, fn); }

  Array.prototype.forEach.call(forms, function (form) {
    var panel = form.parentElement;
    var done = panel.querySelector('.ask__done');
    var status = form.querySelector('.ask__status');
    var send = form.querySelector('.ask__submit');
    var label = send.textContent;
    var pills = form.querySelectorAll('.pills input[type="checkbox"]');
    var fields = form.querySelectorAll('input:not([type="hidden"]):not([type="checkbox"]), select, textarea');

    if (objet === 'agence') {
      var subject = form.querySelector('input[name="_subject"]');
      if (subject) { subject.value = 'Demande agence – marque blanche depuis myriamflow.fr'; }
      each(pills, function (p) { if (p.value === 'Marque blanche (agence)') { p.checked = true; } });
    }

    // Messages de validation en français, quelle que soit la langue du navigateur
    function message(el) {
      if (el.validity.valueMissing) { return el.tagName === 'SELECT' ? 'Choisissez une option dans la liste.' : 'Merci de remplir ce champ.'; }
      if (el.validity.typeMismatch) { return 'Merci de saisir une adresse e-mail valide.'; }
      return '';
    }
    each(fields, function (el) {
      el.addEventListener('invalid', function () { el.setCustomValidity(''); el.setCustomValidity(message(el)); });
      el.addEventListener('input', function () { el.setCustomValidity(''); });
      el.addEventListener('change', function () { el.setCustomValidity(''); });
    });

    // Au moins un choix dans « Ce qui vous intéresse »
    function chosen() {
      var out = [];
      each(pills, function (p) { if (p.checked) { out.push(p.value); } });
      return out;
    }
    function syncPills() {
      if (pills.length) { pills[0].setCustomValidity(chosen().length ? '' : 'Choisissez au moins un sujet.'); }
    }
    each(pills, function (p) { p.addEventListener('change', syncPills); });
    syncPills();

    function fail(text) {
      send.disabled = false;
      send.textContent = label;
      status.className = 'ask__status ask__status--error';
      status.textContent = text;
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      status.textContent = '';
      status.className = 'ask__status';
      syncPills();
      if (!form.checkValidity()) { form.reportValidity(); return; }
      send.disabled = true;
      send.textContent = 'Envoi en cours…';

      var data = new FormData(form);
      data.delete('sujets[]');
      data.set('sujets', chosen().join(', '));

      fetch(form.action, {
        method: 'POST',
        headers: { 'Accept': 'application/json' },
        body: data
      }).then(function (r) {
        return r.json().catch(function () { return {}; }).then(function (d) { return { ok: r.ok, data: d }; });
      }).then(function (res) {
        if (res.ok) {
          form.hidden = true;
          done.hidden = false;
          var title = done.querySelector('h2, h3');
          title.setAttribute('tabindex', '-1');
          title.focus();
          return;
        }
        var errors = (res.data && res.data.errors) || [];
        var badMail = errors.some(function (x) { return x.field === 'email'; });
        fail(badMail
          ? 'Cette adresse e-mail ne semble pas valide. Vérifiez-la et réessayez.'
          : 'Désolée, votre message n’est pas passé. Écrivez-moi directement à ' + ADDRESS + '.');
      }).catch(function () {
        fail('Désolée, votre message n’est pas passé. Écrivez-moi directement à ' + ADDRESS + '.');
      });
    });
  });
})();

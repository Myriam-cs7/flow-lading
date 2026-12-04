// Envoi des formulaires du site (diagnostic offert et contact) vers Formspree.
(function () {
  var ADDRESS = 'hello@myriamflow.fr';
  var forms = document.querySelectorAll('form[data-formspree]');

  // Lien « Parlons-en » du bloc marque blanche : diagnostic.html?objet=agence
  // -> objet du mail et champ « objet » prérenseignés pour repérer ces demandes dans Formspree.
  var objet = '';
  try { objet = new URLSearchParams(window.location.search).get('objet') || ''; } catch (err) {}
  if (objet === 'agence') {
    Array.prototype.forEach.call(forms, function (form) {
      var subject = form.querySelector('input[name="_subject"]');
      if (subject) { subject.value = 'Demande agence – marque blanche depuis myriamflow.fr'; }
      var tag = document.createElement('input');
      tag.type = 'hidden'; tag.name = 'objet'; tag.value = 'Agence – marque blanche';
      form.appendChild(tag);
    });
  }

  Array.prototype.forEach.call(forms, function (form) {
    var panel = form.parentElement;
    var done = panel.querySelector('.ask__done');
    var status = form.querySelector('.ask__status');
    var send = form.querySelector('.ask__submit');
    var label = send.textContent;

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
      if (!form.checkValidity()) { form.reportValidity(); return; }
      send.disabled = true;
      send.textContent = 'Envoi en cours…';

      fetch(form.action, {
        method: 'POST',
        headers: { 'Accept': 'application/json' },
        body: new FormData(form)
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

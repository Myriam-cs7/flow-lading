/* Formulaire de contact : s'ouvre au clic sur l'adresse e-mail.
   Sans JavaScript (ou sans <dialog>), le lien mailto: reste le comportement normal. */
(function () {
  var ADDRESS = 'hello@myriamflow.fr';
  var ENDPOINT = 'https://formsubmit.co/ajax/' + ADDRESS;
  var dlg = null;

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
  }

  function field(id, label, control) {
    var wrap = el('div', 'contact__field');
    var l = el('label', null, label);
    l.setAttribute('for', id);
    control.id = id;
    control.name = id;
    wrap.appendChild(l);
    wrap.appendChild(control);
    return wrap;
  }

  function build() {
    dlg = document.createElement('dialog');
    dlg.className = 'contact';
    dlg.setAttribute('aria-labelledby', 'contact-titre');

    var close = el('button', 'contact__close', '×');
    close.type = 'button';
    close.setAttribute('aria-label', 'Fermer');
    close.addEventListener('click', function () { dlg.close(); });

    var title = el('h2', null, 'Écrivez-moi');
    title.id = 'contact-titre';
    var intro = el('p', 'contact__intro', 'Votre message arrive directement dans ma boîte mail.');

    var form = document.createElement('form');
    form.noValidate = false;

    var name = document.createElement('input');
    name.type = 'text'; name.required = true; name.autocomplete = 'name';
    var mail = document.createElement('input');
    mail.type = 'email'; mail.required = true; mail.autocomplete = 'email';
    var msg = document.createElement('textarea');
    msg.rows = 5; msg.required = true;

    var trap = document.createElement('input');
    trap.type = 'text'; trap.name = '_honey'; trap.tabIndex = -1; trap.autocomplete = 'off';
    trap.setAttribute('aria-hidden', 'true');
    trap.className = 'contact__trap';

    var send = el('button', 'btn', 'Envoyer');
    send.type = 'submit';
    var status = el('p', 'contact__status');
    status.setAttribute('role', 'status');
    status.setAttribute('aria-live', 'polite');

    var legal = el('p', 'contact__legal', 'Ces informations servent uniquement à vous répondre. ');
    var lk = el('a', null, 'Mentions légales');
    lk.href = 'mentions-legales.html';
    legal.appendChild(lk);

    form.appendChild(field('name', 'Votre nom', name));
    form.appendChild(field('email', 'Votre e-mail', mail));
    form.appendChild(field('message', 'Votre message', msg));
    form.appendChild(trap);
    form.appendChild(send);
    form.appendChild(status);

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      status.textContent = '';
      status.className = 'contact__status';
      send.disabled = true;
      send.textContent = 'Envoi…';
      var payload = {
        name: name.value,
        email: mail.value,
        message: msg.value,
        _honey: trap.value,
        _subject: 'Message depuis myriamflow.fr',
        page: location.pathname
      };
      fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(payload)
      }).then(function (r) { return r.json(); }).then(function (d) {
        if (d && (d.success === true || d.success === 'true')) {
          form.hidden = true;
          legal.hidden = true;
          intro.hidden = true;
          done.hidden = false;
        } else { throw new Error('refus'); }
      }).catch(function () {
        send.disabled = false;
        send.textContent = 'Envoyer';
        status.className = 'contact__status contact__status--error';
        status.textContent = 'Le message n’est pas parti. Écrivez-moi directement à ' + ADDRESS + '.';
      });
    });

    var done = el('div', 'contact__done');
    done.hidden = true;
    done.appendChild(el('p', 'contact__thanks', 'Merci, votre message est bien parti.'));
    var again = el('button', 'btn', 'Fermer');
    again.type = 'button';
    again.addEventListener('click', function () { dlg.close(); });
    done.appendChild(again);

    dlg.appendChild(close);
    dlg.appendChild(title);
    dlg.appendChild(intro);
    dlg.appendChild(form);
    dlg.appendChild(done);
    dlg.appendChild(legal);

    dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener('close', function () {
      form.hidden = false; legal.hidden = false; intro.hidden = false; done.hidden = true;
      form.reset(); status.textContent = ''; status.className = 'contact__status';
      send.disabled = false; send.textContent = 'Envoyer';
    });
    document.body.appendChild(dlg);
  }

  document.querySelectorAll('a[href^="mailto:"].agency__mail').forEach(function (a) {
    a.addEventListener('click', function (e) {
      if (typeof HTMLDialogElement !== 'function') return;
      e.preventDefault();
      if (!dlg) build();
      dlg.showModal();
    });
  });
})();

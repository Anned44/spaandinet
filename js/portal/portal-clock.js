const MONTHNAMES = ['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
const DAYFULL = ['domingo','lunes','martes','miércoles','jueves','viernes','sábado'];

export function initPortalClock() {
  const dateEl = document.getElementById('heroDate');
  const timeEl = document.getElementById('heroTime');
  if (!dateEl || !timeEl) return;

  const now = new Date();
  dateEl.textContent = `${DAYFULL[now.getDay()]}, ${now.getDate()} de ${MONTHNAMES[now.getMonth()]} de ${now.getFullYear()}`;

  const updateTime = () => {
    timeEl.textContent = new Date().toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' });
  };

  updateTime();
  setInterval(updateTime, 60000);
}

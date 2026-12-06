const menuBody = document.querySelector('#coffee-menu');
const menuStatus = document.querySelector('#menu-status');
const refreshInterval = 5 * 60 * 1000;

function renderMenu(drinks) {
  const rows = drinks.map((drink) => {
    const row = document.createElement('tr');
    for (const value of [drink.name, drink.description, drink.volume, drink.price]) {
      const cell = document.createElement('td');
      cell.textContent = value;
      row.append(cell);
    }
    return row;
  });
  menuBody.replaceChildren(...rows);
}

async function loadMenu() {
  try {
    const response = await fetch('http://localhost:8000/menu', { cache: 'no-store' });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);

    const result = await response.json();
    if (!Array.isArray(result.data) || !result.data.every((drink) =>
      drink && ['name', 'description', 'volume', 'price'].every((key) =>
        typeof drink[key] === 'string'
      )
    )) {
      throw new Error('Неверный формат данных меню');
    }

    renderMenu(result.data);
    menuStatus.textContent = `Меню обновлено в ${new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })}.`;
    delete menuStatus.dataset.state;
  } catch (error) {
    console.error('Не удалось загрузить меню:', error);
    menuStatus.textContent = 'Не удалось загрузить меню. Проверьте, запущен ли сервер; повторим попытку через 5 минут.';
    menuStatus.dataset.state = 'error';
  } finally {
    setTimeout(loadMenu, refreshInterval);
  }
}

loadMenu();

async function fetchWithTimeout(url, timeoutMs = 4000) {
    // AbortController для отмены запроса при превышении таймаута
    const ctrl = new AbortController();
    // Таймер: через timeoutMs мс отменяем запрос
    const id = setTimeout(() => ctrl.abort(), timeoutMs);

    try {
        console.log(`Запрос: ${url} (таймаут ${timeoutMs}мс)`);
        const res = await fetch(url, { signal: ctrl.signal });
        clearTimeout(id);  // успели — убираем таймер
        if (!res.ok) throw new Error(res.status);
        const data = await res.json();
        console.log('Успех:', data.products?.[0]?.title || data);
    } catch (err) {
        clearTimeout(id);  // очищаем таймер при любой ошибке
        if (err.name === 'AbortError') {
            console.error(`Таймаут ${timeoutMs}мс`);  // превышено время ожидания
        } else {
            console.error('Ошибка:', err.message);
        }
    }
}

// delay=2000мс (сервер ждёт) + таймаут 5000мс = успех
fetchWithTimeout('https://dummyjson.com/products?delay=2000&limit=2', 5000);

// delay=6000мс (сервер ждёт) + таймаут 3000мс = таймаут
fetchWithTimeout('https://dummyjson.com/products?delay=6000&limit=2', 3000);